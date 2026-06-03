from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models.schemas     import IndexRequest, SearchRequest
from app.embedding.embedder import embed
from app.indexing.extractor import extract_text
from app.indexing.indexer   import store, search, delete_by_room

router = APIRouter()


@router.post("/index")
def index_file(req: IndexRequest):
    if not __import__("os").path.exists(req.filePath):
        raise HTTPException(status_code=404, detail=f"File not found: {req.filePath}")

    text             = extract_text(req.filePath, req.fileType)
    content_to_embed = text if text.strip() else req.fileName
    embedding        = embed(content_to_embed)
    file_id          = __import__("os").path.basename(req.filePath)

    store(
        file_id   = file_id,
        embedding = embedding,
        file_name = req.fileName,
        file_url  = req.fileUrl,
        file_type = req.fileType,
        room      = req.room,
        username  = req.username,
        timestamp = req.timestamp,
        text      = text,
    )

    print(f"[Index] {req.fileName} indexed for room '{req.room}'")
    return {"ok": True, "indexed": req.fileName}


@router.post("/search")
def search_files(req: SearchRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    query_embedding = embed(req.query)
    results         = search(query_embedding, req.room, req.limit)
    return {"ok": True, "results": results}


class DeleteRoomRequest(BaseModel):
    room: str

@router.post("/delete-room")
def delete_room_embeddings(req: DeleteRoomRequest):
    """
    Delete all ChromaDB embeddings that belong to a room.
    Called by roomDeletionService.js during cascade room deletion.
    """
    deleted = delete_by_room(req.room)
    print(f"[Delete] Removed {deleted} embeddings for room '{req.room}'")
    return {"ok": True, "deleted": deleted}