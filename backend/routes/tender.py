import os
import json
import logging
import uuid
import datetime
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
from typing import List, Dict, Any
from config import settings
from services.pdf_parser import parse_pdf
from services.extractor import extract_tender_details
from services.summarizer import generate_tender_summary
from services.timeline import generate_tender_timeline
from services.checklist import generate_tender_checklist
from rag.vector_db import vector_db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/tender", tags=["tender"])

def get_tender_status(tender_id: str) -> str:
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if os.path.exists(json_path):
        return "processed"
    pdf_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.pdf")
    if os.path.exists(pdf_path):
        return "pending"
    return "not_found"

@router.post("/upload")
async def upload_tenders(files: List[UploadFile] = File(...)):
    """
    Uploads one or multiple tender PDFs and saves them locally.
    """
    uploaded_files = []
    for file in files:
        if not file.filename.endswith(".pdf"):
            raise HTTPException(status_code=400, detail=f"File {file.filename} is not a PDF.")
        
        # Sanitize filename & create unique ID
        base_name = os.path.splitext(file.filename)[0]
        # remove spaces/special chars for clean URL ID
        clean_id = "".join([c if c.isalnum() or c in ("-", "_") else "_" for c in base_name])
        # Add short UUID prefix/suffix if there's a collision
        final_id = clean_id
        idx = 1
        while os.path.exists(os.path.join(settings.UPLOAD_DIR, f"{final_id}.pdf")):
            final_id = f"{clean_id}_{idx}"
            idx += 1
            
        pdf_path = os.path.join(settings.UPLOAD_DIR, f"{final_id}.pdf")
        
        try:
            content = await file.read()
            with open(pdf_path, "wb") as f:
                f.write(content)
            
            uploaded_files.append({
                "tender_id": final_id,
                "filename": file.filename,
                "size_bytes": len(content),
                "status": "pending",
                "upload_time": datetime.datetime.now().isoformat()
            })
        except Exception as e:
            logger.error(f"Failed to save uploaded file {file.filename}: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Failed to save file: {file.filename}")
            
    return {"uploaded_tenders": uploaded_files}

@router.post("/process/{tender_id}")
async def process_tender(tender_id: str, background_tasks: BackgroundTasks):
    """
    Starts the processing of a tender: text/table extraction, AI extraction, and vector store indexing.
    """
    pdf_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.pdf")
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="Tender PDF not found.")

    status = get_tender_status(tender_id)
    if status == "processed":
        return {"status": "already_processed", "tender_id": tender_id}

    # We do the processing synchronously or in a background task. Since it involves heavy AI / OCR load,
    # running in background tasks is good, but doing it in the API call with proper response is also fine.
    # Let's perform it synchronously or background? Synchronous processing is cleaner for Vite loaders
    # to show live progress when waiting for the POST response. Let's write a helper to process and return.
    try:
        result = run_processing_pipeline(tender_id, pdf_path)
        return {"status": "success", "tender_id": tender_id, "data": result}
    except Exception as e:
        logger.error(f"Error processing tender {tender_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

def run_processing_pipeline(tender_id: str, pdf_path: str) -> Dict[str, Any]:
    # 1. Parse PDF
    parsed = parse_pdf(pdf_path)
    
    # 2. Add to ChromaDB
    vector_db.add_document(tender_id, parsed["filename"], parsed["pages"])
    
    # 3. Extract Metadata fields via Gemini
    metadata = extract_tender_details(parsed["full_text"])
    
    # 4. Generate Summary via Gemini
    summary = generate_tender_summary(parsed["full_text"])
    
    # 5. Extract Timeline via Gemini
    timeline = generate_tender_timeline(parsed["full_text"])
    
    # 6. Extract Checklist via Gemini
    checklist = generate_tender_checklist(parsed["full_text"])
    
    # Combine results
    tender_data = {
        "tender_id": tender_id,
        "filename": parsed["filename"],
        "total_pages": parsed["total_pages"],
        "scanned": parsed["scanned"],
        "metadata": metadata,
        "summary": summary,
        "timeline": timeline,
        "checklist": checklist,
        "processed_at": datetime.datetime.now().isoformat()
    }
    
    # Save cache
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(tender_data, f, ensure_ascii=False, indent=2)
        
    return tender_data

@router.get("/list")
def list_tenders():
    """
    Lists all tenders in the upload directory with their statuses and metadata.
    """
    tenders = []
    if not os.path.exists(settings.UPLOAD_DIR):
        return tenders
        
    for file in os.listdir(settings.UPLOAD_DIR):
        if file.endswith(".pdf"):
            tender_id = os.path.splitext(file)[0]
            pdf_path = os.path.join(settings.UPLOAD_DIR, file)
            json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
            
            size = os.path.getsize(pdf_path)
            ctime = os.path.getctime(pdf_path)
            upload_time = datetime.datetime.fromtimestamp(ctime).isoformat()
            
            status = "processed" if os.path.exists(json_path) else "pending"
            
            tender_info = {
                "tender_id": tender_id,
                "filename": file,
                "size_bytes": size,
                "upload_time": upload_time,
                "status": status,
                "details": None
            }
            
            # If processed, load basic fields
            if status == "processed":
                try:
                    with open(json_path, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        metadata = data.get("metadata", {})
                        tender_info["details"] = {
                            "tender_name": metadata.get("tender_name", "Unknown"),
                            "organization": metadata.get("organization", "Unknown"),
                            "tender_id_code": metadata.get("tender_id", "Unknown"),
                            "estimated_cost": metadata.get("estimated_cost", "Unknown"),
                            "bid_end_date": metadata.get("bid_end_date", "Unknown"),
                            "location": metadata.get("location", "Unknown"),
                            "total_pages": data.get("total_pages", 0)
                        }
                except Exception as e:
                    logger.error(f"Error reading metadata JSON for {tender_id}: {str(e)}")
            
            tenders.append(tender_info)
            
    # Sort by upload time descending
    tenders.sort(key=lambda x: x["upload_time"], reverse=True)
    return tenders

@router.get("/summary/{tender_id}")
def get_summary(tender_id: str):
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(status_code=404, detail="Tender processed data not found. Please process it first.")
    
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return {
        "metadata": data.get("metadata", {}),
        "summary": data.get("summary", {}),
        "scanned": data.get("scanned", False),
        "total_pages": data.get("total_pages", 0)
    }

@router.get("/timeline/{tender_id}")
def get_timeline(tender_id: str):
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(status_code=404, detail="Tender processed data not found.")
    
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("timeline", {"events": []})

@router.get("/checklist/{tender_id}")
def get_checklist(tender_id: str):
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(status_code=404, detail="Tender processed data not found.")
    
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("checklist", {"items": []})

@router.delete("/delete/{tender_id}")
def delete_tender(tender_id: str):
    pdf_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.pdf")
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    
    deleted = False
    if os.path.exists(pdf_path):
        os.remove(pdf_path)
        deleted = True
    if os.path.exists(json_path):
        os.remove(json_path)
        deleted = True
        
    # Delete chunks from ChromaDB
    try:
        vector_db.delete_tender_chunks(tender_id)
    except Exception as e:
        logger.error(f"ChromaDB deletion error: {str(e)}")
        
    if not deleted:
        raise HTTPException(status_code=404, detail="Tender not found.")
        
    return {"status": "success", "message": f"Deleted tender {tender_id}"}

@router.get("/download-json/{tender_id}")
def download_json(tender_id: str):
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(status_code=404, detail="Tender processed data not found.")
    
    return FileResponse(
        path=json_path,
        media_type="application/json",
        filename=f"{tender_id}_extracted.json"
    )

@router.get("/export-pdf/{tender_id}")
def export_pdf(tender_id: str):
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(status_code=404, detail="Tender processed data not found.")
        
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    # Create simple PDF using ReportLab
    from reportlab.lib.pagesizes import letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib import colors
    import io
    
    pdf_buffer = io.BytesIO()
    doc = SimpleDocTemplate(pdf_buffer, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    story = []
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#1E40AF'),
        spaceAfter=15
    )
    section_style = ParagraphStyle(
        'SectionTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#0F766E'),
        spaceBefore=12,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#1F2937')
    )
    
    metadata = data.get("metadata", {})
    summary = data.get("summary", {})
    
    # Title
    story.append(Paragraph(f"Tender Summary Report: {metadata.get('tender_name', 'Tender Summary')}", title_style))
    story.append(Paragraph(f"Generated on {datetime.date.today().strftime('%B %d, %Y')}", body_style))
    story.append(Spacer(1, 15))
    
    # Overview
    story.append(Paragraph("Overview", section_style))
    story.append(Paragraph(summary.get("overview", "Not Specified"), body_style))
    story.append(Spacer(1, 10))
    
    # Critical Details Table
    story.append(Paragraph("Key Parameters", section_style))
    table_data = [
        [Paragraph("<b>Tender ID</b>", body_style), Paragraph(metadata.get("tender_id", "Not Specified"), body_style)],
        [Paragraph("<b>Organization</b>", body_style), Paragraph(metadata.get("organization", "Not Specified"), body_style)],
        [Paragraph("<b>Estimated Value</b>", body_style), Paragraph(metadata.get("estimated_cost", "Not Specified"), body_style)],
        [Paragraph("<b>EMD Amount</b>", body_style), Paragraph(metadata.get("emd_amount", "Not Specified"), body_style)],
        [Paragraph("<b>Bid End Date</b>", body_style), Paragraph(metadata.get("bid_end_date", "Not Specified"), body_style)],
        [Paragraph("<b>Location</b>", body_style), Paragraph(metadata.get("location", "Not Specified"), body_style)],
    ]
    t = Table(table_data, colWidths=[150, 350])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F9FAFB')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t)
    story.append(Spacer(1, 10))
    
    # Eligibility & Conditions
    story.append(Paragraph("Eligibility & Conditions", section_style))
    story.append(Paragraph(f"<b>Eligibility:</b> {summary.get('eligibility', 'Not Specified')}", body_style))
    story.append(Spacer(1, 6))
    story.append(Paragraph(f"<b>Important Conditions:</b> {summary.get('important_conditions', 'Not Specified')}", body_style))
    story.append(Spacer(1, 10))
    
    # Required Documents Checklist
    story.append(Paragraph("Required Documents Checklist", section_style))
    for doc_name in summary.get("required_documents", []):
        story.append(Paragraph(f"[  ]  {doc_name}", body_style))
        story.append(Spacer(1, 4))
        
    doc.build(story)
    
    pdf_buffer.seek(0)
    
    return FileResponse(
        path=pdf_buffer,
        media_type="application/pdf",
        filename=f"{tender_id}_summary_report.pdf"
    )
