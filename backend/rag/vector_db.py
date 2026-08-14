import os
import logging
import chromadb
from typing import List, Dict, Any
from sentence_transformers import SentenceTransformer
from config import settings

logger = logging.getLogger(__name__)

# Lazy initialization of embedding model to speed up server start
_embedding_model = None

def get_embedding_model():
    global _embedding_model
    if _embedding_model is None:
        logger.info("Loading SentenceTransformer model 'all-MiniLM-L6-v2'...")
        _embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        logger.info("SentenceTransformer model loaded.")
    return _embedding_model

class VectorDBManager:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=settings.CHROMA_DB_DIR)
        self.collection = self.client.get_or_create_collection(name="tender_chunks")

    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """
        Splits text into chunks of chunk_size with overlap.
        """
        if not text:
            return []
        
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunks.append(text[start:end])
            start += chunk_size - overlap
            
        return chunks

    def add_document(self, tender_id: str, filename: str, pages: List[Dict[str, Any]]):
        """
        Chunks the PDF pages, embeds them, and adds them to ChromaDB.
        """
        model = get_embedding_model()
        
        documents = []
        metadatas = []
        ids = []
        
        chunk_count = 0
        for page in pages:
            page_num = page["page_num"]
            page_text = page["text"]
            
            # Split page text into chunks
            chunks = self.chunk_text(page_text)
            
            for chunk_idx, chunk in enumerate(chunks):
                chunk_id = f"{tender_id}_p{page_num}_c{chunk_idx}_{uuid_name()}"
                documents.append(chunk)
                metadatas.append({
                    "tender_id": tender_id,
                    "filename": filename,
                    "page_num": page_num,
                    "chunk_index": chunk_idx
                })
                ids.append(chunk_id)
                chunk_count += 1

        if not documents:
            logger.warning(f"No text extracted to index for tender {tender_id}")
            return

        # Generate embeddings
        logger.info(f"Generating embeddings for {chunk_count} chunks...")
        embeddings = model.encode(documents, show_progress_bar=False).tolist()

        # Add to ChromaDB in batches to prevent payload limits
        batch_size = 200
        for i in range(0, len(documents), batch_size):
            end_idx = min(i + batch_size, len(documents))
            self.collection.add(
                ids=ids[i:end_idx],
                embeddings=embeddings[i:end_idx],
                documents=documents[i:end_idx],
                metadatas=metadatas[i:end_idx]
            )
            
        logger.info(f"Successfully added {chunk_count} chunks to ChromaDB for tender {tender_id}")

    def query_tender(self, tender_id: str, query: str, n_results: int = 5) -> List[Dict[str, Any]]:
        """
        Queries ChromaDB for chunks matching the query, filtered by tender_id.
        """
        model = get_embedding_model()
        query_embedding = model.encode([query]).tolist()[0]
        
        # Search
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where={"tender_id": tender_id}
        )
        
        retrieved_docs = []
        if results and results["documents"] and len(results["documents"][0]) > 0:
            for idx in range(len(results["documents"][0])):
                retrieved_docs.append({
                    "text": results["documents"][0][idx],
                    "metadata": results["metadatas"][0][idx],
                    "distance": results["distances"][0][idx] if "distances" in results else 0
                })
        return retrieved_docs

    def delete_tender_chunks(self, tender_id: str):
        """
        Deletes all chunks associated with a tender_id.
        """
        self.collection.delete(where={"tender_id": tender_id})
        logger.info(f"Deleted ChromaDB chunks for tender {tender_id}")

    def clear_database(self):
        """
        Deletes the entire collection and recreates it.
        """
        try:
            self.client.delete_collection("tender_chunks")
        except Exception:
            pass
        self.collection = self.client.get_or_create_collection(name="tender_chunks")
        logger.info("ChromaDB database cleared.")

    def get_status(self) -> Dict[str, Any]:
        """
        Returns stats about the vector database.
        """
        count = self.collection.count()
        return {
            "total_chunks": count,
            "collection_name": self.collection.name
        }

def uuid_name() -> str:
    import uuid
    return uuid.uuid4().hex[:8]

# Single instance of VectorDBManager
vector_db = VectorDBManager()
