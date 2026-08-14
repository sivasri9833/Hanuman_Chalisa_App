import uvicorn
import logging
from fastapi import FastAPI, BackgroundTasks, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

from config import settings
from routes import health, tender, chat, compare

# Setup logging
logging.basicConfig(   
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Tender Management Agent API",
    description="Backend services for parsing tenders, running OCR, semantic vector search, and Gemini AI QA/summarization.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Vercel domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Modular Routers
app.include_router(health.router)
app.include_router(tender.router)
app.include_router(chat.router)
app.include_router(compare.router)

# Exact root-level endpoints to comply with the BACKEND API spec
@app.get("/health", tags=["root"])
def root_health():
    return health.health_check()

@app.post("/upload", tags=["root"])
async def root_upload(files: List[UploadFile] = File(...)):
    return await tender.upload_tenders(files)

@app.post("/process/{tender_id}", tags=["root"])
async def root_process(tender_id: str, background_tasks: BackgroundTasks):
    return await tender.process_tender(tender_id, background_tasks)

# Support POST /process with JSON payload containing tender_id
class ProcessRequest(Dict[str, str]):
    pass

@app.post("/process", tags=["root"])
async def root_process_json(req: dict, background_tasks: BackgroundTasks):
    tender_id = req.get("tender_id")
    if not tender_id:
        raise HTTPException(status_code=400, detail="tender_id is required in JSON payload.")
    return await tender.process_tender(tender_id, background_tasks)

@app.get("/summary/{tender_id}", tags=["root"])
def root_summary(tender_id: str):
    return tender.get_summary(tender_id)

@app.get("/timeline/{tender_id}", tags=["root"])
def root_timeline(tender_id: str):
    return tender.get_timeline(tender_id)

@app.get("/checklist/{tender_id}", tags=["root"])
def root_checklist(tender_id: str):
    return tender.get_checklist(tender_id)

@app.post("/chat", tags=["root"])
def root_chat(req: chat.ChatRequest):
    return chat.chat_with_tender(req)

@app.post("/compare", tags=["root"])
def root_compare(req: dict):
    tender_ids = req.get("tender_ids", [])
    if not tender_ids:
        raise HTTPException(status_code=400, detail="tender_ids is required in JSON payload.")
    return compare.compare_tenders(tender_ids)

@app.get("/", tags=["root"])
def read_root():
    return {"message": "AI Tender Management Agent API is online. Access docs at /docs"}

@app.post("/api/settings/apikey", tags=["settings"])
def update_api_key(req: dict):
    api_key = req.get("api_key", "").strip()
    if not api_key:
        raise HTTPException(status_code=400, detail="api_key is required")
    
    settings.GEMINI_API_KEY = api_key
    
    # Save to .env
    import os
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    lines = []
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            lines = f.readlines()
            
    found = False
    for i, line in enumerate(lines):
        if line.strip().startswith("GEMINI_API_KEY="):
            lines[i] = f"GEMINI_API_KEY={api_key}\n"
            found = True
            break
    if not found:
        lines.append(f"GEMINI_API_KEY={api_key}\n")
        
    with open(env_path, "w", encoding="utf-8") as f:
        f.writelines(lines)
        
    return {"status": "success", "message": "API key updated successfully"}

@app.post("/api/settings/cleardb", tags=["settings"])
def clear_vector_db():
    from rag.vector_db import vector_db
    try:
        vector_db.clear_database()
        return {"status": "success", "message": "Vector database cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear database: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)

