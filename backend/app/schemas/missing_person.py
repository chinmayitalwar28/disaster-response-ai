from datetime import datetime

from pydantic import BaseModel


class MissingPersonCreate(BaseModel):
    name: str
    age: int = 0
    gender: str = ""
    last_seen_location: str = ""
    description: str = ""
    photo_url: str = ""


class MissingPersonOut(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    last_seen_location: str
    description: str
    photo_url: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class FaceMatchResult(BaseModel):
    id: int
    name: str
    photo_url: str
    similarity: float
