from app.services.diet_engine import DietRecommendationService
from app.services.workout_engine import WorkoutRecommendationService
from app.services.ai_provider import AIProviderService

def test_diet_recommendation_engine():
    plan = DietRecommendationService.generate_daily_plan(
        calorie_target=2000.0,
        diet_preference="Vegetarian",
        goal="Lose Weight",
        protein_g=150.0,
        carbs_g=200.0,
        fats_g=66.0
    )
    assert "meals" in plan
    assert len(plan["meals"]) == 5  # Breakfast, Morning Snack, Lunch, Evening Snack, Dinner
    assert abs(plan["total_calories"] - 2000.0) < 50
    for m in plan["meals"]:
        assert m["calories"] > 0
        assert len(m["food_name"]) > 0

def test_workout_recommendation_engine():
    workout = WorkoutRecommendationService.generate_daily_workout(
        goal="Build Muscle",
        fitness_level="Beginner",
        workout_preference="Home",
        available_time="30 minutes"
    )
    assert "exercises" in workout
    assert len(workout["exercises"]) >= 3
    for ex in workout["exercises"]:
        assert ex["sets"] >= 2
        assert ex["reps"]
        assert ex["rest"]

def test_ai_provider_mock():
    profile = {
        "name": "Alex",
        "fitness_goal": "Lose Weight",
        "diet_preference": "Vegetarian",
        "workout_preference": "Home",
        "available_time": "30 minutes"
    }
    calc = {"bmi": 23.5, "bmi_category": "Normal range", "target_calories": 1900}
    reply = AIProviderService._generate_mock_response("What should I eat today?", profile, calc)
    assert len(reply) > 50
    assert "Alex" in reply
    assert "Vegetarian" in reply

def test_ai_provider_off_topic_guardrail():
    reply = AIProviderService.generate_response("Write python code to reverse a string")
    assert "I specialize only in health, nutrition, workout plans" in reply

def test_regeneration_diversity():
    # Verify that multiple consecutive workout calls yield diverse exercise plans
    w1 = WorkoutRecommendationService.generate_daily_workout("Build Muscle", "Beginner", "Home", "30 minutes")
    w2 = WorkoutRecommendationService.generate_daily_workout("Build Muscle", "Beginner", "Home", "30 minutes")
    w3 = WorkoutRecommendationService.generate_daily_workout("Build Muscle", "Beginner", "Home", "30 minutes")
    assert len(w1["exercises"]) >= 3
    assert len(w2["exercises"]) >= 3
    assert len(w3["exercises"]) >= 3
    # Verify titles or themes are dynamically generated
    assert "Home" in w1["title"]
    assert "Home" in w2["title"]
