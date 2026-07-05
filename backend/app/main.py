from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers import auth_router, chat_router, documents_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="QuickGPT RAG API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(chat_router.router)
app.include_router(documents_router.router)


@app.get("/")
def root():
    return {"message": "Server is live"}
