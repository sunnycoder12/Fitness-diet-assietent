from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.progress import Progress
from app.schemas.profile import FitnessProfileCreate, FitnessProfileUpdate, FitnessProfileOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("", response_model=FitnessProfileOut)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fitness profile not found. Please complete onboarding."
        )
    return FitnessProfileOut.model_validate(profile)

@router.post("", response_model=FitnessProfileOut, status_code=status.HTTP_201_CREATED)
@router.put("", response_model=FitnessProfileOut)
def save_or_update_profile(
    profile_in: FitnessProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    today_str = datetime.utcnow().strftime("%Y-%m-%d")

    if not profile:
        profile = FitnessProfile(
            user_id=current_user.id,
            age=profile_in.age,
            gender=profile_in.gender,
            height=profile_in.height,
            weight=profile_in.weight,
            activity_level=profile_in.activity_level,
            fitness_goal=profile_in.fitness_goal,
            diet_preference=profile_in.diet_preference,
            workout_preference=profile_in.workout_preference,
            fitness_level=profile_in.fitness_level,
            available_time=profile_in.available_time
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

        # Log starting weight entry in progress if none exists
        prog_exists = db.query(Progress).filter(Progress.user_id == current_user.id).first()
        if not prog_exists:
            initial_prog = Progress(
                user_id=current_user.id,
                date=today_str,
                weight=profile_in.weight,
                water=4,
                steps=5000,
                sleep=7.0,
                workout_completed=False,
                notes="Initial profile assessment created."
            )
            db.add(initial_prog)
            db.commit()
    else:
        profile.age = profile_in.age
        profile.gender = profile_in.gender
        profile.height = profile_in.height
        profile.weight = profile_in.weight
        profile.activity_level = profile_in.activity_level
        profile.fitness_goal = profile_in.fitness_goal
        profile.diet_preference = profile_in.diet_preference
        profile.workout_preference = profile_in.workout_preference
        profile.fitness_level = profile_in.fitness_level
        profile.available_time = profile_in.available_time
        db.commit()
        db.refresh(profile)

        # Also update today's progress weight if logged today
        today_prog = db.query(Progress).filter(
            Progress.user_id == current_user.id,
            Progress.date == today_str
        ).first()
        if today_prog:
            today_prog.weight = profile_in.weight
            db.commit()

    return FitnessProfileOut.model_validate(profile)
