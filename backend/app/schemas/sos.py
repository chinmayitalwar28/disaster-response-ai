from datetime import datetime

from pydantic import BaseModel


class SOSCreate(BaseModel):
    client_ref: str = ""
    reporter_name: str = "Anonymous"
    message: str = ""
    emergency_type: str = "general"
    lat: float
    lng: float
    address: str = ""
    image_url: str = ""
    voice_url: str = ""


class SOSOut(BaseModel):
    id: int
    client_ref: str
    reporter_name: str
    message: str
    emergency_type: str
    lat: float
    lng: float
    address: str
    image_url: str
    voice_url: str
    priority: str
    status: str
    assigned_team: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SOSStatusUpdate(BaseModel):
    status: str
    assigned_team: str = ""
