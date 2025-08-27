import os, time, uuid, shutil
from pathlib import Path
from dotenv import load_dotenv

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# LangChain / RAG bits
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings

# Optional LLM (OpenAI)
from openai import OpenAI

load_dotenv()

DATA_DIR = Path(__file__).parent / "data"
INDEX_DIR = Path(__file__).parent / "index"
DATA_DIR.mkdir(exist_ok=True, parents=True)
INDEX_DIR.mkdir(exist_ok=True, parents=True)

app = FastAPI(title="HR Assistant RAG (FAISS)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

# ---- Embeddings & Vectorstore (lazy) ----
_embeddings = None
_vectorstore = None

def get_embeddings():
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
    return _embeddings

def load_or_create_vectorstore():
    global _vectorstore
    if _vectorstore is not None:
        return _vectorstore
    if (INDEX_DIR / "index.faiss").exists() and (INDEX_DIR / "index.pkl").exists():
        _vectorstore = FAISS.load_local(str(INDEX_DIR), get_embeddings(), allow_dangerous_deserialization=True)
    else:
        _vectorstore = FAISS.from_texts(["This is an empty index. Add documents via /ingest."], get_embeddings())
        _vectorstore.save_local(str(INDEX_DIR))
    return _vectorstore

# ---- Utils ----
def chunk_documents(docs):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800, chunk_overlap=120,
        separators=["\n\n", "\n", " ", ""]
    )
    return splitter.split_documents(docs)

def add_pdfs_to_index(filepaths):
    """Load PDFs, chunk, embed, and persist to FAISS."""
    vs = load_or_create_vectorstore()
    all_chunks = []
    for path in filepaths:
        loader = PyPDFLoader(str(path))
        docs = loader.load()
        chunks = chunk_documents(docs)
        all_chunks.extend(chunks)
    if all_chunks:
        vs.add_documents(all_chunks)
        vs.save_local(str(INDEX_DIR))
    return len(all_chunks)

# ---- Schemas ----
class QueryReq(BaseModel):
    question: str
    k: int = 5
    use_openai: bool = True
    model: str = "gpt-4o-mini"  # change if you prefer another model


# --- add near your existing imports ---
import asyncio, json, datetime
from fastapi.responses import StreamingResponse
from typing import AsyncGenerator

# --- SSE stream ---
@app.get("/events/stream")
async def events_stream(userId: str):
    async def event_gen() -> AsyncGenerator[str, None]:
        # Initial snapshot
        snapshot = {
            "type": "snapshot",
            "payload": {
                "announcements": [{"id":"a1","title":"Fire Drill Tomorrow 5 PM","time":"Tomorrow 17:00","severity":"info"}],
                "policyUpdates": [{"id":"p1","title":"Travel Policy v2.1","page": 10}],
                "holidays": [{"id":"h1","name":"Ganesh Chaturthi","date":"2025-09-01"}],
                "requests": [{"id":"r1","kind":"WFH","status":"Approved"}],
                "approvals": [],
                "leaveBalance": {"apl": 14, "sl": 8, "cl": 6},
                "birthdays": [{"id":"b1","name":"Priya K","date":"2025-08-30"}],
                "outages": []
            }
        }
        yield f"data: {json.dumps(snapshot)}\n\n"

        # Periodic patches (simulate)
        while True:
            patch = {
                "type": "patch",
                "payload": {"announcements": [{"id":"a1","title":"Fire Drill Tomorrow 5 PM","time": datetime.datetime.now().strftime('%H:%M'),"severity":"info"}]}
            }
            yield f"data: {json.dumps(patch)}\n\n"
            await asyncio.sleep(15)

    return StreamingResponse(event_gen(), media_type="text/event-stream")

# --- attendance endpoint (optimistic) ---
class ClockReq(BaseModel):
    userId: str
    action: str  # "clocked_in" or "clocked_out"

@app.post("/attendance/clock")
async def attendance_clock(req: ClockReq):
    # TODO: write to DB/timekeeper
    return {"ok": True, "status": req.action, "at": datetime.datetime.utcnow().isoformat()}



# ---- Routes ----
@app.post("/ingest")
async def ingest(files: list[UploadFile] = File(...)):
    """Upload one or more PDFs and add them to FAISS index."""
    saved_paths = []
    for f in files:
        if not f.filename.lower().endswith(".pdf"):
            continue
        dest = DATA_DIR / f"{uuid.uuid4()}_{f.filename}"
        with dest.open("wb") as out:
            shutil.copyfileobj(f.file, out)
        saved_paths.append(dest)

    t0 = time.time()
    n_chunks = add_pdfs_to_index(saved_paths)
    return {"ok": True, "files_ingested": len(saved_paths), "chunks_added": n_chunks, "took_sec": round(time.time()-t0, 2)}

@app.post("/query")
def query(req: QueryReq):
    """Retrieve top K chunks and optionally run an LLM over them."""
    vs = load_or_create_vectorstore()
    retriever = vs.as_retriever(search_kwargs={"k": req.k})
    t0 = time.time()
    docs = retriever.get_relevant_documents(req.question)
    contexts = [
        {
            "source": d.metadata.get("source", "unknown"),
            "page": d.metadata.get("page", None),
            "snippet": d.page_content[:600]
        } for d in docs
    ]

    final_answer = ""
    if req.use_openai and os.getenv("OPENAI_API_KEY"):
        client = OpenAI()
        context_text = "\n\n".join(
            f"[Source p.{c['page']}] {c['snippet']}" for c in contexts
        )
        prompt = f"""You are an HR Assistant. Answer the user strictly from the CONTEXT.
If the answer is not in the context, say you don't have that information.

QUESTION:
{req.question}

CONTEXT:
{context_text}
"""
        resp = client.chat.completions.create(
            model=req.model,
            messages=[{"role":"system","content":"Be concise and cite page numbers in parentheses when helpful."},
                      {"role":"user","content": prompt}],
            temperature=0.2,
        )
        final_answer = resp.choices[0].message.content.strip()
    else:
        # Extractive fallback (no LLM)
        final_answer = "Top relevant excerpts:\n\n" + "\n\n---\n\n".join(c["snippet"] for c in contexts)

    return {
        "answer": final_answer,
        "sources": contexts,
        "took_sec": round(time.time()-t0, 2)
    }

@app.get("/health")
def health():
    return {"ok": True}
