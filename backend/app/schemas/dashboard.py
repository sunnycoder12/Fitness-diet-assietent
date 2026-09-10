from typing import Optional, List
from pydantic import BaseModel
from app.schemas.profile import FitnessProfileOut
from app.schemas.diet import DietPlanOut
from app.schemas.workout import WorkoutPlanOut
from app.schemas.progress import ProgressOut

class DashboardMetrics(BaseModel):
    bmi: float
    bmi_category: str
    bmr: float
    daily_calories: float
    target_calories: float
    current_weight: float
    starting_weight: float
    weight_change: float
    weekly_goal: str

class DashboardHabits(BaseModel):
    water: int  # glasses completed today
    water_target: int = 8
    steps: int
    steps_target: int = 10000
    sleep: float
    sleep_target: float = 8.0
    workout_completed: bool

class DashboardSummary(BaseModel):
    user_name: str
    has_profile: bool
    profile: Optional[FitnessProfileOut] = None
    metrics: Optional[DashboardMetrics] = None
    today_diet: Optional[DietPlanOut] = None
    today_workout: Optional[WorkoutPlanOut] = None
    habits: Optional[DashboardHabits] = None
    recent_progress: List[ProgressOut] = []
