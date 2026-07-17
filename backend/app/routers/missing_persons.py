from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import MissingPerson
from app.schemas.missing_person import FaceMatchResult, MissingPersonCreate, MissingPersonOut
from app.services.ai_service import face_match

router = APIRouter(prefix="/api/missing-persons", tags=["missing-persons"])


@router.get("", response_model=list[MissingPersonOut])
def list_missing_persons(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(MissingPerson)
    if status:
        query = query.filter(MissingPerson.status == status)
    return query.order_by(MissingPerson.created_at.desc()).all()


@router.post("", response_model=MissingPersonOut)
def report_missing_person(payload: MissingPersonCreate, db: Session = Depends(get_db)):
    person = MissingPerson(**payload.model_dump())
    db.add(person)
    db.commit()
    db.refresh(person)
    return person


@router.patch("/{person_id}/found", response_model=MissingPersonOut)
def mark_found(person_id: int, db: Session = Depends(get_db)):
    person = db.query(MissingPerson).filter(MissingPerson.id == person_id).first()
    if not person:
        raise HTTPException(status_code=404, detail="Record not found")
    person.status = "found"
    db.commit()
    db.refresh(person)
    return person


@router.post("/match", response_model=list[FaceMatchResult])
async def match_face(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """AI-assisted face matching against the missing-persons registry (mocked; see ai_service.face_match)."""
    contents = await file.read()
    candidates = [
        {"id": p.id, "name": p.name, "photo_url": p.photo_url}
        for p in db.query(MissingPerson).filter(MissingPerson.status == "missing").all()
    ]
    return face_match(contents, candidates)
