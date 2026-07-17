from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import Disaster, RescueTeam, SOSRequest, Shelter, User
from app.schemas.disaster import RescueTeamOut

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_roles("admin"))])


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    return {
        "active_disasters": db.query(Disaster).filter(Disaster.status == "active").count(),
        "pending_sos": db.query(SOSRequest).filter(SOSRequest.status == "pending").count(),
        "dispatched_sos": db.query(SOSRequest).filter(SOSRequest.status == "dispatched").count(),
        "rescued_sos": db.query(SOSRequest).filter(SOSRequest.status == "rescued").count(),
        "available_teams": db.query(RescueTeam).filter(RescueTeam.status == "available").count(),
        "total_shelters": db.query(Shelter).count(),
        "registered_volunteers": db.query(User).filter(User.role == "volunteer").count(),
        "registered_citizens": db.query(User).filter(User.role == "citizen").count(),
    }


@router.post("/sos/{sos_id}/allocate-team/{team_id}", response_model=RescueTeamOut)
def allocate_team(sos_id: int, team_id: int, db: Session = Depends(get_db)):
    sos = db.query(SOSRequest).filter(SOSRequest.id == sos_id).first()
    team = db.query(RescueTeam).filter(RescueTeam.id == team_id).first()
    if not sos or not team:
        raise HTTPException(status_code=404, detail="SOS request or rescue team not found")
    if team.status == "deployed":
        raise HTTPException(status_code=400, detail="This team is already deployed")

    team.status = "deployed"
    team.assigned_sos_id = sos.id
    sos.status = "dispatched"
    sos.assigned_team = team.name
    db.commit()
    db.refresh(team)
    return team


@router.post("/rescue-teams/{team_id}/release", response_model=RescueTeamOut)
def release_team(team_id: int, db: Session = Depends(get_db)):
    team = db.query(RescueTeam).filter(RescueTeam.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Rescue team not found")
    team.status = "available"
    team.assigned_sos_id = None
    db.commit()
    db.refresh(team)
    return team
