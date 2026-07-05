import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Chat, Message
from app.schemas import ChatOut, ChatCreate, ChatMessageIn, MessageOut
from app.auth import get_current_user
from app.llm.client import generate_reply
from app.rag.vector_store import search as rag_search
from app.config import get_settings

router = APIRouter(prefix="/api/chat", tags=["chat"])
settings = get_settings()


@router.post("/create", response_model=ChatOut)
def create_chat(payload: ChatCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    chat = Chat(user_id=user.id, mode=payload.mode)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat


@router.get("/list", response_model=list[ChatOut])
def list_chats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Chat).filter(Chat.user_id == user.id).order_by(Chat.updated_at.desc()).all()


@router.delete("/{chat_id}")
def delete_chat(chat_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    db.delete(chat)
    db.commit()
    return {"success": True}


@router.post("/message", response_model=MessageOut)
def send_message(payload: ChatMessageIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    chat = db.query(Chat).filter(Chat.id == payload.chat_id, Chat.user_id == user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    cost = settings.rag_query_cost if chat.mode == "rag" else settings.text_message_cost
    if user.credits < cost:
        raise HTTPException(status_code=402, detail="Not enough credits")

    user_msg = Message(chat_id=chat.id, role="user", content=payload.prompt)
    db.add(user_msg)

    sources_json = None
    if chat.mode == "rag":
        hits = rag_search(user.id, payload.prompt)
        if not hits:
            reply_text = (
                "You haven't uploaded any documents yet, so I have nothing to search. "
                "Upload a document first, or switch this chat to normal mode."
            )
        else:
            context = "\n\n".join(f"[{h['filename']}]: {h['text']}" for h in hits)
            messages = [
                {
                    "role": "system",
                    "content": (
                        "Answer using ONLY the provided context. If the answer isn't in the "
                        "context, say so explicitly. Cite the filename for each claim."
                    ),
                },
                {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {payload.prompt}"},
            ]
            reply_text = generate_reply(messages)
            sources_json = json.dumps([{"filename": h["filename"], "score": h["score"]} for h in hits])
    else:
        history = [{"role": m.role, "content": m.content} for m in chat.messages[-10:]]
        reply_text = generate_reply(history + [{"role": "user", "content": payload.prompt}])

    assistant_msg = Message(chat_id=chat.id, role="assistant", content=reply_text, sources=sources_json)
    db.add(assistant_msg)

    user.credits -= cost
    if chat.name == "New Chat":
        chat.name = payload.prompt[:40]

    db.commit()
    db.refresh(assistant_msg)
    return assistant_msg
