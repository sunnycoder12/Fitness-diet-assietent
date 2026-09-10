from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class ExerciseBase(BaseModel):
    name: str
    muscle_group: str
    sets: int
    reps: str
    duration: Optional[str] = None
    rest: str
    difficulty: Optional[str] = "Beginner"
    instructions: Optional[str] = None

class ExerciseOut(ExerciseBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    workout_plan_id: int

class WorkoutPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    date: str
    goal: str
    duration: str
    difficulty: str
    title: str
    notes: Optional[str] = None
    exercises: List[ExerciseOut] = []

class WorkoutGenerateRequest(BaseModel):
    duration: Optional[str] = None
    workout_preference: Optional[str] = None
    fitness_level: Optional[str] = None
    goal: Optional[str] = None
