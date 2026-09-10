from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.diet import DietPlan
from app.models.workout import WorkoutPlan
from app.models.progress import Progress
from app.schemas.dashboard import DashboardSummary, DashboardMetrics, DashboardHabits
from app.schemas.profile import FitnessProfileOut
from app.schemas.diet import DietPlanOut
from app.schemas.workout import WorkoutPlanOut
from app.schemas.progress import ProgressOut
from app.services.calculations import FitnessCalculations
from app.api.deps import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("", response_model=DashboardSummary)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    today_str = datetime.utcnow().strftime("%Y-%m-%d")

    if not profile:
        return DashboardSummary(
            user_name=current_user.name,
            has_profile=False
        )

    # 1. Calculations
    bmi_data = FitnessCalculations.calculate_bmi(profile.weight, profile.height)
    bmr = FitnessCalculations.calculate_bmr(profile.weight, profile.height, profile.age, profile.gender)
    tdee = FitnessCalculations.calculate_tdee(bmr, profile.activity_level)
    targets = FitnessCalculations.calculate_target_calories(tdee, profile.fitness_goal, profile.gender)

    # 2. Progress history & weight change
    progress_records = db.query(Progress).filter(
        Progress.user_id == current_user.id
    ).order_by(Progress.date.asc()).all()

    first_weight = progress_records[0].weight if progress_records and progress_records[0].weight else profile.weight
    current_weight = profile.weight
    weight_change = round(current_weight - first_weight, 1)

    metrics = DashboardMetrics(
        bmi=bmi_data["bmi"],
        bmi_category=bmi_data["category"],
        bmr=bmr,
        daily_calories=tdee,
        target_calories=targets["target_calories"],
        current_weight=current_weight,
        starting_weight=first_weight,
        weight_change=weight_change,
        weekly_goal=profile.fitness_goal
    )

    # 3. Today's diet & workout
    today_diet = db.query(DietPlan).filter(DietPlan.user_id == current_user.id).order_by(DietPlan.id.desc()).first()
    today_workout = db.query(WorkoutPlan).filter(WorkoutPlan.user_id == current_user.id).order_by(WorkoutPlan.id.desc()).first()

    # 4. Today's habits
    today_prog = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.date == today_str
    ).first()

    habits = DashboardHabits(
        water=today_prog.water if today_prog else 0,
        water_target=8,
        steps=today_prog.steps if today_prog else 0,
        steps_target=10000,
        sleep=today_prog.sleep if today_prog else 0.0,
        sleep_target=8.0,
        workout_completed=today_prog.workout_completed if today_prog else False
    )

    recent_logs = [ProgressOut.model_validate(p) for p in progress_records[-10:]]

    return DashboardSummary(
        user_name=current_user.name,
        has_profile=True,
        profile=FitnessProfileOut.model_validate(profile),
        metrics=metrics,
        today_diet=DietPlanOut.model_validate(today_diet) if today_diet else None,
        today_workout=WorkoutPlanOut.model_validate(today_workout) if today_workout else None,
        habits=habits,
        recent_progress=recent_logs
    )
