from pydantic import BaseModel


class IndexRequest(BaseModel):
    filePath: str       
    fileName: str    
    fileType: str   
    fileUrl:  str       
    room:     str      
    username: str      
    timestamp: str     


class SearchRequest(BaseModel):
    query: str
    room:  str          
    limit: int = 5     