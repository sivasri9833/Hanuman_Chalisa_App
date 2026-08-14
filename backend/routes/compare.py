import os
import json
import logging
import pandas as pd
import google.generativeai as genai
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from typing import List, Dict, Any
from config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/tender/compare", tags=["compare"])

def load_tender_data(tender_id: str) -> Dict[str, Any]:
    json_path = os.path.join(settings.UPLOAD_DIR, f"{tender_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(
            status_code=404, 
            detail=f"Tender {tender_id} processed data not found. Please process it first."
        )
    with open(json_path, "r", encoding="utf-8") as f:
        return json.load(f)

@router.post("")
def compare_tenders(tender_ids: List[str]):
    """
    Compares selected tenders across key criteria and returns comparison table data and AI analysis.
    """
    if len(tender_ids) < 2:
        raise HTTPException(status_code=400, detail="Select at least two tenders to compare.")
        
    comparison_table = []
    textual_summaries = []
    
    for tid in tender_ids:
        data = load_tender_data(tid)
        metadata = data.get("metadata", {})
        
        comparison_table.append({
            "tender_id": tid,
            "tender_name": metadata.get("tender_name", "Unknown"),
            "organization": metadata.get("organization", "Unknown"),
            "bid_end_date": metadata.get("bid_end_date", "Unknown"),
            "emd_amount": metadata.get("emd_amount", "Unknown"),
            "estimated_cost": metadata.get("estimated_cost", "Unknown"),
            "eligibility_criteria": metadata.get("eligibility_criteria", "Unknown"),
            "location": metadata.get("location", "Unknown"),
            "tender_category": metadata.get("tender_category", "Unknown"),
            "submission_mode": metadata.get("submission_mode", "Unknown")
        })
        
        textual_summaries.append(f"""
        Tender: {metadata.get('tender_name')} (ID: {tid})
        Organization: {metadata.get('organization')}
        Deadline: {metadata.get('bid_end_date')}
        EMD: {metadata.get('emd_amount')}
        Cost: {metadata.get('estimated_cost')}
        Eligibility: {metadata.get('eligibility_criteria')}
        Location: {metadata.get('location')}
        """)

    # Generate AI Comparison Highlights
    comparison_highlights = "AI summary highlights are unavailable (GEMINI_API_KEY not configured)."
    
    if settings.GEMINI_API_KEY:
        try:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel('gemini-2.5-flash')
            
            tenders_info_str = "\n\n".join(textual_summaries)
            prompt = f"""
            You are an expert procurement consultant. Analyze and compare the following tenders based on their extracted criteria.
            Highlight the key differences, such as:
            - Which tender has the largest estimated cost / value?
            - Which deadlines are closest?
            - Are there significant differences in eligibility or EMD values?
            - Which location is each tender tied to?

            Tenders information:
            --------------------
            {tenders_info_str}
            --------------------
            
            Provide a clear, bulleted overview of the differences, key takeaways, and a brief recommendation for which tender might be easier to qualify for based on eligibility criteria.
            """
            
            response = model.generate_content(prompt)
            comparison_highlights = response.text.strip()
        except Exception as e:
            logger.error(f"Gemini comparison failed: {str(e)}")
            comparison_highlights = "An error occurred while generating comparative highlights."
            
    return {
        "comparison_matrix": comparison_table,
        "ai_analysis": comparison_highlights
    }

@router.get("/export-excel")
def export_comparison_excel(tender_ids: str = Query(..., description="Comma separated tender IDs")):
    ids_list = [t.strip() for t in tender_ids.split(",") if t.strip()]
    if len(ids_list) < 2:
        raise HTTPException(status_code=400, detail="Select at least two tenders to export comparison.")
        
    rows = []
    for tid in ids_list:
        data = load_tender_data(tid)
        metadata = data.get("metadata", {})
        rows.append({
            "Tender Name": metadata.get("tender_name", "Unknown"),
            "Organization": metadata.get("organization", "Unknown"),
            "Tender ID": metadata.get("tender_id", "Unknown"),
            "Tender Category": metadata.get("tender_category", "Unknown"),
            "Deadline (Bid End Date)": metadata.get("bid_end_date", "Unknown"),
            "EMD Amount": metadata.get("emd_amount", "Unknown"),
            "Estimated Cost": metadata.get("estimated_cost", "Unknown"),
            "Location": metadata.get("location", "Unknown"),
            "Eligibility Criteria": metadata.get("eligibility_criteria", "Unknown"),
            "Submission Mode": metadata.get("submission_mode", "Unknown"),
            "Website": metadata.get("website", "Unknown")
        })
        
    # Transpose for side-by-side comparison in Excel (Columns represent Tenders, Rows represent Parameters)
    df = pd.DataFrame(rows)
    df_transposed = df.set_index("Tender Name").transpose()
    
    excel_path = os.path.join(settings.UPLOAD_DIR, "tender_comparison.xlsx")
    
    try:
        # Write to Excel
        with pd.ExcelWriter(excel_path, engine='openpyxl') as writer:
            df_transposed.to_excel(writer, sheet_name="Tender Comparison")
            
            # Simple formatting using openpyxl
            workbook = writer.book
            worksheet = writer.sheets["Tender Comparison"]
            # Auto-fit column widths
            for col in worksheet.columns:
                max_len = max(len(str(cell.value or '')) for cell in col)
                col_letter = col[0].column_letter
                worksheet.column_dimensions[col_letter].width = max(max_len + 3, 12)
                
        return FileResponse(
            path=excel_path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename="Tender_Comparison_Report.xlsx"
        )
    except Exception as e:
        logger.error(f"Excel export failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate Excel: {str(e)}")
