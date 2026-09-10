import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.diet import DietPlan
from app.models.workout import WorkoutPlan
from app.models.progress import Progress
from app.models.report import Report
from app.schemas.report import ReportOut, ReportGenerateRequest
from app.services.calculations import FitnessCalculations
from app.services.pdf_generator import PDFReportService
from app.services.ai_provider import AIProviderService
from app.api.deps import get_current_user

router = APIRouter(prefix="/reports", tags=["reports"])

@router.post("/generate", response_model=ReportOut)
def generate_report(
    req: ReportGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(FitnessProfile).filter(FitnessProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete your fitness assessment profile before generating a report."
        )

    # 1. Gather profile and calculations
    profile_dict = {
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

    metrics_dict = {
        "bmi": bmi_info["bmi"],
        "bmi_category": bmi_info["category"],
        "bmr": bmr,
        "daily_calories": tdee,
        "target_calories": targets["target_calories"]
    }

    # 2. Gather diet & workout data
    diet = db.query(DietPlan).filter(DietPlan.user_id == current_user.id).order_by(DietPlan.id.desc()).first()
    diet_dict = None
    if diet:
        diet_dict = {
            "meals": [
                {
                    "meal_type": m.meal_type,
                    "food_name": m.food_name,
                    "description": m.description,
                    "calories": m.calories,
                    "protein": m.protein,
                    "carbs": m.carbs,
                    "fat": m.fat
                }
                for m in diet.meals
            ]
        }

    workout = db.query(WorkoutPlan).filter(WorkoutPlan.user_id == current_user.id).order_by(WorkoutPlan.id.desc()).first()
    workout_dict = None
    if workout:
        workout_dict = {
            "exercises": [
                {
                    "name": ex.name,
                    "muscle_group": ex.muscle_group,
                    "sets": ex.sets,
                    "reps": ex.reps,
                    "rest": ex.rest
                }
                for ex in workout.exercises
            ]
        }

    # 3. Generate AI-powered recommendations
    ai_recommendations = AIProviderService.generate_report_recommendations(profile_dict, metrics_dict)

    # 4. Generate PDF with AI recommendations
    pdf_filename = PDFReportService.generate_fitness_report(
        user_name=current_user.name,
        user_id=current_user.id,
        profile_data=profile_dict,
        metrics_data=metrics_dict,
        diet_data=diet_dict,
        workout_data=workout_dict,
        ai_recommendations=ai_recommendations
    )

    report_record = Report(
        user_id=current_user.id,
        title=f"Fitness & Wellness Report ({profile.fitness_goal})",
        file_path=pdf_filename
    )
    db.add(report_record)
    db.commit()
    db.refresh(report_record)

    return ReportOut.model_validate(report_record)

@router.get("", response_model=List[ReportOut])
def list_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reports = db.query(Report).filter(
        Report.user_id == current_user.id
    ).order_by(Report.created_at.desc()).all()
    return [ReportOut.model_validate(r) for r in reports]

@router.get("/{report_id}/download")
def download_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(
        Report.id == report_id,
        Report.user_id == current_user.id
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found or unauthorized.")

    file_path = settings.REPORTS_DIR / report.file_path
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="PDF report file not found on server.")

    return FileResponse(
        path=str(file_path),
        filename=report.file_path,
        media_type="application/pdf"
    )
