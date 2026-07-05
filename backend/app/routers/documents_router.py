from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Document
from app.schemas import DocumentOut
from app.auth import get_current_user
from app.rag.document_processor import extract_text, chunk_text
from app.rag.vector_store import add_chunks

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("/upload", response_model=DocumentOut)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    file_bytes = await file.read()
    text = extract_text(file.filename, file_bytes)
    chunks = chunk_text(text)
    count = add_chunks(user.id, file.filename, chunks)

    doc = Document(user_id=user.id, filename=file.filename, chunk_count=count)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.get("/list", response_model=list[DocumentOut])
def list_documents(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Document).filter(Document.user_id == user.id).all()
