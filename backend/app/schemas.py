from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    credits: int

    class Config:
        from_attributes = True


class TokenOut(BaseModel):
    success: bool = True
    token: str
    user: UserOut


class MessageOut(BaseModel):
    id: int
    role: str
    content: str
    sources: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ChatOut(BaseModel):
    id: int
    name: str
    mode: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageOut] = []

    class Config:
        from_attributes = True


class ChatCreate(BaseModel):
    mode: str = "chat"


class ChatMessageIn(BaseModel):
    chat_id: int
    prompt: str


class DocumentOut(BaseModel):
    id: int
    filename: str
    chunk_count: int
    created_at: datetime

    class Config:
        from_attributes = True
