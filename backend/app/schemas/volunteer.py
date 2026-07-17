from datetime import datetime

from pydantic import BaseModel


class VolunteerOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    skills: str
    availability: str
    lat: float
    lng: float

    class Config:
        from_attributes = True


class VolunteerTaskOut(BaseModel):
    id: int
    volunteer_id: int | None
    title: str
    description: str
    required_skill: str
    location: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class VolunteerTaskCreate(BaseModel):
    title: str
    description: str = ""
    required_skill: str = "general"
    location: str = ""


class VolunteerTaskAssign(BaseModel):
    volunteer_id: int
