from pydantic import BaseModel


class RiskPrediction(BaseModel):
    region: str
    disaster_type: str
    risk_score: float
    risk_level: str
    factors: dict


class AnalyticsSummary(BaseModel):
    total_sos_requests: int
    active_disasters: int
    rescued_count: int
    pending_count: int
    total_volunteers: int
    total_shelters: int
    shelter_occupancy_rate: float
    total_donations_value: float
    avg_response_time_minutes: float
    sos_by_status: dict
    sos_by_day: list
    disasters_by_type: dict
    response_time_trend: list
    resource_usage: dict
