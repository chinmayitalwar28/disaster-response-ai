from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import Donation
from app.schemas.donation import DonationCreate, DonationOut, DonationStatusUpdate

router = APIRouter(prefix="/api/donations", tags=["donations"])


@router.get("", response_model=list[DonationOut])
def list_donations(type: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Donation)
    if type:
        query = query.filter(Donation.type == type)
    return query.order_by(Donation.created_at.desc()).all()


@router.post("", response_model=DonationOut)
def create_donation(payload: DonationCreate, db: Session = Depends(get_db)):
    donation = Donation(**payload.model_dump())
    db.add(donation)
    db.commit()
    db.refresh(donation)
    return donation


@router.patch("/{donation_id}/status", response_model=DonationOut, dependencies=[Depends(require_roles("admin", "volunteer"))])
def update_status(donation_id: int, payload: DonationStatusUpdate, db: Session = Depends(get_db)):
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    donation.status = payload.status
    db.commit()
    db.refresh(donation)
    return donation


@router.get("/summary")
def donation_summary(db: Session = Depends(get_db)):
    donations = db.query(Donation).all()
    by_type: dict[str, dict] = {}
    total_money = 0.0
    for d in donations:
        bucket = by_type.setdefault(d.type, {"count": 0, "delivered": 0})
        bucket["count"] += 1
        if d.status == "delivered":
            bucket["delivered"] += 1
        if d.type == "money":
            total_money += d.amount
    return {"by_type": by_type, "total_money": total_money, "total_donations": len(donations)}
