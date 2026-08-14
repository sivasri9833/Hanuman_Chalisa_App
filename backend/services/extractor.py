import logging
import json
import google.generativeai as genai
from typing import Dict, Any, List
from pydantic import BaseModel, Field
from config import settings

logger = logging.getLogger(__name__)

class TenderMetadata(BaseModel):
    tender_name: str = Field(default="Unknown", description="Name of the tender")
    organization: str = Field(default="Unknown", description="Name of the issuing organization/authority")
    tender_id: str = Field(default="Unknown", description="Unique Tender Reference ID/Number")
    tender_type: str = Field(default="Unknown", description="Type of tender (e.g., Open, Limited, Global)")
    tender_category: str = Field(default="Unknown", description="Category of tender (e.g., Goods, Works, Services)")
    publication_date: str = Field(default="Unknown", description="Date of publication of the tender")
    bid_start_date: str = Field(default="Unknown", description="Start date for submitting bids")
    bid_end_date: str = Field(default="Unknown", description="End/Last date for submitting bids")
    opening_date: str = Field(default="Unknown", description="Date of opening of bids")
    emd_amount: str = Field(default="Unknown", description="Earnest Money Deposit (EMD) amount or details")
    tender_fee: str = Field(default="Unknown", description="Tender document fee or cost")
    estimated_cost: str = Field(default="Unknown", description="Estimated value or cost of the project")
    eligibility_criteria: str = Field(default="Unknown", description="Eligibility requirements for bidders")
    required_documents: List[str] = Field(default_factory=list, description="List of documents required for submission")
    contact_details: str = Field(default="Unknown", description="Contact information of the authority")
    website: str = Field(default="Unknown", description="Official website or portal link")
    location: str = Field(default="Unknown", description="Location of work or performance")
    submission_mode: str = Field(default="Unknown", description="Mode of submission (e.g., Online, Offline)")
    payment_mode: str = Field(default="Unknown", description="Mode of payment for fees (e.g., Demand Draft, Online)")
    important_instructions: str = Field(default="Unknown", description="Key instructions for bidders")
    technical_requirements: str = Field(default="Unknown", description="Technical specifications or experience criteria")
    financial_requirements: str = Field(default="Unknown", description="Financial criteria (e.g., turnover, audit reports)")

def extract_tender_details(full_text: str) -> Dict[str, Any]:
    """
    Extracts the 22 specific tender fields from full_text using the Gemini API.
    """
    key = settings.GEMINI_API_KEY
    if not key:
        logger.warning("GEMINI_API_KEY is not set.")
        return TenderMetadata().dict()
   

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        # Use gemini-2.5-flash for fast and reliable extraction
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        Analyze the following Tender document text and extract these details in JSON format matching the schema description:
        
        1. tender_name (Tender Name)
        2. organization (Organization)
        3. tender_id (Tender ID)
        4. tender_type (Tender Type)
        5. tender_category (Tender Category)
        6. publication_date (Publication Date)
        7. bid_start_date (Bid Start Date)
        8. bid_end_date (Bid End/Last Date)
        9. opening_date (Opening Date)
        10. emd_amount (EMD Amount)
        11. tender_fee (Tender Fee)
        12. estimated_cost (Estimated Cost)
        13. eligibility_criteria (Eligibility Criteria)
        14. required_documents (Required Documents list)
        15. contact_details (Contact Details)
        16. website (Website)
        17. location (Location)
        18. submission_mode (Submission Mode)
        19. payment_mode (Payment Mode)
        20. important_instructions (Important Instructions)
        21. technical_requirements (Technical Requirements)
        22. financial_requirements (Financial Requirements)
        
        Text to analyze (just first 40,000 characters to keep context clean):
        {full_text[:40000]}
        
        Return ONLY valid JSON matching the schema. If you cannot find a field, set its value to "Not Specified".
        """
        
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        parsed_json = json.loads(response.text)
        # Validate against our Pydantic schema to ensure all keys are present
        metadata = TenderMetadata(**parsed_json)
        return metadata.dict()
        
    except Exception as e:
        logger.error(f"Gemini extraction failed: {str(e)}")
        # Return fallback values
        return TenderMetadata().dict()
    print("API KEY:", settings.GEMINI_API_KEY)
