import os
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import SOSRequest
from app.schemas.sos import SOSCreate, SOSOut, SOSStatusUpdate

router = APIRouter(prefix="/api/sos", tags=["sos"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

_EMERGENCY_PRIORITY = {
    "medical": "critical",
    "fire": "critical",
    "trapped": "critical",
    "flood": "high",
    "collapse": "high",
    "general": "medium",
}


def _auto_priority(emergency_type: str) -> str:
    return _EMERGENCY_PRIORITY.get(emergency_type, "medium")


@router.post("", response_model=SOSOut)
def create_sos(payload: SOSCreate, db: Session = Depends(get_db)):
    """Public endpoint — SOS submission must work even for unauthenticated/offline citizens."""
    if payload.client_ref:
        existing = db.query(SOSRequest).filter(SOSRequest.client_ref == payload.client_ref).first()
        if existing:
            return existing  # idempotent: offline queue may retry the same request

    sos = SOSRequest(
        **payload.model_dump(),
        priority=_auto_priority(payload.emergency_type),
    )
    db.add(sos)
    db.commit()
    db.refresh(sos)
    return sos


@router.get("", response_model=list[SOSOut])
def list_sos(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(SOSRequest)
    if status:
        query = query.filter(SOSRequest.status == status)
    return query.order_by(SOSRequest.created_at.desc()).all()


@router.get("/{sos_id}", response_model=SOSOut)
def get_sos(sos_id: int, db: Session = Depends(get_db)):
    sos = db.query(SOSRequest).filter(SOSRequest.id == sos_id).first()
    if not sos:
        raise HTTPException(status_code=404, detail="SOS request not found")
    return sos


@router.patch("/{sos_id}/status", response_model=SOSOut, dependencies=[Depends(require_roles("admin", "volunteer"))])
def update_sos_status(sos_id: int, payload: SOSStatusUpdate, db: Session = Depends(get_db)):
    sos = db.query(SOSRequest).filter(SOSRequest.id == sos_id).first()
    if not sos:
        raise HTTPException(status_code=404, detail="SOS request not found")
    sos.status = payload.status
    if payload.assigned_team:
        sos.assigned_team = payload.assigned_team
    db.commit()
    db.refresh(sos)
    return sos


@router.post("/upload")
async def upload_attachment(file: UploadFile = File(...)):
    """Accepts an image or voice note for an SOS request and returns a servable URL."""
    ext = os.path.splitext(file.filename or "")[1] or ".bin"
    stored_name = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, stored_name)
    contents = await file.read()
    with open(dest_path, "wb") as f:
        f.write(contents)
    return {"url": f"/uploads/{stored_name}"}
