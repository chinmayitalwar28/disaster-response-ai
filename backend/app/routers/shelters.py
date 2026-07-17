from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import Shelter
from app.schemas.shelter import ShelterCreate, ShelterOut, ShelterUpdate

router = APIRouter(prefix="/api/shelters", tags=["shelters"])


@router.get("", response_model=list[ShelterOut])
def list_shelters(db: Session = Depends(get_db)):
    return db.query(Shelter).all()


@router.post("", response_model=ShelterOut, dependencies=[Depends(require_roles("admin"))])
def create_shelter(payload: ShelterCreate, db: Session = Depends(get_db)):
    shelter = Shelter(**payload.model_dump())
    db.add(shelter)
    db.commit()
    db.refresh(shelter)
    return shelter


@router.patch("/{shelter_id}", response_model=ShelterOut, dependencies=[Depends(require_roles("admin", "volunteer"))])
def update_shelter(shelter_id: int, payload: ShelterUpdate, db: Session = Depends(get_db)):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()
    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(shelter, field, value)
    db.commit()
    db.refresh(shelter)
    return shelter
