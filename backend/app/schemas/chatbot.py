from pydantic import BaseModel


class ChatRequest(BaseModel):
    session_id: str
    message: str
    language: str = "en"


class ChatResponse(BaseModel):
    reply: str
    language: str
