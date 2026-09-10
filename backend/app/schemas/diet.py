from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class DietMealBase(BaseModel):
    meal_type: str
    food_name: str
    description: Optional[str] = None
    calories: float
    protein: float
    carbs: float
    fat: float
    alternatives: Optional[str] = None

class DietMealOut(DietMealBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    diet_plan_id: int

class DietPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    date: str
    goal: str
    total_calories: float
    protein_target: float
    carbs_target: float
    fats_target: float
    notes: Optional[str] = None
    meals: List[DietMealOut] = []

class DietGenerateRequest(BaseModel):
    calorie_target: Optional[float] = None
    diet_preference: Optional[str] = None
    goal: Optional[str] = None
