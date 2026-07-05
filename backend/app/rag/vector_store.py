import os
import json
import faiss
from app.config import get_settings
from app.rag.embeddings import embed_texts

settings = get_settings()
os.makedirs(settings.vector_store_dir, exist_ok=True)


def _paths(user_id: int):
    base = os.path.join(settings.vector_store_dir, f"user_{user_id}")
    return base + ".index", base + ".json"


def add_chunks(user_id: int, filename: str, chunks: list[str]) -> int:
    """Embeds chunks and appends them to this user's FAISS index on disk."""
    index_path, meta_path = _paths(user_id)
    vectors = embed_texts(chunks)
    dim = vectors.shape[1]

    if os.path.exists(index_path):
        index = faiss.read_index(index_path)
        with open(meta_path, "r") as f:
            meta = json.load(f)
    else:
        index = faiss.IndexFlatIP(dim)  # cosine similarity since embeddings are normalized
        meta = []

    index.add(vectors)
    for chunk in chunks:
        meta.append({"filename": filename, "text": chunk})

    faiss.write_index(index, index_path)
    with open(meta_path, "w") as f:
        json.dump(meta, f)

    return len(chunks)


def search(user_id: int, query: str, top_k: int = 4) -> list[dict]:
    index_path, meta_path = _paths(user_id)
    if not os.path.exists(index_path):
        return []

    index = faiss.read_index(index_path)
    with open(meta_path, "r") as f:
        meta = json.load(f)

    query_vec = embed_texts([query])
    scores, indices = index.search(query_vec, min(top_k, index.ntotal))

    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx == -1:
            continue
        results.append({**meta[idx], "score": float(score)})
    return results
