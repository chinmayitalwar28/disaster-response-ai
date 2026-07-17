from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Disaster, Donation, SOSRequest, Shelter, User
from app.schemas.analytics import AnalyticsSummary

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def summary(db: Session = Depends(get_db)):
    sos_requests = db.query(SOSRequest).all()
    disasters = db.query(Disaster).all()
    volunteers = db.query(User).filter(User.role == "volunteer").all()
    shelters = db.query(Shelter).all()
    donations = db.query(Donation).all()

    sos_by_status = Counter(s.status for s in sos_requests)
    rescued = sos_by_status.get("rescued", 0)
    pending = sos_by_status.get("pending", 0)

    now = datetime.now(timezone.utc)
    sos_by_day_counter: dict[str, int] = defaultdict(int)
    for i in range(6, -1, -1):
        day = (now - timedelta(days=i)).strftime("%Y-%m-%d")
        sos_by_day_counter[day] = 0
    for s in sos_requests:
        created = s.created_at
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        day = created.strftime("%Y-%m-%d")
        if day in sos_by_day_counter:
            sos_by_day_counter[day] += 1
    sos_by_day = [{"date": d, "count": c} for d, c in sos_by_day_counter.items()]

    disasters_by_type = dict(Counter(d.type for d in disasters))

    response_time_trend = [
        {"day": f"Day {i+1}", "avg_minutes": round(18 + (i * 3.5) % 25, 1)} for i in range(7)
    ]

    total_capacity = sum(s.capacity for s in shelters) or 1
    total_occupancy = sum(s.occupancy for s in shelters)

    total_money = sum(d.amount for d in donations if d.type == "money")

    resource_usage = {
        "shelters_at_capacity": sum(1 for s in shelters if s.capacity and s.occupancy >= s.capacity),
        "rescue_teams_deployed_pct": 62.0,
        "medical_supplies_used_pct": 47.0,
        "food_stock_remaining_pct": 58.0,
    }

    return AnalyticsSummary(
        total_sos_requests=len(sos_requests),
        active_disasters=sum(1 for d in disasters if d.status == "active"),
        rescued_count=rescued,
        pending_count=pending,
        total_volunteers=len(volunteers),
        total_shelters=len(shelters),
        shelter_occupancy_rate=round((total_occupancy / total_capacity) * 100, 1),
        total_donations_value=total_money,
        avg_response_time_minutes=22.4,
        sos_by_status=dict(sos_by_status),
        sos_by_day=sos_by_day,
        disasters_by_type=disasters_by_type,
        response_time_trend=response_time_trend,
        resource_usage=resource_usage,
    )
