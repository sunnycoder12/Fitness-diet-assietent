from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base

class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False)  # YYYY-MM-DD or Day name
    goal = Column(String, nullable=False)
    duration = Column(String, nullable=False)  # e.g., "30 minutes"
    difficulty = Column(String, nullable=False)  # Beginner, Intermediate, Advanced
    title = Column(String, default="Daily Workout")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="workout_plans")
    exercises = relationship("Exercise", back_populates="workout_plan", cascade="all, delete-orphan")

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    workout_plan_id = Column(Integer, ForeignKey("workout_plans.id"), nullable=False)
    name = Column(String, nullable=False)
    muscle_group = Column(String, nullable=False)  # Full Body, Upper Body, Lower Body, Core, Cardio, Mobility
    sets = Column(Integer, nullable=False, default=3)
    reps = Column(String, nullable=False)  # e.g., "12 reps" or "45 secs"
    duration = Column(String, nullable=True)  # e.g., "5 mins"
    rest = Column(String, nullable=False, default="60 seconds")
    difficulty = Column(String, default="Beginner")
    instructions = Column(Text, nullable=True)

    workout_plan = relationship("WorkoutPlan", back_populates="exercises")
