from app.services.calculations import FitnessCalculations

def test_calculate_bmi():
    # Weight 70kg, Height 175cm -> BMI approx 22.9 (Normal)
    res = FitnessCalculations.calculate_bmi(70.0, 175.0)
    assert res["bmi"] == 22.9
    assert res["category"] == "Normal range"

    # Weight 95kg, Height 170cm -> BMI approx 32.9 (Obesity)
    res_obese = FitnessCalculations.calculate_bmi(95.0, 170.0)
    assert res_obese["bmi"] == 32.9
    assert res_obese["category"] == "Obesity"

def test_calculate_bmr():
    # Mifflin-St Jeor:
    # Male, 70kg, 175cm, 25yo
    # BMR = 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
    bmr_m = FitnessCalculations.calculate_bmr(70.0, 175.0, 25, "Male")
    assert abs(bmr_m - 1674) <= 1

    # Female, 60kg, 165cm, 28yo
    # BMR = 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
    bmr_f = FitnessCalculations.calculate_bmr(60.0, 165.0, 28, "Female")
    assert abs(bmr_f - 1330) <= 1

def test_calculate_tdee_and_targets():
    bmr = 1600.0
    tdee = FitnessCalculations.calculate_tdee(bmr, "Moderately Active")
    assert tdee == round(1600.0 * 1.55, 0)

    # Goal: Lose Weight (should create ~450-500 deficit)
    targets = FitnessCalculations.calculate_target_calories(tdee, "Lose Weight", "Male")
    assert targets["target_calories"] < tdee
    assert targets["protein_g"] > 0
    assert targets["carbs_g"] > 0
    assert targets["fats_g"] > 0
