from datetime import datetime

from pydantic import BaseModel


class DonationCreate(BaseModel):
    donor_name: str = "Anonymous"
    type: str  # food | clothes | medicine | money
    description: str = ""
    quantity: str = ""
    amount: float = 0.0
    destination: str = ""


class DonationOut(BaseModel):
    id: int
    donor_name: str
    type: str
    description: str
    quantity: str
    amount: float
    status: str
    destination: str
    created_at: datetime

    class Config:
        from_attributes = True


class DonationStatusUpdate(BaseModel):
    status: str
