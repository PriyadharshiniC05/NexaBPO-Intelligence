from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

# Import all models so SQLAlchemy registers them
import app.models.models  # noqa

# Import routers
from app.routes.auth import router as auth_router
from app.routes.dashboard import router as dashboard_router
from app.routes.agents import router as agents_router
from app.routes.tickets import router as tickets_router
from app.routes.analytics import router as analytics_router
from app.routes.ai_routes import router as ai_router

app = FastAPI(
    title="NexaBPO API",
    description="Intelligent BPO Operations Platform — Backend API",
    version="1.0.0",
)

# ─── CORS ─────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── ROUTERS ──────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(agents_router)
app.include_router(tickets_router)
app.include_router(analytics_router)
app.include_router(ai_router)


@app.get("/")
def root():
    return {
        "app": "NexaBPO API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
