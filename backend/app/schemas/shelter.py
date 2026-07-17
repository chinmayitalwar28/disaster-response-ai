from pydantic import BaseModel


class ShelterOut(BaseModel):
    id: int
    name: str
    address: str
    lat: float
    lng: float
    capacity: int
    occupancy: int
    food_available: bool
    water_available: bool
    medical_available: bool
    contact: str

    class Config:
        from_attributes = True


class ShelterCreate(BaseModel):
    name: str
    address: str = ""
    lat: float
    lng: float
    capacity: int = 0
    occupancy: int = 0
    food_available: bool = True
    water_available: bool = True
    medical_available: bool = False
    contact: str = ""


class ShelterUpdate(BaseModel):
    occupancy: int | None = None
    food_available: bool | None = None
    water_available: bool | None = None
    medical_available: bool | None = None
