from typing import Dict, Any

class FitnessCalculations:
    @staticmethod
    def calculate_bmi(weight_kg: float, height_cm: float) -> Dict[str, Any]:
        """Calculate Body Mass Index and categorized description."""
        if height_cm <= 0 or weight_kg <= 0:
            return {"bmi": 0.0, "category": "Invalid", "description": "Invalid height or weight"}
        
        height_m = height_cm / 100.0
        bmi = round(weight_kg / (height_m * height_m), 1)
        
        if bmi < 18.5:
            category = "Underweight"
            desc = "Below standard range. Focus on nutrient-rich calorie surplus and strength building."
        elif 18.5 <= bmi < 25.0:
            category = "Normal range"
            desc = "Within healthy target range. Aim to maintain with balanced nutrition and activity."
        elif 25.0 <= bmi < 30.0:
            category = "Overweight"
            desc = "Slightly elevated. A gentle calorie deficit and regular cardio/strength routine recommended."
        else:
            category = "Obesity"
            desc = "Elevated weight range. Sustainable lifestyle, dietary adjustments and gradual exercise advised."
            
        return {
            "bmi": bmi,
            "category": category,
            "description": desc
        }

    @staticmethod
    def calculate_bmr(weight_kg: float, height_cm: float, age: int, gender: str) -> float:
        """Calculate Basal Metabolic Rate using Mifflin-St Jeor formula."""
        gender_lower = gender.lower()
        base = (10.0 * weight_kg) + (6.25 * height_cm) - (5.0 * age)
        if "male" in gender_lower and "female" not in gender_lower:
            bmr = base + 5
        elif "female" in gender_lower:
            bmr = base - 161
        else:
            bmr = base - 78
        return round(max(bmr, 800.0), 0)

    @staticmethod
    def calculate_tdee(bmr: float, activity_level: str) -> float:
        """Calculate Total Daily Energy Expenditure from BMR and activity multiplier."""
        multipliers = {
            "sedentary": 1.2,
            "lightly active": 1.375,
            "moderately active": 1.55,
            "very active": 1.725,
            "extremely active": 1.9,
        }
        mult = multipliers.get(activity_level.lower(), 1.2)
        return round(bmr * mult, 0)

    @staticmethod
    def calculate_target_calories(tdee: float, goal: str, gender: str) -> Dict[str, Any]:
        """Calculate daily calorie recommendation and macronutrients with health safety limits."""
        goal_lower = goal.lower()
        
        # Minimum safe calories
        min_safe = 1200 if "female" in gender.lower() else 1400

        if "lose" in goal_lower:
            target = max(tdee - 450, min_safe)
            goal_note = "Moderate 450 kcal deficit for safe, sustainable fat loss (approx 0.4-0.5 kg/week)."
            protein_ratio, carb_ratio, fat_ratio = 0.30, 0.40, 0.30
        elif "build muscle" in goal_lower or "muscle" in goal_lower:
            target = tdee + 300
            goal_note = "Lean surplus of 300 kcal paired with progressive resistance training."
            protein_ratio, carb_ratio, fat_ratio = 0.28, 0.47, 0.25
        else:
            target = tdee
            goal_note = "Caloric equilibrium to maintain weight and fuel daily wellness and energy."
            protein_ratio, carb_ratio, fat_ratio = 0.25, 0.50, 0.25

        target = round(target, 0)
        
        # Macros: 1g protein = 4kcal, 1g carb = 4kcal, 1g fat = 9kcal
        protein_g = round((target * protein_ratio) / 4.0, 0)
        carbs_g = round((target * carb_ratio) / 4.0, 0)
        fats_g = round((target * fat_ratio) / 9.0, 0)

        return {
            "tdee": tdee,
            "target_calories": target,
            "protein_g": protein_g,
            "carbs_g": carbs_g,
            "fats_g": fats_g,
            "goal_note": goal_note
        }
