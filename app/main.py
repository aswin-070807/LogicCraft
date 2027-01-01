from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from app.database import Base, engine
from app.routers import auth_router, cert_router, progress_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="LogicCraft API — Powered by SYRA Solutions")


@app.middleware("http")
async def add_no_cache_headers(request: Request, call_next):
    response = await call_next(request)
    if not request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
    return response

app.include_router(auth_router.router)
app.include_router(progress_router.router)
app.include_router(cert_router.router)

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"
INDEX_FILE = BASE_DIR / "index.html"

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
def serve_home():
    return FileResponse(str(INDEX_FILE))


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    # Serve SPA shell for client-side routes (/verify, /signup, /signin, /dashboard, etc.)
    return FileResponse(str(INDEX_FILE))
