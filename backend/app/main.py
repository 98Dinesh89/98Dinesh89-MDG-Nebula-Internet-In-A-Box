from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.search.router import router

app = FastAPI(title="Internet In A Box — Search Service")

# Allow requests from the Vite dev server and from Node.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],    # LAN project, no auth — open is fine
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

# Health check — Node.js pings this on startup to confirm Python is ready
@app.get("/health")
def health():
    return {"ok": True}