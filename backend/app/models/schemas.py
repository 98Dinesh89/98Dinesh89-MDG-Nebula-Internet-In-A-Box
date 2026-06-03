from pydantic import BaseModel

# Shape of the indexing request Node.js sends after a file upload
class IndexRequest(BaseModel):
    filePath: str       # absolute path on disk e.g. /backend/uploads/1234-notes.pdf
    fileName: str       # original human-readable name
    fileUrl:  str       # public download URL
    fileType: str       # mimetype
    room:     str       # which room this file belongs to
    username: str       # who uploaded it
    timestamp: str      # ISO string

# Shape of the search request
class SearchRequest(BaseModel):
    query: str
    room:  str          # only search within this room
    limit: int = 5      # max results to return