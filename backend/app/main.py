from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.websocket import manager, make_system_event
from app.routers import auth, activities, users, stats
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database tables on startup."""
    await init_db()
    yield


app = FastAPI(
    title="DevPulse API",
    description="Real-Time Developer Activity Dashboard Backend",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(activities.router)
app.include_router(users.router)
app.include_router(stats.router)


# ── WebSocket endpoint ────────────────────────────────────────────────────────
@app.websocket("/ws/feed")
async def websocket_feed(websocket: WebSocket):
    await manager.connect(websocket)
    await websocket.send_text(
        __import__("json").dumps(
            make_system_event(
                f"Connected! {manager.connection_count} user(s) online."
            )
        )
    )
    try:
        while True:
            # Keep connection alive; clients only receive broadcasts
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket)


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "connections": manager.connection_count}
