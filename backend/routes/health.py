from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from rag.vector_db import vector_db
from config import settings

router = APIRouter(prefix="/api/health", tags=["health"])

def is_gemini_key_valid(key: str) -> bool:
    if not key:
        return False
    key = key.strip()
    if key.startswith("YOUR_GEMINI_API_KEY"):
        return False
    if not key.startswith("AIzaSy"):
        return False
    return True

@router.get("")
def health_check() -> Dict[str, Any]:
    """
    Returns application health status, vector database metrics, and configuration load details.
    """
    try:
        db_status = vector_db.get_status()
        return {
            "status": "healthy",
            "chromadb": db_status,
            "gemini_api_key_configured": is_gemini_key_valid(settings.GEMINI_API_KEY)
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Health check failed: {str(e)}"
        )

