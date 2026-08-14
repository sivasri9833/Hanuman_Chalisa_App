import logging
import json
import google.generativeai as genai
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from config import settings

logger = logging.getLogger(__name__)

class TimelineEvent(BaseModel):
    stage: str = Field(description="Stage name (e.g., Today, Registration, EMD Payment, Document Submission, Technical Bid, Financial Bid, Result)")
    date: str = Field(description="Date or Date range extracted (e.g., '2026-07-23' or 'Not Specified')")
    description: str = Field(description="Short details or instructions for this stage")

class TenderTimeline(BaseModel):
    events: List[TimelineEvent] = Field(default_factory=list, description="Milestones ordered chronologically")

def generate_tender_timeline(full_text: str) -> Dict[str, Any]:
    """
    Extracts dates and timeline milestones from the tender text using the Gemini API.
    """
    if not settings.GEMINI_API_KEY:
        logger.warning("GEMINI_API_KEY is not set. Returning empty timeline.")
        return {"events": []}

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        Analyze the following Tender document text and extract the chronology of critical milestone events in JSON format.
        Include dates and brief descriptions for these key stages (if mentioned, otherwise specify 'Not Specified'):
        
        1. Today / Tender Release (Start point)
        2. Registration (Pre-bid meeting or bidder registration deadline)
        3. EMD Payment (Date by which EMD must be paid)
        4. Document Submission (Bid submission close date)
        5. Technical Bid (Technical bid opening date)
        6. Financial Bid (Financial bid opening date)
        7. Result / Contract Award (Expected result or award date)

        Text to analyze:
        {full_text[:40000]}
        
        Return ONLY valid JSON matching this schema:
        {{
           "events": [
              {{ "stage": "Stage Name", "date": "Date/Deadline", "description": "Brief description" }},
              ...
           ]
        }}
        Order the events chronologically from today to result.
        """
        
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        parsed_json = json.loads(response.text)
        timeline = TenderTimeline(**parsed_json)
        return timeline.dict()
        
    except Exception as e:
        logger.error(f"Gemini timeline generation failed: {str(e)}")
        return {"events": []}
