from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    jwt_secret: str = "change-this-secret-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 days

    database_url: str = "sqlite:///./quickgpt.db"

    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"  # swap for another OpenAI-compatible endpoint if desired
    llm_model: str = "gpt-4o-mini"

    embedding_model: str = "all-MiniLM-L6-v2"
    vector_store_dir: str = "./vector_stores"

    default_credits: int = 20
    text_message_cost: int = 1
    rag_query_cost: int = 2

    class Config:
        env_file = ".env"


@lru_cache
def get_settings():
    return Settings()
