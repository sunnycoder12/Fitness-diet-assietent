from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class FitnessProfile(Base):
    __tablename__ = "fitness_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)  # Male, Female, Other
    height = Column(Float, nullable=False)  # in cm
    weight = Column(Float, nullable=False)  # in kg
    activity_level = Column(String, nullable=False)  # Sedentary, Lightly Active, Moderately Active, Very Active, Extremely Active
    fitness_goal = Column(String, nullable=False)  # Lose Weight, Maintain Weight, Build Muscle, Improve Fitness, Improve General Wellness
    diet_preference = Column(String, nullable=False)  # Vegetarian, Vegan, Non-Vegetarian, Eggetarian, Other
    workout_preference = Column(String, nullable=False)  # Home, Gym, Outdoor, Mixed
    fitness_level = Column(String, nullable=False)  # Beginner, Intermediate, Advanced
    available_time = Column(String, nullable=False)  # 15 minutes, 30 minutes, 45 minutes, 60 minutes, 90+ minutes
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="profile")
