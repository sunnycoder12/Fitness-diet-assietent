import random
from typing import Dict, Any, List

class DietRecommendationService:
    MEAL_DISTRIBUTIONS = {
        "Breakfast": 0.25,
        "Morning Snack": 0.10,
        "Lunch": 0.35,
        "Evening Snack": 0.10,
        "Dinner": 0.20,
    }

    # Curated meal templates by diet preference with rich options for each slot
    MEAL_CATALOG = {
        "Vegetarian": {
            "Breakfast": [
                {
                    "food_name": "Oatmeal with Almonds, Banana & Skimmed Milk",
                    "description": "Warm rolled oats cooked in skimmed milk, topped with sliced banana, chia seeds, and crushed almonds.",
                    "protein_mult": 0.20, "carb_mult": 0.60, "fat_mult": 0.20,
                    "alternatives": "Poha with roasted peanuts and sprouts; Moong Dal Chilla with mint chutney; Whole-wheat vegetable upma"
                },
                {
                    "food_name": "Paneer Bhurji & Multigrain Toast",
                    "description": "Low-fat fresh paneer scrambled with onions, tomatoes, green chillies, and turmeric served with 2 multigrain slices.",
                    "protein_mult": 0.30, "carb_mult": 0.45, "fat_mult": 0.25,
                    "alternatives": "Tofu scramble with spinach; Besan chilla with grated paneer; Vegetable idlis with sambar"
                },
                {
                    "food_name": "Moong Dal Chilla with Mint Chutney & Curd",
                    "description": "Savory yellow lentil crepes infused with ginger, green chillies, and finely diced bell peppers with fresh probiotic curd.",
                    "protein_mult": 0.28, "carb_mult": 0.52, "fat_mult": 0.20,
                    "alternatives": "Besan vegetable chilla; Sprouted moong & peanut poha; Ragi vegetable dosa"
                },
                {
                    "food_name": "Whole-Wheat Paneer Paratha (Light Ghee) with Curd",
                    "description": "Pan-toasted whole-wheat flatbread stuffed with spiced low-fat cottage cheese, paired with low-fat plain curd.",
                    "protein_mult": 0.26, "carb_mult": 0.50, "fat_mult": 0.24,
                    "alternatives": "Methi thepla with curd; Sattu stuffed paratha with tomato chutney"
                }
            ],
            "Morning Snack": [
                {
                    "food_name": "Greek Yogurt with Fresh Berries & Flaxseeds",
                    "description": "Probiotic-rich plain curd or Greek yogurt topped with seasonal fruits and roasted flaxseeds.",
                    "protein_mult": 0.25, "carb_mult": 0.55, "fat_mult": 0.20,
                    "alternatives": "Apple slices with 1 tbsp natural peanut butter; Mixed roasted nuts and raisins; Coconut water + 10 almonds"
                },
                {
                    "food_name": "Crisp Apple Slices with Natural Peanut Butter",
                    "description": "Fresh sliced crisp apple paired with 1 tablespoon unsweetened natural peanut butter.",
                    "protein_mult": 0.18, "carb_mult": 0.52, "fat_mult": 0.30,
                    "alternatives": "Pear slices with almond butter; Guava wedges with rock salt and roasted pistachios"
                },
                {
                    "food_name": "Fresh Papaya & Soaked Almond Bowl",
                    "description": "Digestive enzyme-rich ripe papaya chunks paired with 8 overnight-soaked California almonds.",
                    "protein_mult": 0.15, "carb_mult": 0.65, "fat_mult": 0.20,
                    "alternatives": "Seasonal melon bowl with sunflower seeds; Pomegranate cup with roasted walnuts"
                },
                {
                    "food_name": "Tender Coconut Water & Handful of Walnuts",
                    "description": "Natural electrolyte-rich fresh coconut water paired with 4 whole heart-healthy walnut halves.",
                    "protein_mult": 0.14, "carb_mult": 0.56, "fat_mult": 0.30,
                    "alternatives": "Chia seed lemon water with pumpkin seeds; Low-fat buttermilk with roasted jeera"
                }
            ],
            "Lunch": [
                {
                    "food_name": "Dal Tadka, Brown Rice, Mixed Veg Sabzi & Curd",
                    "description": "Yellow arhar/toor dal tempered with cumin and garlic, served with steamed brown rice, cucumber salad, and seasonal green veggies.",
                    "protein_mult": 0.22, "carb_mult": 0.58, "fat_mult": 0.20,
                    "alternatives": "Rajma curry with whole-wheat rotis and kachumber; Chana masala with quinoa and curd; Palak paneer with 2 phulkas"
                },
                {
                    "food_name": "Paneer Tikka Bowl with Quinoa & Steamed Broccoli",
                    "description": "Grilled marinated cottage cheese cubes tossed with tri-color bell peppers, quinoa, and lemon dressing.",
                    "protein_mult": 0.28, "carb_mult": 0.48, "fat_mult": 0.24,
                    "alternatives": "Chickpea & cucumber salad with tahini; Soya chunks curry with brown basmati rice"
                },
                {
                    "food_name": "Rajma Masala with 2 Whole-Wheat Phulkas & Green Salad",
                    "description": "Slow-cooked red kidney beans in spiced tomato gravy with warm whole-wheat phulkas and freshly sliced onion-cucumber salad.",
                    "protein_mult": 0.24, "carb_mult": 0.56, "fat_mult": 0.20,
                    "alternatives": "Kala chana curry with brown rice; Dal makhani (low cream) with jowar roti"
                },
                {
                    "food_name": "Palak Paneer with Jeera Brown Basmati & Raita",
                    "description": "Fresh cottage cheese simmered in smooth iron-rich spinach puree, served with cumin-scented brown rice and mint raita.",
                    "protein_mult": 0.26, "carb_mult": 0.50, "fat_mult": 0.24,
                    "alternatives": "Methi paneer with multigrain roti; Soya chunk bhurji with toasted bread"
                }
            ],
            "Evening Snack": [
                {
                    "food_name": "Sprouted Moong Salad & Green Tea",
                    "description": "Fresh steamed green gram sprouts tossed with chopped onions, tomatoes, lemon juice, and chaat masala.",
                    "protein_mult": 0.30, "carb_mult": 0.60, "fat_mult": 0.10,
                    "alternatives": "Roasted makhana with black pepper; Boiled black chana chaat; Herbal green tea + 4 walnuts"
                },
                {
                    "food_name": "Roasted Makhana (Fox Nuts) with Rock Salt & Green Tea",
                    "description": "Slow-roasted crispy lotus seeds seasoned with crushed black pepper and pink rock salt, served with warm antioxidant green tea.",
                    "protein_mult": 0.18, "carb_mult": 0.62, "fat_mult": 0.20,
                    "alternatives": "Roasted chana with jaggery piece; Light bhel with sprouts and zero sev"
                },
                {
                    "food_name": "Boiled Kala Chana Chaat with Fresh Lime",
                    "description": "High-fiber black chickpeas tossed with diced cucumbers, tomatoes, green chillies, and freshly squeezed lime.",
                    "protein_mult": 0.26, "carb_mult": 0.60, "fat_mult": 0.14,
                    "alternatives": "Sprouted moth bean salad; Soy nuts with roasted pumpkin seeds"
                },
                {
                    "food_name": "Herbal Chamomile Tea & Roasted Pumpkin Seeds",
                    "description": "Calming caffeine-free chamomile infusion paired with 2 tablespoons of zinc-rich roasted pumpkin seeds.",
                    "protein_mult": 0.22, "carb_mult": 0.38, "fat_mult": 0.40,
                    "alternatives": "Jasmine green tea with 6 almonds; Warm turmeric milk (almond milk base)"
                }
            ],
            "Dinner": [
                {
                    "food_name": "Yellow Moong Khichdi with Curd & Sauteed Beans",
                    "description": "Light, easily digestible moong dal and rice porridge served with steamed french beans, carrots, and homemade curd.",
                    "protein_mult": 0.22, "carb_mult": 0.60, "fat_mult": 0.18,
                    "alternatives": "Tofu stir-fry with mixed vegetables; Vegetable dalia with curd; Mixed lentil soup with warm sourdough"
                },
                {
                    "food_name": "Tofu & Vegetable Stir-Fry with Multigrain Phulkas",
                    "description": "Firm tofu cubes wok-tossed with broccoli florets, snap peas, bell peppers, and garlic, paired with 2 multigrain phulkas.",
                    "protein_mult": 0.28, "carb_mult": 0.50, "fat_mult": 0.22,
                    "alternatives": "Paneer bhurji with 1 bajra roti; Mixed vegetable stew with brown rice"
                },
                {
                    "food_name": "High-Protein Masoor Dal Soup with Toasted Multigrain Bread",
                    "description": "Hearty red lentil and cumin soup enriched with shredded spinach and carrots, served with crusty multigrain toast.",
                    "protein_mult": 0.26, "carb_mult": 0.56, "fat_mult": 0.18,
                    "alternatives": "Clear vegetable broth with paneer cubes; Dalia khichdi with mint raita"
                },
                {
                    "food_name": "Grilled Paneer & Roasted Veggie Salad Bowl",
                    "description": "Herb-seasoned grilled cottage cheese cubes served over a bed of warm roasted zucchini, bell peppers, and lemon olive oil dressing.",
                    "protein_mult": 0.30, "carb_mult": 0.35, "fat_mult": 0.35,
                    "alternatives": "Paneer bhurji with steamed quinoa; Tofu & edamame warm bowl"
                }
            ]
        },
        "Vegan": {
            "Breakfast": [
                {
                    "food_name": "Chia Seed Pudding with Soy Milk & Berries",
                    "description": "Chia seeds soaked in fortified soy milk overnight, topped with walnuts and mixed berries.",
                    "protein_mult": 0.20, "carb_mult": 0.55, "fat_mult": 0.25,
                    "alternatives": "Tofu scramble with turmeric and whole grain toast; Peanut butter banana oatmeal"
                },
                {
                    "food_name": "Spiced Tofu Scramble on Multigrain Sourdough",
                    "description": "Crumbled firm tofu sautéed with turmeric, nutritional yeast, baby spinach, and tomatoes on artisanal sourdough.",
                    "protein_mult": 0.30, "carb_mult": 0.45, "fat_mult": 0.25,
                    "alternatives": "Chickpea flour vegetable omelette; Rolled oats with almond butter and chia"
                },
                {
                    "food_name": "Creamy Peanut Butter & Banana Rolled Oatmeal",
                    "description": "Warm whole rolled oats prepared with almond milk, stirred with 1 tbsp natural peanut butter and sliced banana.",
                    "protein_mult": 0.20, "carb_mult": 0.58, "fat_mult": 0.22,
                    "alternatives": "Quinoa breakfast porridge with seeds; Green smoothie bowl with plant protein"
                }
            ],
            "Morning Snack": [
                {
                    "food_name": "Spiced Edamame & Fresh Orange",
                    "description": "Steamed edamame pods dusted with sea salt and chili flakes alongside a juicy vitamin C rich orange.",
                    "protein_mult": 0.35, "carb_mult": 0.50, "fat_mult": 0.15,
                    "alternatives": "Roasted chickpeas with smoked paprika; Apple slices with almond butter"
                },
                {
                    "food_name": "Crisp Pear Wedges with Raw Almond Butter",
                    "description": "Crisp seasonal pear paired with 1 tbsp stone-ground almond butter.",
                    "protein_mult": 0.18, "carb_mult": 0.52, "fat_mult": 0.30,
                    "alternatives": "Handful of Brazil nuts and dried cranberries; Roasted edamame snack"
                },
                {
                    "food_name": "Roasted Smoky Paprika Chickpeas",
                    "description": "Oven-baked crunchy garbanzo beans tossed with extra virgin olive oil, smoked paprika, and sea salt.",
                    "protein_mult": 0.26, "carb_mult": 0.54, "fat_mult": 0.20,
                    "alternatives": "Sprouted moong salad; Pumpkin seeds with dried mulberries"
                }
            ],
            "Lunch": [
                {
                    "food_name": "Tofu & Chickpea Buddha Bowl with Tahini Lemon Dressing",
                    "description": "Firm baked tofu cubes, boiled chickpeas, steamed kale, roasted sweet potato slices, and brown rice.",
                    "protein_mult": 0.26, "carb_mult": 0.54, "fat_mult": 0.20,
                    "alternatives": "Lentil shepherd's pie; Rajma bowl with quinoa and avocado salad"
                },
                {
                    "food_name": "Mexican Black Bean & Quinoa Fiesta Bowl with Guacamole",
                    "description": "Seasoned black beans, fluffy quinoa, sweet corn, cherry tomatoes, and freshly crushed avocado lime guacamole.",
                    "protein_mult": 0.24, "carb_mult": 0.54, "fat_mult": 0.22,
                    "alternatives": "Lentil curry with brown basmati; Tempeh stir-fry with wild rice"
                },
                {
                    "food_name": "Hearty Yellow Dal Tadka with Brown Rice & Steamed Greens",
                    "description": "Protein-rich toor dal tempered with mustard seeds and curry leaves, served with steamed brown rice and sautéed spinach.",
                    "protein_mult": 0.24, "carb_mult": 0.58, "fat_mult": 0.18,
                    "alternatives": "Chana masala with jowar roti; Soya bean chunk curry with quinoa"
                }
            ],
            "Evening Snack": [
                {
                    "food_name": "Roasted Makhana & Pumpkin Seeds",
                    "description": "Crispy dry-roasted fox nuts tossed with roasted pumpkin seeds and rock salt.",
                    "protein_mult": 0.18, "carb_mult": 0.52, "fat_mult": 0.30,
                    "alternatives": "Hummus with carrot & cucumber sticks; Mixed berry smoothie with hemp seeds"
                },
                {
                    "food_name": "Creamy Garlic Hummus with Carrot & Cucumber Batons",
                    "description": "Fresh chickpea-tahini dip served with crunchy garden-fresh carrot and English cucumber batons.",
                    "protein_mult": 0.20, "carb_mult": 0.50, "fat_mult": 0.30,
                    "alternatives": "Guacamole with baked whole-wheat pita chips; Roasted soy nuts"
                }
            ],
            "Dinner": [
                {
                    "food_name": "Hearty Lentil & Spinach Soup with Warm Millet Roti",
                    "description": "Slow-simmered red lentils, baby spinach, garlic, and ginger accompanied by 1 sorghum (jowar) roti.",
                    "protein_mult": 0.25, "carb_mult": 0.60, "fat_mult": 0.15,
                    "alternatives": "Tempeh vegetable stir-fry with zucchini noodles; Moong bean soup with crusty grain bread"
                },
                {
                    "food_name": "Pan-Seared Tempeh with Roasted Asparagus & Sweet Potato",
                    "description": "Marinated organic tempeh fillets seared golden with roasted baby asparagus spears and sweet potato mash.",
                    "protein_mult": 0.30, "carb_mult": 0.46, "fat_mult": 0.24,
                    "alternatives": "Baked herb tofu with steamed greens; Chickpea and vegetable stew"
                }
            ]
        },
        "Non-Vegetarian": {
            "Breakfast": [
                {
                    "food_name": "3 Egg Omelette (1 whole, 2 whites) with Whole Grain Toast & Avocado",
                    "description": "Fluffy egg omelette with bell peppers, mushrooms, and spinach paired with whole grain toast.",
                    "protein_mult": 0.35, "carb_mult": 0.40, "fat_mult": 0.25,
                    "alternatives": "Boiled eggs with sautéed mushrooms and brown bread; Chicken breast sausage with oatmeal"
                },
                {
                    "food_name": "Scrambled Eggs with Smoked Chicken Breast Slices & Toast",
                    "description": "Lightly scrambled eggs paired with lean smoked chicken breast strips and 2 multigrain toast slices.",
                    "protein_mult": 0.38, "carb_mult": 0.38, "fat_mult": 0.24,
                    "alternatives": "Sunny-side up eggs with sautéed spinach and sourdough; Whey protein pancake with berries"
                },
                {
                    "food_name": "High-Protein Whey Oatmeal with Chia & Blueberries",
                    "description": "Warm rolled oats infused with premium whey protein isolate, crushed almonds, and fresh blueberries.",
                    "protein_mult": 0.34, "carb_mult": 0.48, "fat_mult": 0.18,
                    "alternatives": "Boiled egg chaat with brown bread; Egg white burrito with salsa"
                }
            ],
            "Morning Snack": [
                {
                    "food_name": "Greek Yogurt with Blueberries & Walnuts",
                    "description": "High-protein Greek yogurt topped with fresh blueberries and heart-healthy walnuts.",
                    "protein_mult": 0.30, "carb_mult": 0.45, "fat_mult": 0.25,
                    "alternatives": "2 hard-boiled eggs with black pepper; Whey protein shake with water or skim milk"
                },
                {
                    "food_name": "Two Hard-Boiled Eggs with Black Pepper & Orange Wedges",
                    "description": "Two perfectly boiled eggs sprinkled with crushed black pepper alongside fresh vitamin-C rich orange slices.",
                    "protein_mult": 0.36, "carb_mult": 0.38, "fat_mult": 0.26,
                    "alternatives": "Whey protein shake with almond milk; Low-fat cottage cheese cup with berries"
                }
            ],
            "Lunch": [
                {
                    "food_name": "Grilled Herb Chicken Breast with Brown Rice & Steamed Veggies",
                    "description": "Lemon-marinated grilled chicken breast (150g) served with steamed brown rice, zucchini, and baby carrots.",
                    "protein_mult": 0.38, "carb_mult": 0.44, "fat_mult": 0.18,
                    "alternatives": "Pan-seared salmon with sweet potato mash; Chicken keema with whole-wheat rotis & cucumber raita"
                },
                {
                    "food_name": "Pan-Seared Salmon Fillet with Sweet Potato Mash & Asparagus",
                    "description": "Crisp skin wild salmon rich in Omega-3 fatty acids, served with roasted sweet potato mash and asparagus spears.",
                    "protein_mult": 0.34, "carb_mult": 0.40, "fat_mult": 0.26,
                    "alternatives": "Grilled white fish with quinoa; Chicken tikka bowl with brown basmati"
                },
                {
                    "food_name": "Chicken Keema Curry with 2 Whole-Wheat Phulkas & Salad",
                    "description": "Lean minced chicken breast cooked in light tomato and onion reduction, served with fresh whole-wheat flatbreads.",
                    "protein_mult": 0.36, "carb_mult": 0.44, "fat_mult": 0.20,
                    "alternatives": "Egg curry with brown rice; Grilled chicken wrap with mint yogurt"
                }
            ],
            "Evening Snack": [
                {
                    "food_name": "Boiled Egg White Chaat & Green Tea",
                    "description": "3 boiled egg whites diced and tossed with tomatoes, onions, lemon juice, and fresh cilantro.",
                    "protein_mult": 0.45, "carb_mult": 0.45, "fat_mult": 0.10,
                    "alternatives": "Handful of roasted almonds & dark chocolate piece; Tuna salad lettuce cups"
                },
                {
                    "food_name": "Tuna Salad in Crisp Romaine Lettuce Cups",
                    "description": "Chunk light tuna packed in spring water tossed with light Greek yogurt dressing and celery in romaine boats.",
                    "protein_mult": 0.42, "carb_mult": 0.28, "fat_mult": 0.30,
                    "alternatives": "Roasted almonds with green tea; Boiled egg whites with chaat masala"
                }
            ],
            "Dinner": [
                {
                    "food_name": "Grilled White Fish with Quinoa & Asparagus",
                    "description": "Lightly seasoned grilled fish fillet with garlic-infused quinoa and charred asparagus spears.",
                    "protein_mult": 0.40, "carb_mult": 0.42, "fat_mult": 0.18,
                    "alternatives": "Chicken breast clear soup with vegetable stir-fry; Turkey mince stir-fry with bell peppers"
                },
                {
                    "food_name": "Lemon Pepper Chicken Breast with Sautéed Zucchini & Quinoa",
                    "description": "Juicy seared chicken breast with cracked black pepper and lemon zest, paired with garlic zucchini and fluffy quinoa.",
                    "protein_mult": 0.42, "carb_mult": 0.38, "fat_mult": 0.20,
                    "alternatives": "Steamed fish with broccoli mash; Turkey burger patty on salad greens"
                }
            ]
        },
        "Eggetarian": {
            "Breakfast": [
                {
                    "food_name": "Classic Egg Scramble on Multigrain Toast with Fruit",
                    "description": "Two eggs scrambled with tomatoes, coriander, and mild spices on 2 toasted multigrain slices.",
                    "protein_mult": 0.32, "carb_mult": 0.44, "fat_mult": 0.24,
                    "alternatives": "Egg bhurji with 1 phulka; Boiled egg sandwich with mint chutney"
                },
                {
                    "food_name": "Sunny-Side Up Eggs on Sourdough with Sautéed Mushrooms",
                    "description": "Two farm eggs cooked over easy with garlic mushrooms, cherry tomatoes, and warm toasted sourdough.",
                    "protein_mult": 0.30, "carb_mult": 0.44, "fat_mult": 0.26,
                    "alternatives": "Egg white omelette with spinach; French toast (low sugar) with berries"
                }
            ],
            "Morning Snack": [
                {
                    "food_name": "Fresh Seasonal Fruit Bowl & Almonds",
                    "description": "Mix of papaya, kiwi, and apple wedges with 8-10 soaked almonds.",
                    "protein_mult": 0.15, "carb_mult": 0.65, "fat_mult": 0.20,
                    "alternatives": "Low fat curd with honey and chia seeds; Tender coconut water + walnuts"
                },
                {
                    "food_name": "One Hard-Boiled Egg with Rock Salt & Orange Slices",
                    "description": "Single hard-boiled egg paired with a fresh orange for quick protein and electrolyte replenishment.",
                    "protein_mult": 0.30, "carb_mult": 0.50, "fat_mult": 0.20,
                    "alternatives": "Greek yogurt with crushed walnuts; Green tea with soaked almonds"
                }
            ],
            "Lunch": [
                {
                    "food_name": "Egg Curry (2 eggs) with Brown Rice & Mixed Green Salad",
                    "description": "Boiled eggs cooked in a light tomato-onion gravy, paired with brown rice and cucumber-carrot salad.",
                    "protein_mult": 0.28, "carb_mult": 0.52, "fat_mult": 0.20,
                    "alternatives": "Dal makhani (light) with 2 rotis and boiled egg whites; Paneer bhurji with quinoa"
                },
                {
                    "food_name": "Egg Bhurji (Scramble) with 2 Multigrain Phulkas & Curd",
                    "description": "Indian spiced egg scramble with finely chopped onions, tomatoes, and cilantro, served with 2 warm rotis.",
                    "protein_mult": 0.30, "carb_mult": 0.46, "fat_mult": 0.24,
                    "alternatives": "Egg fried brown rice with vegetables; Boiled egg salad bowl"
                }
            ],
            "Evening Snack": [
                {
                    "food_name": "Roasted Chana Chaat & Masala Chai (No Sugar)",
                    "description": "Crunchy roasted chickpeas with chopped cucumbers, lime juice, and spices.",
                    "protein_mult": 0.25, "carb_mult": 0.60, "fat_mult": 0.15,
                    "alternatives": "Sprout salad with lemon; 2 boiled egg whites with black pepper"
                },
                {
                    "food_name": "Two Boiled Egg Whites with Chaat Masala & Green Tea",
                    "description": "Firm boiled egg whites seasoned with zesty chaat masala, paired with fresh antioxidant green tea.",
                    "protein_mult": 0.45, "carb_mult": 0.40, "fat_mult": 0.15,
                    "alternatives": "Roasted makhana; Cucumber salad with roasted seeds"
                }
            ],
            "Dinner": [
                {
                    "food_name": "Paneer & Vegetable Stir Fry with 2 Multigrain Phulkas",
                    "description": "Low fat paneer cubes sautéed with broccoli, bell peppers, and snap peas, served with warm phulkas.",
                    "protein_mult": 0.28, "carb_mult": 0.50, "fat_mult": 0.22,
                    "alternatives": "Vegetable moong dal khichdi with 1 boiled egg; Tofu spinach curry with rotis"
                },
                {
                    "food_name": "Boiled Egg White Salad Bowl with Quinoa & Lemon Tahini",
                    "description": "Diced egg whites over warm fluffy quinoa, steamed green beans, and roasted cherry tomatoes.",
                    "protein_mult": 0.32, "carb_mult": 0.48, "fat_mult": 0.20,
                    "alternatives": "Yellow dal khichdi with egg scramble; Mixed veg soup with boiled egg"
                }
            ]
        }
    }

    @classmethod
    def generate_daily_plan(
        cls,
        calorie_target: float,
        diet_preference: str,
        goal: str,
        protein_g: float,
        carbs_g: float,
        fats_g: float
    ) -> Dict[str, Any]:
        """Generate structured daily meals according to target calories and dietary preferences with randomized variation on each regeneration."""
        pref_key = diet_preference if diet_preference in cls.MEAL_CATALOG else "Vegetarian"
        pref_catalog = cls.MEAL_CATALOG[pref_key]

        meals = []
        total_cal = 0.0

        for meal_type, ratio in cls.MEAL_DISTRIBUTIONS.items():
            meal_cals = round(calorie_target * ratio, 0)
            options = pref_catalog.get(meal_type, pref_catalog.get("Lunch", []))
            chosen = random.choice(options) if options else {
                "food_name": f"Balanced {meal_type}",
                "description": f"Nutritious {meal_type} matching your {diet_preference} preferences.",
                "protein_mult": 0.25, "carb_mult": 0.50, "fat_mult": 0.25,
                "alternatives": "Seasonal fruits, whole grains, and protein source."
            }

            p_ratio = chosen.get("protein_mult", 0.25)
            c_ratio = chosen.get("carb_mult", 0.50)
            f_ratio = chosen.get("fat_mult", 0.25)

            p_val = round((meal_cals * p_ratio) / 4.0, 1)
            c_val = round((meal_cals * c_ratio) / 4.0, 1)
            f_val = round((meal_cals * f_ratio) / 9.0, 1)

            meals.append({
                "meal_type": meal_type,
                "food_name": chosen["food_name"],
                "description": chosen["description"],
                "calories": meal_cals,
                "protein": p_val,
                "carbs": c_val,
                "fat": f_val,
                "alternatives": chosen.get("alternatives", "")
            })
            total_cal += meal_cals

        return {
            "goal": goal,
            "total_calories": round(total_cal, 0),
            "protein_target": protein_g,
            "carbs_target": carbs_g,
            "fats_target": fats_g,
            "notes": f"Personalized for {diet_preference} nutrition targeting {goal}. Stay hydrated with 2.5–3L water daily.",
            "meals": meals
        }
