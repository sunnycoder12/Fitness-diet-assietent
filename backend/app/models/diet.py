from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base

class DietPlan(Base):
    __tablename__ = "diet_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False)  # YYYY-MM-DD
    goal = Column(String, nullable=False)
    total_calories = Column(Float, nullable=False)
    protein_target = Column(Float, default=0.0)
    carbs_target = Column(Float, default=0.0)
    fats_target = Column(Float, default=0.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="diet_plans")
    meals = relationship("DietMeal", back_populates="diet_plan", cascade="all, delete-orphan")

class DietMeal(Base):
    __tablename__ = "diet_meals"

    id = Column(Integer, primary_key=True, index=True)
    diet_plan_id = Column(Integer, ForeignKey("diet_plans.id"), nullable=False)
    meal_type = Column(String, nullable=False)  # Breakfast, Morning Snack, Lunch, Evening Snack, Dinner
    food_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    alternatives = Column(Text, nullable=True)  # JSON or comma-separated list of alternatives

    diet_plan = relationship("DietPlan", back_populates="meals")
