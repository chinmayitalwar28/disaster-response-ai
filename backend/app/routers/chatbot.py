from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import ChatMessage
from app.schemas.chatbot import ChatRequest, ChatResponse
from app.services.ai_service import chatbot_reply

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])


@router.post("/message", response_model=ChatResponse)
def send_message(payload: ChatRequest, db: Session = Depends(get_db)):
    history = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == payload.session_id)
        .order_by(ChatMessage.created_at.asc())
        .limit(20)
        .all()
    )
    history_payload = [{"role": m.role, "content": m.content} for m in history]

    db.add(ChatMessage(session_id=payload.session_id, role="user", content=payload.message, language=payload.language))

    reply = chatbot_reply(payload.message, payload.language, history_payload)

    db.add(ChatMessage(session_id=payload.session_id, role="assistant", content=reply, language=payload.language))
    db.commit()

    return ChatResponse(reply=reply, language=payload.language)


@router.get("/history/{session_id}")
def get_history(session_id: str, db: Session = Depends(get_db)):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return [{"role": m.role, "content": m.content, "language": m.language} for m in messages]
