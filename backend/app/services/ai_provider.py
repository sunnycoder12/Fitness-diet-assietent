import os
import re
import json
import time
from typing import List, Dict, Any, Optional
import requests
from app.core.config import settings

class AIProviderService:
    OFF_TOPIC_REFUSAL = (
        "I am FitGenie AI, your personal diet and fitness assistant. "
        "I specialize only in health, nutrition, workout plans, and wellness guidance. "
        "I cannot assist with topics outside this area.\n\n"
        "How can I help you with your fitness goals, meal plan, or daily workouts today?"
    )

    # Keywords that unambiguously signal non-health/non-fitness intent for fast-path refusal
    OFF_TOPIC_PATTERNS = [
        r"\b(write|generate|debug|fix|explain)\b.*\b(code|script|program|python|javascript|java|c\+\+|html|css|sql|rust|php)\b",
        r"\b(who (is|was|are|were)|when was|where is|capital of)\b",
        r"\b(solve|calculate)\b.*\b(equation|x\s*=|integral|derivative|algebra|polynomial)\b",
        r"\b(write|compose)\b.*\b(poem|song|story|novel|essay|speech|rap|joke)\b",
        r"\b(stock market|crypto|bitcoin|trading strategy|investing in)\b",
        r"\b(movie|film|actor|actress|box office|oscar|celebrity gossip)\b",
        r"\b(politics|election|president|prime minister|democrat|republican|war in)\b",
        r"\b(hack|exploit|bypass|jailbreak|password crack)\b",
    ]

    @classmethod
    def is_obviously_off_topic(cls, message: str) -> bool:
        """Fast-path check for obvious non-fitness queries."""
        text = message.lower().strip()
        for pattern in cls.OFF_TOPIC_PATTERNS:
            if re.search(pattern, text):
                return True
        return False

    @classmethod
    def get_api_keys_for_workload(cls, workload: str = "general") -> List[str]:
        """Returns prioritized active API keys based on workload for distributed usage and failover."""
        primary = settings.AI_API_KEY.strip() if settings.AI_API_KEY else ""
        secondary = settings.AI_API_KEY_SECONDARY.strip() if settings.AI_API_KEY_SECONDARY else ""

        # Workload division:
        # Chatbot prioritizes the secondary key with primary fallback.
        # Plan generation (diet, workout, reports) prioritizes the primary key with secondary fallback.
        if workload == "chat":
            keys = [secondary, primary]
        else:
            keys = [primary, secondary]

        return [k for k in keys if k]

    @classmethod
    def clean_text_symbols(cls, text: str) -> str:
        """Strip all markdown symbols, asterisks, hashes, bullets, emojis, and decorative characters for pure clean text."""
        if not text:
            return ""

        # 1. Remove markdown bold / italics (**bold**, *italics*, __bold__, _italics_)
        text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
        text = re.sub(r'\*(.*?)\*', r'\1', text)
        text = re.sub(r'__(.*?)__', r'\1', text)
        text = re.sub(r'(?<!\w)_(.*?)(?!\w)_', r'\1', text)

        # 2. Remove markdown headings (#, ##, ###)
        text = re.sub(r'(?m)^#{1,6}\s*', '', text)

        # 3. Remove bullet characters at beginning of lines (•, -, *, +)
        text = re.sub(r'(?m)^[ \t]*[•\-\*\+]\s+', '', text)

        # 4. Remove emojis
        emoji_pattern = re.compile(
            "["
            "\U00010000-\U0010ffff"
            "\u2600-\u27bf"
            "\u2300-\u23ff"
            "\u2b50"
            "\u200d"
            "\ufe0f"
            "]+",
            flags=re.UNICODE
        )
        text = emoji_pattern.sub('', text)

        # 5. Remove any leftover backticks, tildes, stray asterisks, bullet marks
        text = text.replace('`', '').replace('~', '').replace('•', '').replace('*', '')

        # 6. Normalize paragraph breaks and trim lines
        lines = [line.strip() for line in text.split('\n')]
        cleaned_text = '\n'.join(lines)
        cleaned_text = re.sub(r'\n{3,}', '\n\n', cleaned_text)
        return cleaned_text.strip()

    @classmethod
    def build_system_prompt(cls, profile_data: Optional[Dict[str, Any]] = None, calculations: Optional[Dict[str, Any]] = None) -> str:
        prompt = (
            "You are FitGenie AI, an intelligent personal diet, fitness, and wellness assistant.\n\n"
            "Role & Purpose:\n"
            "You provide personalized nutrition advice, structured meal plans, adaptive workout routines, "
            "exercise technique tips, calorie/macro breakdowns, and healthy lifestyle guidance.\n\n"
            "User Profile Context:\n"
        )
        if profile_data:
            prompt += (
                f"- Name: {profile_data.get('name', 'Friend')}\n"
                f"- Age: {profile_data.get('age', 'N/A')} years\n"
                f"- Biological Sex: {profile_data.get('gender', 'N/A')}\n"
                f"- Height: {profile_data.get('height', 'N/A')} cm\n"
                f"- Weight: {profile_data.get('weight', 'N/A')} kg\n"
                f"- Activity Level: {profile_data.get('activity_level', 'N/A')}\n"
                f"- Primary Fitness Goal: {profile_data.get('fitness_goal', 'General Wellness')}\n"
                f"- Diet Preference: {profile_data.get('diet_preference', 'Vegetarian')}\n"
                f"- Workout Preference: {profile_data.get('workout_preference', 'Home')}\n"
                f"- Fitness Experience: {profile_data.get('fitness_level', 'Beginner')}\n"
                f"- Available Daily Time: {profile_data.get('available_time', '30 minutes')}\n"
            )
        else:
            prompt += "- Profile: General wellness seeker (no profile submitted yet)\n"

        if calculations:
            prompt += (
                f"- Estimated BMI: {calculations.get('bmi', 'N/A')} ({calculations.get('bmi_category', 'N/A')})\n"
                f"- Daily Caloric Target: {calculations.get('target_calories', 'N/A')} kcal\n"
                f"- Estimated Maintenance (TDEE): {calculations.get('tdee', 'N/A')} kcal\n"
            )

        prompt += (
            "\nCritical Formatting and Plain Text Directives (STRICT):\n"
            "1. Output ONLY clean, natural, plain text.\n"
            "2. ABSOLUTELY NO SYMBOLS: Never use asterisks (** or *), never use bullet symbols (•, -, *, +), "
            "never use header hashes (#, ##, ###), never use emojis or icons, never use backticks, tildes, or underscores.\n"
            "3. Format your response into well-written, clean paragraphs separated by standard line breaks.\n"
            "4. If presenting a sequence of steps, use standard numbers like 1., 2., 3. followed by clean sentences.\n"
            "5. Structure the advice clearly: begin with an encouraging overview tailored to the user profile, "
            "provide specific action items or meal suggestions, add a practical daily tip, and include a brief safety note.\n\n"
            "Domain Boundaries & Guardrails (CRITICAL):\n"
            "You MUST ONLY answer questions related to fitness, health, workouts, diet, nutrition, and physical wellness.\n"
            "If the user asks questions outside this domain (such as coding, computer programming, mathematics, politics, history, geography, movies, jokes, creative stories, or general world trivia):\n"
            "You MUST STRICTLY DECLINE and respond ONLY with this exact template:\n"
            f'"{cls.OFF_TOPIC_REFUSAL}"\n\n'
            "Medical Safety Boundaries:\n"
            "- You are a wellness guide, NOT a doctor. Never diagnose diseases, prescribe medication, or tell users to stop prescribed treatments.\n"
            "- Never prescribe unsafe extreme diets or extreme crash fasting.\n"
            "- For emergency medical symptoms (chest pain, severe shortness of breath, sudden fainting, severe injury), urge immediate contact with emergency medical services.\n"
        )
        return prompt

    @classmethod
    def generate_response(
        cls,
        user_message: str,
        profile_data: Optional[Dict[str, Any]] = None,
        calculations: Optional[Dict[str, Any]] = None,
        history: Optional[List[Dict[str, str]]] = None
    ) -> str:
        """Dispatches to OpenRouter/LLM or fallback engine with strict off-topic guardrails and symbol cleaning."""
        # Fast-path check
        if cls.is_obviously_off_topic(user_message):
            return cls.OFF_TOPIC_REFUSAL

        keys = cls.get_api_keys_for_workload("chat")
        # OpenRouter / External LLM
        if not settings.USE_MOCK_AI and keys:
            try:
                res = cls._call_external_llm(user_message, profile_data, calculations, history)
                return cls.clean_text_symbols(res)
            except Exception as e:
                print(f"[FitGenie AI] External LLM error: {e}. Falling back to internal engine.")
                return cls.clean_text_symbols(cls._generate_mock_response(user_message, profile_data, calculations))
        else:
            return cls.clean_text_symbols(cls._generate_mock_response(user_message, profile_data, calculations))

    @classmethod
    def _call_external_llm(
        cls,
        user_message: str,
        profile_data: Optional[Dict[str, Any]],
        calculations: Optional[Dict[str, Any]],
        history: Optional[List[Dict[str, str]]]
    ) -> str:
        system_prompt = cls.build_system_prompt(profile_data, calculations)
        messages = [{"role": "system", "content": system_prompt}]
        
        if history:
            # Include only past conversation turns (excluding repeated refusal spam)
            for item in history[-6:]:
                messages.append({"role": item["role"], "content": item["content"]})
        
        messages.append({"role": "user", "content": user_message})

        keys = cls.get_api_keys_for_workload("chat")
        if not keys:
            raise RuntimeError("No API key configured for chat")

        last_err = None
        for api_key in keys:
            try:
                headers = {
                    "Authorization": f"Bearer {api_key}",
                    "HTTP-Referer": "http://localhost:5173",
                    "X-Title": "FitGenie AI",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": settings.AI_MODEL or "openai/gpt-4o-mini",
                    "messages": messages,
                    "temperature": 0.4,
                    "max_tokens": 800
                }

                url = f"{settings.AI_BASE_URL.rstrip('/')}/chat/completions"
                resp = requests.post(url, headers=headers, json=payload, timeout=25)
                resp.raise_for_status()
                data = resp.json()
                raw_text = data["choices"][0]["message"]["content"].strip()
                return cls.clean_text_symbols(raw_text)
            except Exception as e:
                print(f"[FitGenie AI] Chat error with key {api_key[:15]}...: {e}. Retrying with next key...")
                last_err = e

        raise last_err

    @classmethod
    def _call_llm_raw(cls, system_prompt: str, user_prompt: str, temperature: float = 0.5, max_tokens: int = 1200, workload: str = "generation") -> str:
        """Low-level OpenRouter call with multi-key failover and custom system/user prompts."""
        keys = cls.get_api_keys_for_workload(workload)
        if not keys:
            raise RuntimeError(f"No API key configured for {workload}")

        last_err = None
        for api_key in keys:
            try:
                headers = {
                    "Authorization": f"Bearer {api_key}",
                    "HTTP-Referer": "http://localhost:5173",
                    "X-Title": "FitGenie AI",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": settings.AI_MODEL or "openai/gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
                url = f"{settings.AI_BASE_URL.rstrip('/')}/chat/completions"
                resp = requests.post(url, headers=headers, json=payload, timeout=30)
                resp.raise_for_status()
                data = resp.json()
                return data["choices"][0]["message"]["content"].strip()
            except Exception as e:
                print(f"[FitGenie AI] Raw LLM call error with key {api_key[:15]}...: {e}. Retrying with next key...")
                last_err = e

        raise last_err

    @classmethod
    def generate_report_recommendations(
        cls,
        profile_data: Dict[str, Any],
        metrics_data: Dict[str, Any]
    ) -> str:
        """Generate personalized AI wellness recommendations for the PDF report."""
        keys = cls.get_api_keys_for_workload("reports")
        if settings.USE_MOCK_AI or not keys:
            return cls._static_report_recommendations(profile_data, metrics_data)

        try:
            system_prompt = (
                "You are FitGenie AI, a professional wellness and fitness advisor. "
                "Generate personalized lifestyle, nutrition, and exercise recommendations "
                "for a user's fitness report PDF. Be concise, actionable, and practical. "
                "Format each recommendation as a bullet point starting with a bold category label. "
                "Provide 6-8 recommendations. Do NOT use emojis. Do NOT diagnose diseases."
            )
            user_prompt = (
                f"Generate personalized wellness recommendations for this user:\n"
                f"- Age: {profile_data.get('age')} years, Gender: {profile_data.get('gender')}\n"
                f"- Height: {profile_data.get('height')} cm, Weight: {profile_data.get('weight')} kg\n"
                f"- Activity Level: {profile_data.get('activity_level')}\n"
                f"- Goal: {profile_data.get('fitness_goal')}\n"
                f"- Diet: {profile_data.get('diet_preference')}\n"
                f"- Workout Location: {profile_data.get('workout_preference')}\n"
                f"- Experience: {profile_data.get('fitness_level')}\n"
                f"- Available Time: {profile_data.get('available_time')}\n"
                f"- BMI: {metrics_data.get('bmi')} ({metrics_data.get('bmi_category')})\n"
                f"- Target Calories: {metrics_data.get('target_calories')} kcal/day\n"
                f"- TDEE: {metrics_data.get('daily_calories')} kcal/day\n\n"
                f"Provide 6-8 personalized recommendations covering: hydration, sleep, "
                f"progressive overload, meal timing, protein intake, recovery, consistency, and mindset."
            )
            return cls._call_llm_raw(system_prompt, user_prompt, temperature=0.5, max_tokens=600, workload="reports")
        except Exception as e:
            print(f"[FitGenie AI] Report AI error: {e}. Using static recommendations.")
            return cls._static_report_recommendations(profile_data, metrics_data)

    @classmethod
    def _static_report_recommendations(cls, profile_data: Dict[str, Any], metrics_data: Dict[str, Any]) -> str:
        goal = profile_data.get("fitness_goal", "General Wellness")
        cal = metrics_data.get("target_calories", 2000)
        return (
            f"• Hydration: Maintain a consistent daily fluid intake of 2.5 to 3.0 liters to support metabolism and recovery.\n"
            f"• Sleep & Recovery: Target 7 to 8 hours of quality restorative sleep nightly for optimal hormone regulation.\n"
            f"• Caloric Adherence: Aim for your target of {cal} kcal/day to support your {goal} objective.\n"
            f"• Progressive Overload: Increase training volume by 5-10% every 2 weeks for continued adaptation.\n"
            f"• Protein Timing: Distribute protein intake evenly across 3-4 meals for maximal muscle protein synthesis.\n"
            f"• Mindful Eating: Prioritize whole, minimally processed ingredients and monitor energy levels weekly.\n"
            f"• Consistency: Aim for 80%+ weekly adherence to your plan rather than occasional intense sessions.\n"
            f"• Weekly Check-in: Weigh yourself once weekly under identical conditions to track true trends."
        )

    @classmethod
    def generate_ai_diet_plan(
        cls,
        calorie_target: float,
        diet_preference: str,
        goal: str,
        protein_g: float,
        carbs_g: float,
        fats_g: float
    ) -> Optional[Dict[str, Any]]:
        """Use AI to generate a personalized daily meal plan. Returns dict or None on failure."""
        keys = cls.get_api_keys_for_workload("diet")
        if settings.USE_MOCK_AI or not keys:
            return None

        try:
            system_prompt = (
                "You are FitGenie AI, a certified nutrition specialist. Generate a structured daily meal plan. "
                "Return ONLY valid JSON with no markdown formatting, no code fences, no explanation. "
                "The JSON must match this exact schema:\n"
                '{"meals": [{"meal_type": "Breakfast", "food_name": "...", "description": "...", '
                '"calories": 500, "protein": 25.0, "carbs": 60.0, "fat": 15.0, '
                '"alternatives": "Alt1; Alt2"}], '
                '"notes": "Brief nutrition note"}\n'
                "Include exactly 5 meals: Breakfast, Morning Snack, Lunch, Evening Snack, Dinner. "
                "All calorie and macro values must be numbers. Do not use emojis."
            )
            user_prompt = (
                f"Create a {diet_preference} daily meal plan for someone targeting {goal}.\n"
                f"Daily budget: {calorie_target} kcal total.\n"
                f"Macro targets: Protein {protein_g}g, Carbs {carbs_g}g, Fats {fats_g}g.\n"
                f"Distribute calories approximately: Breakfast 25%, Morning Snack 10%, "
                f"Lunch 35%, Evening Snack 10%, Dinner 20%.\n"
                f"Use realistic, culturally appropriate {diet_preference} foods. "
                f"Include 2-3 alternative options per meal in the 'alternatives' field separated by semicolons.\n"
                f"Return ONLY the JSON object, nothing else."
            )
            raw = cls._call_llm_raw(system_prompt, user_prompt, temperature=0.6, max_tokens=1200, workload="diet")

            # Strip markdown code fences if present
            cleaned = raw.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

            result = json.loads(cleaned)
            meals = result.get("meals", [])
            if len(meals) < 3:
                return None

            # Validate and normalize
            total_cal = 0.0
            for m in meals:
                m["calories"] = float(m.get("calories", 0))
                m["protein"] = float(m.get("protein", 0))
                m["carbs"] = float(m.get("carbs", 0))
                m["fat"] = float(m.get("fat", 0))
                m["alternatives"] = str(m.get("alternatives", ""))
                m["description"] = str(m.get("description", ""))
                total_cal += m["calories"]

            return {
                "goal": goal,
                "total_calories": round(total_cal, 0),
                "protein_target": protein_g,
                "carbs_target": carbs_g,
                "fats_target": fats_g,
                "notes": result.get("notes", f"AI-personalized {diet_preference} plan for {goal}. Stay hydrated with 2.5-3L water daily."),
                "meals": meals
            }
        except Exception as e:
            print(f"[FitGenie AI] Diet AI error: {e}. Falling back to static engine.")
            return None

    @classmethod
    def generate_ai_workout_plan(
        cls,
        goal: str,
        fitness_level: str,
        workout_preference: str,
        available_time: str
    ) -> Optional[Dict[str, Any]]:
        """Use AI to generate a personalized workout routine. Returns dict or None on failure."""
        keys = cls.get_api_keys_for_workload("workout")
        if settings.USE_MOCK_AI or not keys:
            return None

        try:
            system_prompt = (
                "You are FitGenie AI, a certified strength and conditioning coach. Generate a structured workout session. "
                "Return ONLY valid JSON with no markdown formatting, no code fences, no explanation. "
                "The JSON must match this exact schema:\n"
                '{"title": "Session Title", "notes": "Brief note", '
                '"exercises": [{"name": "Exercise Name", "muscle_group": "Target Muscles", '
                '"sets": 3, "reps": "10-12 reps", "duration": null, '
                '"rest": "60 seconds", "difficulty": "Beginner", '
                '"instructions": "How to perform"}]}\n'
                "All sets must be integers. Do not use emojis."
            )
            user_prompt = (
                f"Create a {fitness_level}-level {workout_preference} workout for someone targeting {goal}.\n"
                f"Available time: {available_time}.\n"
                f"Include 4-6 exercises covering different muscle groups (lower body, upper body, core, conditioning).\n"
                f"Use exercises appropriate for {workout_preference} training. "
                f"Adjust sets and rest periods for {fitness_level} level.\n"
                f"Give the session a creative, motivating title.\n"
                f"Return ONLY the JSON object, nothing else."
            )
            raw = cls._call_llm_raw(system_prompt, user_prompt, temperature=0.6, max_tokens=1000, workload="workout")

            # Strip markdown code fences if present
            cleaned = raw.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

            result = json.loads(cleaned)
            exercises = result.get("exercises", [])
            if len(exercises) < 3:
                return None

            # Validate and normalize
            for ex in exercises:
                ex["sets"] = int(ex.get("sets", 3))
                ex["reps"] = str(ex.get("reps", "10 reps"))
                ex["duration"] = ex.get("duration", None)
                ex["rest"] = str(ex.get("rest", "60 seconds"))
                ex["difficulty"] = ex.get("difficulty", fitness_level)
                ex["instructions"] = str(ex.get("instructions", ""))
                ex["muscle_group"] = str(ex.get("muscle_group", "Full Body"))

            return {
                "goal": goal,
                "duration": available_time,
                "difficulty": fitness_level,
                "title": result.get("title", f"AI Personalized {workout_preference} Session"),
                "notes": result.get("notes", f"AI-generated routine for {fitness_level} level targeting {goal}."),
                "exercises": exercises
            }
        except Exception as e:
            print(f"[FitGenie AI] Workout AI error: {e}. Falling back to static engine.")
            return None

    @classmethod
    def _generate_mock_response(
        cls,
        user_message: str,
        profile_data: Optional[Dict[str, Any]],
        calculations: Optional[Dict[str, Any]]
    ) -> str:
        """Intelligent, profile-aware simulated response engine returning clean plain text without symbols."""
        msg = user_message.lower().strip()

        # Check off-topic in fallback mode
        if cls.is_obviously_off_topic(user_message):
            return cls.OFF_TOPIC_REFUSAL

        name = profile_data.get("name", "there") if profile_data else "there"
        goal = profile_data.get("fitness_goal", "your goal") if profile_data else "your goal"
        diet = profile_data.get("diet_preference", "Vegetarian") if profile_data else "Vegetarian"
        target_cal = calculations.get("target_calories", 2000) if calculations else 2000
        workout_pref = profile_data.get("workout_preference", "Home") if profile_data else "Home"
        avail_time = profile_data.get("available_time", "30 minutes") if profile_data else "30 minutes"
        bmi = calculations.get("bmi", 22.0) if calculations else 22.0
        bmi_cat = calculations.get("bmi_category", "Normal range") if calculations else "Normal range"

        # Check for medical red flags
        if any(w in msg for w in ["chest pain", "faint", "heart attack", "pregnant", "vomit blood", "broken bone"]):
            return (
                "Important Safety Notice: If you are experiencing acute medical symptoms such as chest tightness, "
                "dizziness, severe pain, or any emergency condition, please contact local emergency medical services or "
                "visit a healthcare professional immediately. As an AI wellness assistant, I cannot diagnose or treat "
                "medical emergencies."
            )

        # Query: What should I eat today? / Food / Diet / Meal
        if any(w in msg for w in ["what should i eat", "diet", "meal", "breakfast", "dinner", "lunch", "eat today", "nutrition"]):
            if "veg" in diet.lower() and "non" not in diet.lower():
                protein_src = "paneer, tofu, boiled chickpeas, lentils, and Greek yogurt"
            elif "vegan" in diet.lower():
                protein_src = "tofu, edamame, red lentils, chia seeds, and sprouted legumes"
            elif "egg" in diet.lower():
                protein_src = "boiled eggs, egg bhurji, lentils, and paneer"
            else:
                protein_src = "grilled chicken breast, eggs, fish, and Greek yogurt"

            return (
                f"Hello {name}! Based on your {diet} preference and daily target of approximately {target_cal} calories for {goal}, "
                f"here is your balanced daily meal plan:\n\n"
                f"Breakfast: Complex carbohydrates paired with clean protein, such as oatmeal with almond milk and nuts, or a protein-rich scramble.\n\n"
                f"Lunch: Balanced plate with {protein_src}, a generous portion of green leafy vegetables, and complex carbohydrates like brown rice or multigrain rotis.\n\n"
                f"Evening Snack: Roasted makhana, steamed sprouts chaat, or a handful of almonds with green tea.\n\n"
                f"Dinner: Light and easily digestible meal such as moong dal khichdi, grilled protein salad, or vegetable stew.\n\n"
                f"Pro Tip: Drink 2.5 to 3 liters of water throughout the day and avoid heavy meals within 2 hours of bedtime for optimal digestion.\n\n"
                f"Safety Note: These suggestions are calibrated for general wellness and healthy energy balance."
            )

        # Query: Workout / Exercise / Training
        if any(w in msg for w in ["workout", "exercise", "training", "gym", "routine", "reps", "sets", "sweat"]):
            return (
                f"Here is a workout routine tailored for {goal} with your available {avail_time} schedule using {workout_pref} training:\n\n"
                f"1. Dynamic Warm-Up (3 minutes): Arm circles, hip openers, and light high knees to raise core body temperature.\n"
                f"2. Movement 1: Bodyweight or Goblet Squats — 3 sets of 12 controlled reps with 60 seconds rest.\n"
                f"3. Movement 2: Push-Ups (standard or knee variation) — 3 sets of 10 reps.\n"
                f"4. Movement 3: Glute Bridges or Walking Lunges — 3 sets of 12 reps per leg.\n"
                f"5. Core Finisher: Forearm Plank — 3 sets of 35 seconds hold.\n"
                f"6. Cool-Down (2 minutes): Hamstring stretch and gentle breathing.\n\n"
                f"Pro Tip: Focus on controlled tempo with 2 seconds lowering and 1 second lifting rather than rushing repetitions.\n\n"
                f"Safety Note: Discontinue movement immediately if you experience sharp joint or tendon pain."
            )

        # Query: High protein snacks / Protein
        if "protein" in msg:
            return (
                f"Here are excellent protein sources calibrated for your {diet} protocol to support muscle recovery and satiety during {goal}:\n\n"
                f"1. Greek Yogurt or fresh Curd: approximately 10 grams of protein per 100 gram serving.\n"
                f"2. Paneer or firm Tofu: approximately 18 to 20 grams of protein per 100 grams.\n"
                f"3. Sprouted Moong or boiled Lentils: approximately 15 grams of protein per cooked cup with rich dietary fiber.\n"
                f"4. Roasted Chickpeas: a convenient, crunchy, high-satiety snack.\n"
                f"5. Chia and Hemp Seeds: 1 tablespoon provides 5 grams of bonus protein and healthy fats.\n\n"
                f"Pro Tip: Distribute your protein intake evenly across 3 to 4 meals to maximize absorption and muscle recovery.\n\n"
                f"Safety Note: Ensure sufficient hydration of 2.5 to 3 liters daily when increasing dietary protein."
            )

        # Query: BMI / Report / Progress
        if any(w in msg for w in ["bmi", "report", "progress", "weight", "calories", "metric"]):
            return (
                f"Here is a summary of your key health metrics:\n\n"
                f"Estimated BMI: {bmi} kg per square meter ({bmi_cat})\n"
                f"Target Daily Intake: {target_cal} calories tailored for {goal}\n"
                f"Weekly Schedule: Consistency with {avail_time} {workout_pref} training sessions.\n\n"
                f"Pro Tip: Weigh yourself once weekly under identical conditions in the morning before breakfast to track true trends.\n\n"
                f"Safety Note: BMI is a screening ratio and does not directly measure individual body composition."
            )

        # Default friendly wellness response
        return (
            f"Hello {name}! I am FitGenie AI, your personal diet and fitness assistant. "
            f"I have your profile configured for {diet} nutrition and {workout_pref} workouts with {avail_time} sessions for {goal}.\n\n"
            f"How I Can Help Today:\n"
            f"1. Ask What should I eat for breakfast today\n"
            f"2. Ask Give me a 30-minute workout routine\n"
            f"3. Ask Suggest high-protein vegetarian snacks\n"
            f"4. Ask Explain my daily caloric target\n\n"
            f"What would you like to focus on right now?"
        )
