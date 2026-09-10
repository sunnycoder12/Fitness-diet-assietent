from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.progress import Progress
from app.schemas.progress import ProgressCreate, ProgressOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/progress", tags=["progress"])

@router.get("", response_model=List[ProgressOut])
def get_progress_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    records = db.query(Progress).filter(
        Progress.user_id == current_user.id
    ).order_by(Progress.date.asc(), Progress.id.asc()).all()
    return [ProgressOut.model_validate(r) for r in records]

@router.post("", response_model=ProgressOut)
def record_progress(
    progress_in: ProgressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    target_date = progress_in.date or datetime.utcnow().strftime("%Y-%m-%d")

    # Check if entry exists for this date
    entry = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.date == target_date
    ).first()

    if not entry:
        entry = Progress(
            user_id=current_user.id,
            date=target_date,
            weight=progress_in.weight,
            water=progress_in.water or 0,
            steps=progress_in.steps or 0,
            sleep=progress_in.sleep or 0.0,
            workout_completed=progress_in.workout_completed or False,
            notes=progress_in.notes
        )
        db.add(entry)
    else:
        if progress_in.weight is not None:
            entry.weight = progress_in.weight
        if progress_in.water is not None:
            entry.water = progress_in.water
        if progress_in.steps is not None:
            entry.steps = progress_in.steps
        if progress_in.sleep is not None:
            entry.sleep = progress_in.sleep
        if progress_in.workout_completed is not None:
            entry.workout_completed = progress_in.workout_completed
        if progress_in.notes is not None:
            entry.notes = progress_in.notes

    db.commit()
    db.refresh(entry)

    # If weight updated, sync with current profile weight
    if progress_in.weight is not None:
        profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
        if profile:
            profile.weight = progress_in.weight
            db.commit()

    return ProgressOut.model_validate(entry)
