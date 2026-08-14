import logging
import json
import google.generativeai as genai
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from config import settings

logger = logging.getLogger(__name__)

class TenderSummary(BaseModel):
    overview: str = Field(default="Not Specified", description="Overview of the tender")
    purpose: str = Field(default="Not Specified", description="Purpose and scope of the work")
    eligibility: str = Field(default="Not Specified", description="Key eligibility criteria summarized")
    important_dates: str = Field(default="Not Specified", description="Summary of important dates and deadlines")
    payment_details: str = Field(default="Not Specified", description="Payment details (EMD, Fee, Estimated Value)")
    required_documents: List[str] = Field(default_factory=list, description="Core documents required to bid")
    important_conditions: str = Field(default="Not Specified", description="Important conditions, terms, or penalties")
    estimated_value: str = Field(default="Not Specified", description="Estimated contract value details")
    submission_checklist: List[str] = Field(default_factory=list, description="Step-by-step submission checklist")

def generate_tender_summary(full_text: str) -> Dict[str, Any]:
    """
    Generates a structured AI summary of the tender using the Gemini API.
    """
    key = settings.GEMINI_API_KEY
    if not key or key.startswith("YOUR_GEMINI_API_KEY") or not key.startswith("AIzaSy"):
        logger.warning("GEMINI_API_KEY is not set or is invalid. Returning empty summary.")
        return TenderSummary().dict()

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        Analyze the following Tender document text and generate a structured summary in JSON format matching the schema details:
        
        1. overview (Overview of the tender)
        2. purpose (Purpose and scope of work)
        3. eligibility (Eligibility guidelines)
        4. important_dates (Summary of bid schedules and deadlines)
        5. payment_details (EMD amount, fee details, and payment options)
        6. required_documents (List of essential documents to prepare)
        7. important_conditions (Important terms and conditions, performance guarantees)
        8. estimated_value (Estimated cost of work or budget)
        9. submission_checklist (Step-by-step submission checklist for bidders)
        
        Text to analyze:
        {full_text[:40000]}
        
        Return ONLY valid JSON matching the schema. If you cannot find a section, set its value to "Not Specified".
        """
        
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        parsed_json = json.loads(response.text)
        summary = TenderSummary(**parsed_json)
        return summary.dict()
        
    except Exception as e:
        logger.error(f"Gemini summary generation failed: {str(e)}")
        return TenderSummary().dict()
