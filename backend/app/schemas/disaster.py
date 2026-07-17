from datetime import datetime

from pydantic import BaseModel


class DisasterOut(BaseModel):
    id: int
    type: str
    title: str
    description: str
    severity: str
    status: str
    region: str
    lat: float
    lng: float
    affected_population: int
    started_at: datetime

    class Config:
        from_attributes = True


class DisasterCreate(BaseModel):
    type: str
    title: str
    description: str = ""
    severity: str = "medium"
    status: str = "active"
    region: str
    lat: float
    lng: float
    affected_population: int = 0


class HospitalOut(BaseModel):
    id: int
    name: str
    address: str
    lat: float
    lng: float
    beds_available: int
    contact: str

    class Config:
        from_attributes = True


class RescueTeamOut(BaseModel):
    id: int
    name: str
    type: str
    status: str
    members_count: int
    lat: float
    lng: float
    assigned_sos_id: int | None

    class Config:
        from_attributes = True


class BlockedRoadOut(BaseModel):
    id: int
    name: str
    reason: str
    coordinates: list

    class Config:
        from_attributes = True


class EvacuationRouteOut(BaseModel):
    id: int
    name: str
    coordinates: list
    destination_shelter_id: int | None

    class Config:
        from_attributes = True
