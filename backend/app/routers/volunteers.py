from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_roles
from app.db.database import get_db
from app.db.models import User, VolunteerTask
from app.schemas.volunteer import VolunteerOut, VolunteerTaskAssign, VolunteerTaskCreate, VolunteerTaskOut

router = APIRouter(prefix="/api/volunteers", tags=["volunteers"])


def _skill_match_score(required_skill: str, volunteer_skills: str) -> int:
    required = required_skill.strip().lower()
    skills = [s.strip().lower() for s in volunteer_skills.split(",") if s.strip()]
    return 2 if required in skills else (1 if required == "general" else 0)


@router.get("", response_model=list[VolunteerOut])
def list_volunteers(db: Session = Depends(get_db)):
    return db.query(User).filter(User.role == "volunteer").all()


@router.get("/tasks", response_model=list[VolunteerTaskOut])
def list_tasks(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(VolunteerTask)
    if status:
        query = query.filter(VolunteerTask.status == status)
    return query.order_by(VolunteerTask.created_at.desc()).all()


@router.post("/tasks", response_model=VolunteerTaskOut, dependencies=[Depends(require_roles("admin"))])
def create_task(payload: VolunteerTaskCreate, db: Session = Depends(get_db)):
    task = VolunteerTask(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("/tasks/{task_id}/suggested-matches", response_model=list[VolunteerOut])
def suggested_matches(task_id: int, db: Session = Depends(get_db)):
    """Simple skill-matching: ranks available volunteers by overlap with the task's required skill."""
    task = db.query(VolunteerTask).filter(VolunteerTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    volunteers = db.query(User).filter(User.role == "volunteer", User.availability == "available").all()
    ranked = sorted(volunteers, key=lambda v: _skill_match_score(task.required_skill, v.skills), reverse=True)
    return [v for v in ranked if _skill_match_score(task.required_skill, v.skills) > 0] or ranked


@router.post("/tasks/{task_id}/assign", response_model=VolunteerTaskOut, dependencies=[Depends(require_roles("admin"))])
def assign_task(task_id: int, payload: VolunteerTaskAssign, db: Session = Depends(get_db)):
    task = db.query(VolunteerTask).filter(VolunteerTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    volunteer = db.query(User).filter(User.id == payload.volunteer_id, User.role == "volunteer").first()
    if not volunteer:
        raise HTTPException(status_code=404, detail="Volunteer not found")

    task.volunteer_id = volunteer.id
    task.status = "assigned"
    volunteer.availability = "busy"
    db.commit()
    db.refresh(task)
    return task


@router.post("/tasks/{task_id}/complete", response_model=VolunteerTaskOut)
def complete_task(task_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(VolunteerTask).filter(VolunteerTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.status = "done"
    if task.volunteer_id:
        volunteer = db.query(User).filter(User.id == task.volunteer_id).first()
        if volunteer:
            volunteer.availability = "available"
    db.commit()
    db.refresh(task)
    return task
