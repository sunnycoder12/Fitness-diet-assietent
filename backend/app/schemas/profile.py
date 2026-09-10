from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class FitnessProfileBase(BaseModel):
    age: int = Field(..., ge=10, le=120)
    gender: str  # Male, Female, Other
    height: float = Field(..., ge=50, le=280)  # cm
    weight: float = Field(..., ge=20, le=350)  # kg
    activity_level: str  # Sedentary, Lightly Active, Moderately Active, Very Active, Extremely Active
    fitness_goal: str  # Lose Weight, Maintain Weight, Build Muscle, Improve Fitness, Improve General Wellness
    diet_preference: str  # Vegetarian, Vegan, Non-Vegetarian, Eggetarian, Other
    workout_preference: str  # Home, Gym, Outdoor, Mixed
    fitness_level: str  # Beginner, Intermediate, Advanced
    available_time: str  # 15 minutes, 30 minutes, 45 minutes, 60 minutes, 90+ minutes

class FitnessProfileCreate(FitnessProfileBase):
    pass

class FitnessProfileUpdate(BaseModel):
    age: Optional[int] = Field(None, ge=10, le=120)
    gender: Optional[str] = None
    height: Optional[float] = Field(None, ge=50, le=280)
    weight: Optional[float] = Field(None, ge=20, le=350)
    activity_level: Optional[str] = None
    fitness_goal: Optional[str] = None
    diet_preference: Optional[str] = None
    workout_preference: Optional[str] = None
    fitness_level: Optional[str] = None
    available_time: Optional[str] = None

class FitnessProfileOut(FitnessProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
