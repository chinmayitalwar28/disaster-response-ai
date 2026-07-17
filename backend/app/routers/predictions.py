from fastapi import APIRouter

from app.schemas.analytics import RiskPrediction
from app.services.ai_service import predict_risk

router = APIRouter(prefix="/api/predictions", tags=["predictions"])

DISASTER_TYPES = ["flood", "cyclone", "wildfire", "landslide", "heatwave"]
DEFAULT_REGIONS = [
    "Coastal Delta Region",
    "Northern Hill District",
    "Central Metro Zone",
    "Eastern River Basin",
    "Western Plains",
]


@router.get("", response_model=list[RiskPrediction])
def get_predictions(region: str | None = None):
    regions = [region] if region else DEFAULT_REGIONS
    results = []
    for r in regions:
        for disaster_type in DISASTER_TYPES:
            results.append(predict_risk(r, disaster_type))
    return results


@router.get("/regions")
def get_regions():
    return {"regions": DEFAULT_REGIONS, "disaster_types": DISASTER_TYPES}
