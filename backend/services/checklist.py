import logging
import json
import google.generativeai as genai
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from config import settings

logger = logging.getLogger(__name__)

class ChecklistItem(BaseModel):
    item: str = Field(description="Name of the checklist criteria (e.g., Company Registration, GST, PAN, EMD, Technical Proposal, Financial Proposal, Signed Documents, Experience Certificates, Turnover Documents)")
    required: bool = Field(description="Is this item explicitly required by the tender? (True/False)")
    details: str = Field(description="Specific instructions or requirements details extracted from the text")

class TenderChecklist(BaseModel):
    items: List[ChecklistItem] = Field(default_factory=list, description="Extracted checklist compliance items")

def generate_tender_checklist(full_text: str) -> Dict[str, Any]:
    """
    Analyzes tender text to construct a structured checklist of required items.
    """
    if not settings.GEMINI_API_KEY:
        logger.warning("GEMINI_API_KEY is not set. Returning empty checklist.")
        return {"items": []}

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        Analyze the following Tender document text and generate a checklist compliance requirement sheet in JSON.
        Specifically, evaluate if each of the following elements are required, and find the corresponding details:
        
        1. Company Registration (Incorporation certificate, partnership deeds, etc.)
        2. GST (GST Registration certificate, GST returns)
        3. PAN (Permanent Account Number card/details)
        4. EMD (Earnest Money Deposit demand draft, bank guarantee, or exemption rules)
        5. Technical Proposal (Format of technical bid, credentials)
        6. Financial Proposal (BOQ, price bid format)
        7. Signed Documents (Tender document signature, authorization letters, NDA)
        8. Experience Certificates (Prior project experience letters, completion certificates)
        9. Turnover Documents (CA certified balance sheets, turnover requirement threshold)

        Text to analyze:
        {full_text[:40000]}
        
        Return ONLY valid JSON matching this schema:
        {{
           "items": [
              {{ "item": "GST", "required": true, "details": "GST Registration certificate required, must be valid on date of bid..." }},
              ...
           ]
        }}
        """
        
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        parsed_json = json.loads(response.text)
        checklist = TenderChecklist(**parsed_json)
        return checklist.dict()
        
    except Exception as e:
        logger.error(f"Gemini checklist generation failed: {str(e)}")
        return {"items": []}
