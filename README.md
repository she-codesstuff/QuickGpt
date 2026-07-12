# QuickGPT RAG

A fullstack AI chatbot with a genuine RAG (Retrieval-Augmented Generation) feature:
upload your own documents, then ask questions and get answers grounded in *your*
content with source citations — not just a wrapper around an LLM API.

## Deployment
https://quick-o3pwz1ljh-geethaaa373-2991s-projects.vercel.app/


## Stack
- **Backend:** FastAPI, SQLAlchemy (SQLite), JWT auth (python-jose + passlib/bcrypt),
  sentence-transformers embeddings, FAISS vector search, OpenAI-compatible LLM client
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, react-hot-toast, react-markdown

## Features
- Email/password auth with hashed passwords and JWT tokens
- Multiple chats per user, each in "chat" (general) or "rag" (document Q&A) mode
- Upload PDF/txt/md documents — chunked, embedded, and indexed per-user in FAISS
- RAG chat retrieves the most relevant chunks and forces the LLM to answer only
  from that context, returning which source files were used
- Simple credit system (general message = 1 credit, RAG query = 2 credits)

## Why this is more than a tutorial clone
The retrieval pipeline (chunking → embedding → vector search → grounded generation
→ citation) is implemented from scratch, not through a single "call the API" line.
That's the part worth walking an interviewer through.

## Running locally

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env       # then fill in your OPENAI_API_KEY and a real JWT_SECRET
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env       # points VITE_SERVER_URL at your backend
npm run dev
```

Open http://localhost:5173, sign up, upload a document from "My Documents",
start a "+ RAG Chat", and ask it something from that document.

## Notes / things to extend for extra credit
- Swap SQLite for Postgres for a "production-ready" story
- Add streaming responses (SSE) instead of waiting for the full reply
- Add a re-ranker (e.g. cross-encoder) on top of FAISS retrieval
- Add per-document delete + re-index
- Deploy backend on Render/Railway, frontend on Vercel
