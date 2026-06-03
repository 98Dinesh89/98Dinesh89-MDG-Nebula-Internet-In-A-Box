import chromadb
import os

DB_PATH    = os.path.join(os.path.dirname(__file__), "../../chroma_db")
client     = chromadb.PersistentClient(path=DB_PATH)
collection = client.get_or_create_collection(
    name="files",
    metadata={"hnsw:space": "cosine"}
)


def store(file_id, embedding, file_name, file_url,
          file_type, room, username, timestamp, text):
    collection.upsert(
        ids        = [file_id],
        embeddings = [embedding],
        metadatas  = [{
            "fileName":  file_name,
            "fileUrl":   file_url,
            "fileType":  file_type,
            "room":      room,
            "username":  username,
            "timestamp": timestamp,
            "preview":   text[:300] if text else "",
        }],
        documents=[text or file_name],
    )


def search(query_embedding, room, limit=5):
    total = collection.count()
    if total == 0:
        return []

    n = min(limit, total)

    results   = collection.query(
        query_embeddings = [query_embedding],
        n_results        = n,
        where            = {"room": room},
        include          = ["metadatas", "distances"],
    )

    output    = []
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for meta, dist in zip(metadatas, distances):
        relevance = round((1 - dist / 2) * 100)
        output.append({
            "fileName":  meta["fileName"],
            "fileUrl":   meta["fileUrl"],
            "fileType":  meta["fileType"],
            "room":      meta["room"],
            "username":  meta["username"],
            "timestamp": meta["timestamp"],
            "preview":   meta.get("preview", ""),
            "relevance": relevance,
        })

    output.sort(key=lambda x: x["relevance"], reverse=True)
    return output


def delete_by_room(room: str) -> int:
    """
    Delete all embeddings where metadata.room == room.
    Returns the count of deleted items.
    """
    try:
        # Get IDs of all documents in this room first
        results = collection.get(
            where   = {"room": room},
            include = [],           # we only need IDs
        )
        ids = results.get("ids", [])
        if ids:
            collection.delete(ids=ids)
        return len(ids)
    except Exception as e:
        print(f"[Delete] ChromaDB error: {e}")
        return 0