from fastapi import APIRouter, File, UploadFile

from app.services.ai_service import analyze_image

router = APIRouter(prefix="/api/image-analysis", tags=["image-analysis"])


@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    """Classifies an uploaded disaster-scene photo (flood, fire, damaged building, blocked road, injured person)."""
    contents = await file.read()
    result = analyze_image(contents, file.filename or "")
    return result
