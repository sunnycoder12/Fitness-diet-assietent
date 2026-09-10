from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.diet import DietPlan, DietMeal
from app.models.workout import WorkoutPlan, Exercise
from app.schemas.diet import DietPlanOut, DietGenerateRequest
from app.schemas.workout import WorkoutPlanOut, WorkoutGenerateRequest
from app.services.calculations import FitnessCalculations
from app.services.diet_engine import DietRecommendationService
from app.services.workout_engine import WorkoutRecommendationService
from app.services.ai_provider import AIProviderService
from app.api.deps import get_current_user

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

@router.get("/diet", response_model=DietPlanOut)
def get_current_diet_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = db.query(DietPlan).filter(DietPlan.user_id == current_user.id).order_by(DietPlan.id.desc()).first()
    if not plan:
        # Generate automatically if profile exists
        return generate_diet_plan(DietGenerateRequest(), current_user, db)
    return DietPlanOut.model_validate(plan)

@router.post("/diet", response_model=DietPlanOut)
def generate_diet_plan(
    request: DietGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete your fitness assessment profile first."
        )

    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    bmr = FitnessCalculations.calculate_bmr(profile.weight, profile.height, profile.age, profile.gender)
    tdee = FitnessCalculations.calculate_tdee(bmr, profile.activity_level)
    targets = FitnessCalculations.calculate_target_calories(tdee, request.goal or profile.fitness_goal, profile.gender)

    cal_target = request.calorie_target or targets["target_calories"]
    diet_pref = request.diet_preference or profile.diet_preference
    goal = request.goal or profile.fitness_goal

    # Try AI-powered diet generation first, fall back to static catalog
    plan_dict = AIProviderService.generate_ai_diet_plan(
        cal_target, diet_pref, goal,
        targets["protein_g"], targets["carbs_g"], targets["fats_g"]
    )
    if plan_dict is None:
        plan_dict = DietRecommendationService.generate_daily_plan(
            cal_target, diet_pref, goal,
            targets["protein_g"], targets["carbs_g"], targets["fats_g"]
        )

    new_plan = DietPlan(
        user_id=current_user.id,
        date=today_str,
        goal=goal,
        total_calories=plan_dict["total_calories"],
        protein_target=plan_dict["protein_target"],
        carbs_target=plan_dict["carbs_target"],
        fats_target=plan_dict["fats_target"],
        notes=plan_dict["notes"]
    )
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    for m in plan_dict["meals"]:
        meal_obj = DietMeal(
            diet_plan_id=new_plan.id,
            meal_type=m["meal_type"],
            food_name=m["food_name"],
            description=m["description"],
            calories=m["calories"],
            protein=m["protein"],
            carbs=m["carbs"],
            fat=m["fat"],
            alternatives=m["alternatives"]
        )
        db.add(meal_obj)
    db.commit()
    db.refresh(new_plan)

    return DietPlanOut.model_validate(new_plan)

@router.get("/workout", response_model=WorkoutPlanOut)
def get_current_workout_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = db.query(WorkoutPlan).filter(WorkoutPlan.user_id == current_user.id).order_by(WorkoutPlan.id.desc()).first()
    if not plan:
        return generate_workout_plan(WorkoutGenerateRequest(), current_user, db)
    return WorkoutPlanOut.model_validate(plan)

@router.post("/workout", response_model=WorkoutPlanOut)
def generate_workout_plan(
    request: WorkoutGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete your fitness assessment profile first."
        )

    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    goal = request.goal or profile.fitness_goal
    level = request.fitness_level or profile.fitness_level
    location = request.workout_preference or profile.workout_preference
    duration = request.duration or profile.available_time

    # Try AI-powered workout generation first, fall back to static catalog
    workout_dict = AIProviderService.generate_ai_workout_plan(
        goal, level, location, duration
    )
    if workout_dict is None:
        workout_dict = WorkoutRecommendationService.generate_daily_workout(
            goal, level, location, duration
        )

    new_workout = WorkoutPlan(
        user_id=current_user.id,
        date=today_str,
        goal=goal,
        duration=duration,
        difficulty=level,
        title=workout_dict["title"],
        notes=workout_dict["notes"]
    )
    db.add(new_workout)
    db.commit()
    db.refresh(new_workout)

    for ex in workout_dict["exercises"]:
        ex_obj = Exercise(
            workout_plan_id=new_workout.id,
            name=ex["name"],
            muscle_group=ex["muscle_group"],
            sets=ex["sets"],
            reps=ex["reps"],
            duration=ex.get("duration"),
            rest=ex["rest"],
            difficulty=ex["difficulty"],
            instructions=ex["instructions"]
        )
        db.add(ex_obj)
    db.commit()
    db.refresh(new_workout)

    return WorkoutPlanOut.model_validate(new_workout)

@router.get("/weekly-workout")
def get_weekly_schedule(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    goal = profile.fitness_goal if profile else "Improve General Wellness"
    pref = profile.workout_preference if profile else "Home"
    dur = profile.available_time if profile else "30 minutes"
    return WorkoutRecommendationService.generate_weekly_schedule(goal, pref, dur)
