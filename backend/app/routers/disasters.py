from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import BlockedRoad, Disaster, EvacuationRoute, Hospital, RescueTeam
from app.schemas.disaster import (
    BlockedRoadOut,
    DisasterCreate,
    DisasterOut,
    EvacuationRouteOut,
    HospitalOut,
    RescueTeamOut,
)

router = APIRouter(prefix="/api/disasters", tags=["disasters"])


@router.get("", response_model=list[DisasterOut])
def list_disasters(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Disaster)
    if status:
        query = query.filter(Disaster.status == status)
    return query.order_by(Disaster.started_at.desc()).all()


@router.post("", response_model=DisasterOut, dependencies=[Depends(require_roles("admin"))])
def create_disaster(payload: DisasterCreate, db: Session = Depends(get_db)):
    disaster = Disaster(**payload.model_dump())
    db.add(disaster)
    db.commit()
    db.refresh(disaster)
    return disaster


@router.get("/hospitals", response_model=list[HospitalOut])
def list_hospitals(db: Session = Depends(get_db)):
    return db.query(Hospital).all()


@router.get("/rescue-teams", response_model=list[RescueTeamOut])
def list_rescue_teams(db: Session = Depends(get_db)):
    return db.query(RescueTeam).all()


@router.get("/blocked-roads", response_model=list[BlockedRoadOut])
def list_blocked_roads(db: Session = Depends(get_db)):
    return db.query(BlockedRoad).all()


@router.get("/evacuation-routes", response_model=list[EvacuationRouteOut])
def list_evacuation_routes(db: Session = Depends(get_db)):
    return db.query(EvacuationRoute).all()
