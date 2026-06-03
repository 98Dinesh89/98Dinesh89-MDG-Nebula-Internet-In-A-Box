from sentence_transformers import SentenceTransformer

MODEL_NAME = "all-MiniLM-L6-v2"

print(f"[Embedder] Loading model: {MODEL_NAME}")
model = SentenceTransformer(MODEL_NAME)
print(f"[Embedder] Model ready")


def embed(text: str) -> list[float]:
    """
    Convert a string into a 384-dimension vector.
    Similar meaning → nearby vectors in space.
    This is the core of semantic search.
    """

    return model.encode([text])[0].tolist()