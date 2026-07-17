import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.db.database import Base, engine
from app.db.seed import seed_if_empty
from app.routers import (
    admin,
    analytics,
    auth,
    chatbot,
    disasters,
    donations,
    image_analysis,
    missing_persons,
    predictions,
    shelters,
    sos,
    volunteers,
)

app = FastAPI(
    title="GenRescue AI API",
    description="Backend for GenRescue AI — Intelligent Disaster Response Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(disasters.router)
app.include_router(sos.router)
app.include_router(shelters.router)
app.include_router(volunteers.router)
app.include_router(donations.router)
app.include_router(missing_persons.router)
app.include_router(chatbot.router)
app.include_router(image_analysis.router)
app.include_router(predictions.router)
app.include_router(analytics.router)
app.include_router(admin.router)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    seed_if_empty()


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "genrescue-ai-backend", "ai_provider_configured": settings.has_ai_provider}
