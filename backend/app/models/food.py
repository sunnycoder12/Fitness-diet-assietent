from sqlalchemy import Column, Integer, String, Float
from app.database import Base

class Food(Base):
    __tablename__ = "foods"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    category = Column(String, nullable=False)  # Grains, Dairy, Legumes, Meat, Vegetables, Fruits, Nuts
    diet_type = Column(String, nullable=False)  # Vegetarian, Vegan, Non-Vegetarian, Eggetarian
    serving_size = Column(String, nullable=False)  # e.g., "100g", "1 cup (200g)", "1 bowl"
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)  # grams
    carbs = Column(Float, nullable=False)  # grams
    fat = Column(Float, nullable=False)  # grams
