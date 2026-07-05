from functools import lru_cache
from sentence_transformers import SentenceTransformer
from app.config import get_settings

settings = get_settings()


@lru_cache
def get_embedder():
    return SentenceTransformer(settings.embedding_model)


def embed_texts(texts: list[str]):
    model = get_embedder()
    return model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
