# AI Tender Management Agent

A production-ready, full-stack AI Tender Management Agent built with **React (Vite)** on the frontend and **FastAPI (Python)** on the backend. This system allows organizations to upload multiple tender documents (even scanned PDFs via EasyOCR), automatically parse critical metadata parameters, compute and persist embeddings inside ChromaDB, perform comparative side-by-side matrices, and interact via a RAG (Retrieval-Augmented Generation) chat interface with precise page citations.

---

## Architecture Diagram

```mermaid
graph TD
    User([User])
    
    subgraph Frontend [React + Vite App]
        Dashboard[Dashboard Page]
        UploadZone[Upload Zone Component]
        TenderSummary[Tender Summary Page]
        ComparisonView[Tender Comparison Deck]
        ChatBot[AI Chat Assistant]
        SettingsPage[Settings & DB Management]
    end
    
    subgraph Backend [FastAPI Server]
        API_Main[main.py app]
        PDF_Parser[pdf_parser.py - PyMuPDF & pdfplumber]
        OCR_Engine[ocr_engine.py - EasyOCR Fallback]
        Vector_DB[vector_db.py - ChromaDB Manager]
        Gemini_AI[Gemini API Services - Extractor, Summarizer, Timeline, Checklist]
    end
    
    subgraph Storage [Persistent Storage]
        Local_PDFs[(Local Uploads Directory)]
        Local_JSONs[(Cached Extractions)]
        Chroma_DB[(Chroma Vector DB)]
    end

    User --> Dashboard
    UploadZone -->|POST /upload| API_Main
    API_Main -->|Parse Text/Tables| PDF_Parser
    PDF_Parser -->|If scanned| OCR_Engine
    API_Main -->|Chunk & Embed| Vector_DB
    Vector_DB -->|Store vectors| Chroma_DB
    
    API_Main -->|Parameters Extraction| Gemini_AI
    Gemini_AI -->|Generate summary/timeline/checklist| Local_JSONs
    
    ChatBot -->|POST /chat| API_Main
    API_Main -->|Retrieve Chunks| Vector_DB
    API_Main -->|Synthesize response with Context| Gemini_AI
    
    ComparisonView -->|POST /compare| API_Main
    API_Main -->|Load parameters & Excel export| Local_JSONs
```

---

## How the RAG Pipeline Works

1. **Document Chunking**: Each PDF page is processed. Its text content is partitioned into smaller segments of **1000 characters** with an overlap of **200 characters** to preserve contextual boundaries.
2. **Embedding Generation**: The text chunks are processed using the `sentence-transformers/all-MiniLM-L6-v2` model to compute dense vector embeddings (384 dimensions).
3. **Storage**: The vector embeddings, text chunks, page numbers, filenames, and tender IDs are saved as metadata records within a local **ChromaDB** collection.
4. **Query & Retrieval**: When a user asks a question, the question is embedded using the same model. ChromaDB performs a cosine similarity lookup to fetch the top 5 most relevant segments.
5. **Contextual Synthesization**: The retrieved snippets (with page references) are formatted into a strict system prompt. The prompt directs **Gemini 1.5 Flash** to answer the question using **ONLY** the provided context. If the query cannot be answered from the text, it returns: `"I could not find this information in the uploaded tender."`

---

## Folder Structure

```text
c:\Users\win 11\Desktop\Assignment
├── backend/
│   ├── chroma_db/             # Persistent ChromaDB collections
│   ├── database/              # DB init utilities
│   ├── models/                # Pydantic request/response models
│   ├── ocr/
│   │   ├── __init__.py
│   │   └── ocr_engine.py      # EasyOCR scanned PDF handler
│   ├── rag/
│   │   ├── __init__.py
│   │   └── vector_db.py       # ChromaDB embedding & retrieval service
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── chat.py            # Chat RAG routes
│   │   ├── compare.py         # Comparative analysis & Excel download
│   │   ├── health.py          # App health check route
│   │   └── tender.py          # Upload, process, list, PDF/JSON export
│   ├── services/
│   │   ├── __init__.py
│   │   ├── checklist.py       # CA certificate & compliance checklist
│   │   ├── extractor.py       # 22 structural field extractions
│   │   ├── pdf_parser.py      # pdfplumber table & PyMuPDF text reader
│   │   ├── summarizer.py      # Executive summary creator
│   │   └── timeline.py        # Milestone scheduler
│   ├── uploads/               # Saved PDFs and extracted JSON caches
│   ├── .env                   # API keys and port configs
│   ├── config.py              # Configurations settings loader
│   ├── main.py                # FastAPI entry point
│   ├── requirements.txt       # Backend dependencies
│   └── test_api.py            # 5 automated test cases
└── frontend/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── Sidebar.tsx    # Sidebar theme & navigation
    │   │   └── UploadZone.tsx # Drag & drop file queue
    │   ├── pages/
    │   │   ├── Chat.tsx       # QA Chat pane with source citations
    │   │   ├── Dashboard.tsx  # Search & tender listings
    │   │   ├── Settings.tsx   # DB reset & API Key configuration
    │   │   ├── TenderComparison.tsx # Comparative matrix & Excel triggers
    │   │   ├── TenderSummary.tsx # Timeline tracks & 22-field tables
    │   │   └── Upload.tsx     # Loader cards
    │   ├── App.tsx            # Main routes and states
    │   ├── index.css          # Design system & dark/light variables
    │   └── main.tsx
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Backend Setup
Navigate to the `backend/` directory:
```bash
cd backend
```

Create a virtual environment and activate it:
```bash
# On Windows
python -m venv .venv
.\.venv\Scripts\activate
```

Install the dependencies:
```bash
pip install -r requirements.txt
```

Create a `.env` file or update the existing one:
```env
GEMINI_API_KEY=your_gemini_api_key_here
HOST=127.0.0.1
PORT=8000
```

Start the FastAPI server:
```bash
python main.py
# or uvicorn main:app --reload
```

---

### 2. Frontend Setup
Navigate to the `frontend/` directory:
```bash
cd ../frontend
```

Install the node modules:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

To execute the 5 test cases checking health, chat fallbacks, validation, and processing logic:
```bash
cd backend
.\.venv\Scripts\python -m unittest test_api.py
```

---

## Deployment Steps

### Backend (Render)
1. Commit the `backend/` directory to a GitHub repository.
2. In Render, select **New Web Service**.
3. Link your GitHub repository.
4. Set the build command:
   ```bash
   pip install -r requirements.txt
   ```
5. Set the start command:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
6. Add `GEMINI_API_KEY` under **Environment Variables** in the Render settings page.

### Frontend (Vercel)
1. Commit the `frontend/` directory to a GitHub repository.
2. In Vercel, click **New Project** and import the repository.
3. Configure the output directory as `dist` and build command as `npm run build`.
4. (Optional) Set `VITE_API_URL` to point to your live Render backend URL.
5. Click **Deploy**.

---

## Future Improvements
- **Optical Character Recognition (OCR) Speedups**: Transition from EasyOCR (CPU) to PaddleOCR or a GPU-accelerated server in cloud production environments.
- **Multiple Collection Names**: Support indexing multiple folders or teams using individual Chroma collections.
- **Advanced Citations**: Display highlighted blocks inside a PDF viewer on the frontend matching the exact paragraph bounding box.
