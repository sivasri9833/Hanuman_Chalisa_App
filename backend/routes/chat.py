import logging
import google.generativeai as genai
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from config import settings
from rag.vector_db import vector_db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["chat"])

class ChatMessage(BaseModel):
    role: str # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    tender_id: str
    message: str
    history: Optional[List[ChatMessage]] = Field(default_factory=list)

@router.post("")
def chat_with_tender(req: ChatRequest):
    """
    RAG chatbot endpoint. Answer questions based only on retrieved context from the specific tender.
    """
    tender_id = req.tender_id
    query = req.message
    
    # 1. Retrieve similar chunks from ChromaDB
    try:
        results = vector_db.query_tender(tender_id, query, n_results=5)
    except Exception as e:
        logger.error(f"ChromaDB retrieval failed for {tender_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Database query failed.")
        
    if not results:
        # No context available
        return {
            "answer": "I could not find this information in the uploaded tender because the document has no text indexed.",
            "citations": []
        }
        
    # 2. Construct context and citation trackers
    context_parts = []
    citations = []
    seen_pages = set()
    
    for idx, res in enumerate(results):
        text = res["text"]
        metadata = res["metadata"]
        page_num = metadata.get("page_num", 0)
        filename = metadata.get("filename", "")
        
        context_parts.append(f"[Snippet {idx+1} | Page {page_num}]:\n{text}")
        
        if page_num not in seen_pages:
            citations.append({
                "page_num": page_num,
                "filename": filename,
                "text_preview": text[:150] + "..." if len(text) > 150 else text
            })
            seen_pages.add(page_num)
            
    context_str = "\n\n".join(context_parts)
    
    # Sort citations by page number
    citations.sort(key=lambda x: x["page_num"])
    
    # 3. Generate response with Gemini
    if not settings.GEMINI_API_KEY:
        return {
            "answer": "GEMINI_API_KEY is not configured in the backend environment. Please add it to check AI responses.",
            "citations": citations
        }
        
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Build prompt enforcing RAG rules
        system_instruction = """
        You are an AI Tender Analyst. Your task is to answer the user's question about the tender using ONLY the provided text segments.
        
        RULES:
        1. Answer the question using ONLY the provided Context below.
        2. If the answer cannot be found in the Context, you MUST respond EXACTLY with:
           "I could not find this information in the uploaded tender."
        3. Do NOT make up facts, do NOT use external knowledge.
        4. Cite the page numbers in your answer (e.g., "[Page 4]") when referencing specific information.
        """
        
        # Format history
        history_str = ""
        if req.history:
            for h in req.history[-6:]: # Keep last 6 messages to stay within size budget
                history_str += f"{h.role.capitalize()}: {h.content}\n"
                
        prompt = f"""
        {system_instruction}
        
        Context segments from the tender document:
        -------------------------------------------
        {context_str}
        -------------------------------------------
        
        {history_str}
        User: {query}
        Assistant:
        """
        
        response = model.generate_content(prompt)
        answer = response.text.strip()
        
        # Final safety check in case Gemini tries to explain why it can't find it
        # If it contains signals of not finding it, normalize to the requested string
        if "could not find" in answer.lower() or "not found" in answer.lower() or "does not contain" in answer.lower() or "no mention" in answer.lower():
            answer = "I could not find this information in the uploaded tender."
            
        return {
            "answer": answer,
            "citations": citations
        }
        
    except Exception as e:
        logger.error(f"Gemini API execution error: {str(e)}")
        return {
            "answer": "An error occurred while generating a response from the AI assistant.",
            "citations": []
        }
