from sentence_transformers import SentenceTransformer

# Load once at module level — this is important.
# Loading the model is expensive (~2 seconds).
# If we loaded it inside the function it would reload on every request.
# Module-level loading means it loads once when the server starts.
#
# all-MiniLM-L6-v2:
# - ~80MB on disk
# - runs entirely offline after first download
# - 384-dimension embeddings
# - fast enough for real-time search on CPU
# - good quality for semantic similarity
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
    # The model expects a list, returns a numpy array.
    # .tolist() converts it to plain Python floats for JSON serialisation.
    return model.encode([text])[0].tolist()