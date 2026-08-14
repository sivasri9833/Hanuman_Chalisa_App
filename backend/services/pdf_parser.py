import fitz  # PyMuPDF
import pdfplumber
import os
import logging
from typing import Dict, List, Any
from ocr.ocr_engine import perform_ocr

logger = logging.getLogger(__name__)

def parse_pdf(file_path: str) -> Dict[str, Any]:
    """
    Parses a PDF file. Uses PyMuPDF for fast text extraction.
    Uses pdfplumber for table extraction.
    If the extracted text is empty or very short, falls back to OCR.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found at {file_path}")

    logger.info(f"Parsing PDF: {file_path}")
    
    # 1. Try normal text extraction using PyMuPDF
    doc = fitz.open(file_path)
    total_pages = doc.page_count
    
    pages_data = []
    total_text_length = 0
    scanned_detected = False
    
    # Check if text is sparse (indicates scanned PDF)
    sample_text = ""
    for i in range(min(5, total_pages)):
        sample_text += doc[i].get_text()
    
    # If average characters per page in sample is very low, treat as scanned
    if len(sample_text.strip()) / max(1, min(5, total_pages)) < 50:
        logger.info("PDF appears to be scanned. Falling back to OCR processing...")
        scanned_detected = True

    # 2. Extract text (and tables) page-by-page
    # We will open with pdfplumber for tables
    plumber_doc = None
    try:
        plumber_doc = pdfplumber.open(file_path)
    except Exception as e:
        logger.warning(f"Could not open PDF with pdfplumber for tables: {str(e)}")

    for page_idx in range(total_pages):
        page = doc[page_idx]
        page_num = page_idx + 1
        page_text = ""
        
        if scanned_detected:
            # Render page to image bytes for OCR
            try:
                pix = page.get_pixmap(dpi=150)
                png_bytes = pix.tobytes("png")
                page_text = perform_ocr(png_bytes)
            except Exception as e:
                logger.error(f"OCR failed for page {page_num}: {str(e)}")
                page_text = ""
        else:
            page_text = page.get_text()

        # Extract tables for this page if plumber is available
        tables = []
        if plumber_doc and page_idx < len(plumber_doc.pages):
            try:
                plumber_page = plumber_doc.pages[page_idx]
                extracted_tables = plumber_page.extract_tables()
                for table in extracted_tables:
                    # Clean table data
                    clean_table = []
                    for row in table:
                        clean_row = [str(cell).strip() if cell is not None else "" for cell in row]
                        # Only include non-empty rows
                        if any(clean_row):
                            clean_table.append(clean_row)
                    if clean_table:
                        tables.append(clean_table)
            except Exception as e:
                logger.warning(f"Table extraction failed on page {page_num}: {str(e)}")

        pages_data.append({
            "page_num": page_num,
            "text": page_text,
            "tables": tables
        })
        total_text_length += len(page_text)

    if plumber_doc:
        plumber_doc.close()
    doc.close()

    # Reconstruct full text
    full_text_list = []
    for p in pages_data:
        full_text_list.append(f"--- Page {p['page_num']} ---\n{p['text']}")
        if p['tables']:
            table_str = "\nExtracted Tables:\n"
            for t in p['tables']:
                table_str += "\n".join([str(row) for row in t]) + "\n"
            full_text_list.append(table_str)
            
    full_text = "\n\n".join(full_text_list)

    return {
        "filename": os.path.basename(file_path),
        "total_pages": total_pages,
        "scanned": scanned_detected,
        "pages": pages_data,
        "full_text": full_text,
        "metadata": {
            "title": doc.metadata.get("title", ""),
            "author": doc.metadata.get("author", ""),
            "subject": doc.metadata.get("subject", ""),
            "creator": doc.metadata.get("creator", "")
        }
    }
