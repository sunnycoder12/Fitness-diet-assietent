from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class ProgressCreate(BaseModel):
    date: Optional[str] = None  # defaults to today
    weight: Optional[float] = Field(None, ge=20, le=350)
    water: Optional[int] = Field(0, ge=0, le=30)
    steps: Optional[int] = Field(0, ge=0, le=100000)
    sleep: Optional[float] = Field(0.0, ge=0.0, le=24.0)
    workout_completed: Optional[bool] = False
    notes: Optional[str] = None

class ProgressOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    date: str
    weight: Optional[float] = None
    water: int = 0
    steps: int = 0
    sleep: float = 0.0
    workout_completed: bool = False
    notes: Optional[str] = None
    created_at: datetime
