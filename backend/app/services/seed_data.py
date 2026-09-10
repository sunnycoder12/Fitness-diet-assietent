from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.profile import FitnessProfile
from app.models.food import Food
from app.models.progress import Progress
from app.models.chat import ChatSession, ChatMessage
from app.models.diet import DietPlan, DietMeal
from app.models.workout import WorkoutPlan, Exercise
from app.core.security import get_password_hash
from app.services.diet_engine import DietRecommendationService
from app.services.workout_engine import WorkoutRecommendationService
from app.services.calculations import FitnessCalculations

FOOD_ITEMS = [
    {"name": "Rolled Oats", "category": "Grains", "diet_type": "Vegan", "serving_size": "50g raw", "calories": 190, "protein": 6.5, "carbs": 34, "fat": 3.2},
    {"name": "Skimmed Milk", "category": "Dairy", "diet_type": "Vegetarian", "serving_size": "200ml", "calories": 70, "protein": 6.8, "carbs": 10, "fat": 0.4},
    {"name": "Plain Low-Fat Curd", "category": "Dairy", "diet_type": "Vegetarian", "serving_size": "150g", "calories": 85, "protein": 5.5, "carbs": 7.0, "fat": 3.0},
    {"name": "Fresh Paneer", "category": "Dairy", "diet_type": "Vegetarian", "serving_size": "100g", "calories": 265, "protein": 18.3, "carbs": 2.5, "fat": 20.8},
    {"name": "Firm Tofu", "category": "Legumes", "diet_type": "Vegan", "serving_size": "100g", "calories": 144, "protein": 15.7, "carbs": 2.8, "fat": 8.0},
    {"name": "Brown Rice (Cooked)", "category": "Grains", "diet_type": "Vegan", "serving_size": "150g", "calories": 165, "protein": 3.5, "carbs": 35, "fat": 1.2},
    {"name": "Whole Wheat Roti", "category": "Grains", "diet_type": "Vegan", "serving_size": "1 piece (35g)", "calories": 85, "protein": 3.0, "carbs": 17, "fat": 0.5},
    {"name": "Yellow Moong Dal (Cooked)", "category": "Legumes", "diet_type": "Vegan", "serving_size": "1 cup (200g)", "calories": 150, "protein": 9.5, "carbs": 24, "fat": 1.5},
    {"name": "Boiled Chickpeas (Chana)", "category": "Legumes", "diet_type": "Vegan", "serving_size": "150g", "calories": 210, "protein": 11.0, "carbs": 35, "fat": 3.5},
    {"name": "Boiled Kidney Beans (Rajma)", "category": "Legumes", "diet_type": "Vegan", "serving_size": "150g", "calories": 195, "protein": 12.0, "carbs": 34, "fat": 1.0},
    {"name": "Whole Boiled Egg", "category": "Meat", "diet_type": "Eggetarian", "serving_size": "1 large (50g)", "calories": 74, "protein": 6.3, "carbs": 0.4, "fat": 5.0},
    {"name": "Boiled Egg White", "category": "Meat", "diet_type": "Eggetarian", "serving_size": "1 white (33g)", "calories": 17, "protein": 3.6, "carbs": 0.2, "fat": 0.1},
    {"name": "Skinless Chicken Breast", "category": "Meat", "diet_type": "Non-Vegetarian", "serving_size": "100g raw", "calories": 120, "protein": 26.0, "carbs": 0.0, "fat": 1.5},
    {"name": "Steamed White Fish Fillet", "category": "Meat", "diet_type": "Non-Vegetarian", "serving_size": "100g", "calories": 95, "protein": 20.0, "carbs": 0.0, "fat": 1.2},
    {"name": "Moong Sprouts (Steamed)", "category": "Legumes", "diet_type": "Vegan", "serving_size": "100g", "calories": 65, "protein": 6.2, "carbs": 11, "fat": 0.4},
    {"name": "Mixed Sautéed Vegetables", "category": "Vegetables", "diet_type": "Vegan", "serving_size": "150g", "calories": 60, "protein": 2.5, "carbs": 10, "fat": 1.0},
    {"name": "Apple with Skin", "category": "Fruits", "diet_type": "Vegan", "serving_size": "1 medium (180g)", "calories": 95, "protein": 0.5, "carbs": 25, "fat": 0.3},
    {"name": "Raw Almonds", "category": "Nuts", "diet_type": "Vegan", "serving_size": "10 nuts (12g)", "calories": 70, "protein": 2.6, "carbs": 2.5, "fat": 6.0},
    {"name": "Roasted Makhana (Fox Nuts)", "category": "Grains", "diet_type": "Vegan", "serving_size": "30g", "calories": 105, "protein": 3.0, "carbs": 20, "fat": 0.3},
    {"name": "Chia Seeds", "category": "Seeds", "diet_type": "Vegan", "serving_size": "1 tbsp (12g)", "calories": 58, "protein": 2.0, "carbs": 5.0, "fat": 3.7},
]

def seed_database(db: Session):
    """Seed foods and demo user if not already populated."""
    # Seed Foods
    if db.query(Food).count() == 0:
        for f in FOOD_ITEMS:
            food_obj = Food(
                name=f["name"],
                category=f["category"],
                diet_type=f["diet_type"],
                serving_size=f["serving_size"],
                calories=f["calories"],
                protein=f["protein"],
                carbs=f["carbs"],
                fat=f["fat"]
            )
            db.add(food_obj)
        db.commit()
        print("[Seed] Seeded 20 nutritious food items.")

    # Seed Demo User
    demo_email = "demo@fitgenie.ai"
    demo_user = db.query(User).filter(User.email == demo_email).first()
    if not demo_user:
        demo_user = User(
            name="Demo User",
            email=demo_email,
            password_hash=get_password_hash("password123")
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)

        # Profile
        demo_profile = FitnessProfile(
            user_id=demo_user.id,
            age=24,
            gender="Male",
            height=175.0,
            weight=76.0,
            activity_level="Moderately Active",
            fitness_goal="Lose Weight",
            diet_preference="Vegetarian",
            workout_preference="Home",
            fitness_level="Beginner",
            available_time="30 minutes"
        )
        db.add(demo_profile)
        db.commit()

        # Seed 7 days of historical progress
        today = datetime.utcnow().date()
        weights = [77.5, 77.2, 76.9, 76.8, 76.5, 76.2, 76.0]
        for i in range(7):
            day_date = (today - timedelta(days=6 - i)).strftime("%Y-%m-%d")
            prog = Progress(
                user_id=demo_user.id,
                date=day_date,
                weight=weights[i],
                water=7 + (i % 2),
                steps=7500 + (i * 400),
                sleep=7.2 + (0.2 if i % 2 == 0 else -0.1),
                workout_completed=True if i != 2 else False,
                notes="Felt energized and hit hydration goals!" if i % 2 == 0 else "Good home workout session completed."
            )
            db.add(prog)
        db.commit()

        # Seed sample chat
        session = ChatSession(user_id=demo_user.id, title="Initial Fitness Plan & Snacks")
        db.add(session)
        db.commit()
        db.refresh(session)

        m1 = ChatMessage(session_id=session.id, role="user", content="Hi FitGenie! What are good vegetarian high-protein evening snacks?")
        m2 = ChatMessage(session_id=session.id, role="assistant", content=(
            "Hello Demo User! For your Vegetarian diet and weight loss target, excellent high-protein evening snacks include:\n\n"
            "• Steamed Moong Sprouts Chaat with lime juice and tomatoes (~7g protein)\n"
            "• Roasted Makhana (Fox Nuts) with black pepper (~4g protein)\n"
            "• 100g Grilled Paneer Cubes with chaat masala (~18g protein)\n"
            "• Greek Yogurt with flaxseeds (~10g protein)\n\n"
            "Pair any of these with a warm cup of green tea for healthy metabolism!"
        ))
        db.add_all([m1, m2])
        db.commit()

        # Seed initial Diet & Workout plan
        bmr = FitnessCalculations.calculate_bmr(76.0, 175.0, 24, "Male")
        tdee = FitnessCalculations.calculate_tdee(bmr, "Moderately Active")
        targets = FitnessCalculations.calculate_target_calories(tdee, "Lose Weight", "Male")
        
        diet_plan_data = DietRecommendationService.generate_daily_plan(
            targets["target_calories"], "Vegetarian", "Lose Weight",
            targets["protein_g"], targets["carbs_g"], targets["fats_g"]
        )
        plan_obj = DietPlan(
            user_id=demo_user.id,
            date=today.strftime("%Y-%m-%d"),
            goal="Lose Weight",
            total_calories=diet_plan_data["total_calories"],
            protein_target=diet_plan_data["protein_target"],
            carbs_target=diet_plan_data["carbs_target"],
            fats_target=diet_plan_data["fats_target"],
            notes=diet_plan_data["notes"]
        )
        db.add(plan_obj)
        db.commit()
        db.refresh(plan_obj)

        for m in diet_plan_data["meals"]:
            meal_record = DietMeal(
                diet_plan_id=plan_obj.id,
                meal_type=m["meal_type"],
                food_name=m["food_name"],
                description=m["description"],
                calories=m["calories"],
                protein=m["protein"],
                carbs=m["carbs"],
                fat=m["fat"],
                alternatives=m["alternatives"]
            )
            db.add(meal_record)
        db.commit()

        workout_data = WorkoutRecommendationService.generate_daily_workout(
            "Lose Weight", "Beginner", "Home", "30 minutes"
        )
        w_obj = WorkoutPlan(
            user_id=demo_user.id,
            date=today.strftime("%Y-%m-%d"),
            goal="Lose Weight",
            duration="30 minutes",
            difficulty="Beginner",
            title=workout_data["title"],
            notes=workout_data["notes"]
        )
        db.add(w_obj)
        db.commit()
        db.refresh(w_obj)

        for ex in workout_data["exercises"]:
            ex_record = Exercise(
                workout_plan_id=w_obj.id,
                name=ex["name"],
                muscle_group=ex["muscle_group"],
                sets=ex["sets"],
                reps=ex["reps"],
                duration=ex["duration"],
                rest=ex["rest"],
                difficulty=ex["difficulty"],
                instructions=ex["instructions"]
            )
            db.add(ex_record)
        db.commit()

        print("[Seed] Seeded demo user account: demo@fitgenie.ai / password123")
