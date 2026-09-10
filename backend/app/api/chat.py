from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.chat import ChatSession, ChatMessage
from app.schemas.chat import ChatInput, ChatResponse, ChatSessionOut, ChatMessageOut
from app.services.calculations import FitnessCalculations
from app.services.ai_provider import AIProviderService
from app.api.deps import get_current_user

router = APIRouter(prefix="/chat", tags=["chat"])

@router.post("", response_model=ChatResponse)
def send_chat_message(
    chat_in: ChatInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not chat_in.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    # 1. Obtain or create session
    session_id = chat_in.session_id
    session = None
    if session_id:
        session = db.query(ChatSession).filter(
            ChatSession.id == session_id,
            ChatSession.user_id == current_user.id
        ).first()

    if not session:
        title_snippet = chat_in.message.strip()[:35] + ("..." if len(chat_in.message) > 35 else "")
        session = ChatSession(
            user_id=current_user.id,
            title=title_snippet
        )
        db.add(session)
        db.commit()
        db.refresh(session)

    # 2. Save user message
    user_msg = ChatMessage(
        session_id=session.id,
        role="user",
        content=chat_in.message.strip()
    )
    db.add(user_msg)
    db.commit()

    # 3. Gather profile context & calculations
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    profile_data = None
    calc_data = None

    if profile:
        profile_data = {
            "name": current_user.name,
            "age": profile.age,
            "gender": profile.gender,
            "height": profile.height,
            "weight": profile.weight,
            "activity_level": profile.activity_level,
            "fitness_goal": profile.fitness_goal,
            "diet_preference": profile.diet_preference,
            "workout_preference": profile.workout_preference,
            "fitness_level": profile.fitness_level,
            "available_time": profile.available_time
        }
        bmi_info = FitnessCalculations.calculate_bmi(profile.weight, profile.height)
        bmr = FitnessCalculations.calculate_bmr(profile.weight, profile.height, profile.age, profile.gender)
        tdee = FitnessCalculations.calculate_tdee(bmr, profile.activity_level)
        targets = FitnessCalculations.calculate_target_calories(tdee, profile.fitness_goal, profile.gender)
        calc_data = {
            "bmi": bmi_info["bmi"],
            "bmi_category": bmi_info["category"],
            "tdee": tdee,
            "target_calories": targets["target_calories"]
        }

    # 4. Fetch recent history
    past_messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session.id
    ).order_by(ChatMessage.created_at.asc()).all()

    history = [{"role": m.role, "content": m.content} for m in past_messages]

    # 5. Generate AI response
    ai_reply = AIProviderService.generate_response(
        user_message=chat_in.message.strip(),
        profile_data=profile_data,
        calculations=calc_data,
        history=history
    )

    # 6. Save assistant message
    asst_msg = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=ai_reply
    )
    db.add(asst_msg)
    session.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(asst_msg)

    return ChatResponse(
        session_id=session.id,
        response=ai_reply,
        message_id=asst_msg.id
    )

@router.get("/sessions", response_model=List[ChatSessionOut])
def get_chat_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).all()
    return [ChatSessionOut.model_validate(s) for s in sessions]

@router.get("/sessions/{session_id}", response_model=ChatSessionOut)
def get_session_details(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found.")
    return ChatSessionOut.model_validate(session)

@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    if session:
        db.delete(session)
        db.commit()
    return None
