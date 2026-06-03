from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.search.router import router

app = FastAPI(title="Internet In A Box — Search Service")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],    
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/health")
def health():
    return {"ok": True}