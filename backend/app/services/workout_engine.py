import random
from typing import Dict, Any, List

class WorkoutRecommendationService:
    EXERCISE_DATABASE = {
        "Home": {
            "Compound Lower": [
                {
                    "name": "Bodyweight Squats",
                    "muscle_group": "Quads & Glutes",
                    "reps": "12-15 reps",
                    "instructions": "Stand shoulder-width apart, push hips back, keep chest proud and spine neutral. Lower until thighs are parallel to ground."
                },
                {
                    "name": "Walking Lunges",
                    "muscle_group": "Quads & Glutes",
                    "reps": "10 reps each leg",
                    "instructions": "Step forward, lowering back knee toward floor. Push through front heel to step into next lunge."
                },
                {
                    "name": "Bulgarian Split Squats",
                    "muscle_group": "Quads & Glutes",
                    "reps": "8-10 reps each leg",
                    "instructions": "Elevate rear foot on sofa or chair. Descend smoothly with front shin mostly vertical."
                },
                {
                    "name": "Glute Bridges with 2s Squeeze",
                    "muscle_group": "Glutes & Hamstrings",
                    "reps": "15 reps",
                    "instructions": "Lie on back with knees bent and feet flat. Drive through heels, squeezing glutes at the peak for 2 seconds."
                },
                {
                    "name": "Jump Squats (Soft Landing)",
                    "muscle_group": "Explosive Lower Body",
                    "reps": "10-12 reps",
                    "instructions": "Squat down and explode upward smoothly. Absorb the impact by landing softly through hips and knees."
                }
            ],
            "Compound Upper": [
                {
                    "name": "Standard or Knee Push-Ups",
                    "muscle_group": "Chest & Triceps",
                    "reps": "8-12 reps",
                    "instructions": "Place hands slightly wider than shoulders. Brace core, lower chest until an inch above floor, press firmly back up."
                },
                {
                    "name": "Pike Push-Ups for Shoulders",
                    "muscle_group": "Shoulders & Triceps",
                    "reps": "8-10 reps",
                    "instructions": "Form an inverted V shape with body. Lower crown of head toward floor between hands, then push back."
                },
                {
                    "name": "Doorframe or Towel Rows",
                    "muscle_group": "Upper Back & Biceps",
                    "reps": "12 reps",
                    "instructions": "Hold a sturdy doorframe or bedsheet knotted behind door. Lean back and pull chest toward frame."
                },
                {
                    "name": "Chair / Couch Tricep Dips",
                    "muscle_group": "Triceps",
                    "reps": "12 reps",
                    "instructions": "Hands on edge of sturdy chair, feet forward. Lower hips by bending elbows to 90 degrees."
                },
                {
                    "name": "Diamond Push-Ups",
                    "muscle_group": "Triceps & Inner Chest",
                    "reps": "6-10 reps",
                    "instructions": "Position hands together forming a diamond with index fingers and thumbs directly under chest."
                }
            ],
            "Core & Trunk": [
                {
                    "name": "Dead Bug Hold & Alternations",
                    "muscle_group": "Deep Core",
                    "reps": "10 reps each side",
                    "instructions": "Keep lower back glued to floor while extending opposite arm and leg in a controlled tempo."
                },
                {
                    "name": "Plank Hold with Shoulder Taps",
                    "muscle_group": "Core Stability",
                    "reps": "30-45 secs",
                    "instructions": "Maintain straight head-to-heel alignment on forearms or palms. Avoid rocking hips as you tap opposite shoulder."
                },
                {
                    "name": "Russian Twists",
                    "muscle_group": "Obliques & Core",
                    "reps": "16 total twists",
                    "instructions": "Sit with knees bent, lean back at 45 degrees, rotate torso side to side with controlled tempo."
                },
                {
                    "name": "Bicycle Crunches",
                    "muscle_group": "Abs & Obliques",
                    "reps": "12 reps each side",
                    "instructions": "Lie supine, bring opposite elbow to knee while extending the other leg straight. Do not yank neck."
                }
            ],
            "Conditioning & Finisher": [
                {
                    "name": "Mountain Climbers",
                    "muscle_group": "Core & Cardio",
                    "reps": "30-45 secs",
                    "instructions": "In push-up position, alternate driving knees towards chest at a steady, rhythmic pace."
                },
                {
                    "name": "Jumping Jacks or Step Jacks",
                    "muscle_group": "Cardiovascular",
                    "reps": "45 secs",
                    "instructions": "Cardiovascular conditioning. Land softly on balls of feet to protect joints."
                },
                {
                    "name": "High Knees in Place",
                    "muscle_group": "Hip Flexors & Cardio",
                    "reps": "30 secs",
                    "instructions": "Drive knees upward to hip level with quick, active arm swings."
                },
                {
                    "name": "Cat-Cow & Child's Pose Mobility",
                    "muscle_group": "Spinal Mobility",
                    "reps": "60 secs flow",
                    "instructions": "Gentle spinal flexion and extension followed by resting hips on heels with arms extended forward."
                }
            ]
        },
        "Gym": {
            "Compound Lower": [
                {
                    "name": "Goblet Squat (Dumbbell or Kettlebell)",
                    "muscle_group": "Quads & Core",
                    "reps": "10-12 reps",
                    "instructions": "Hold dumbbell vertically against upper chest. Squat deeply with elbows tracking inside knees."
                },
                {
                    "name": "Barbell Back Squat",
                    "muscle_group": "Quads & Glutes",
                    "reps": "8-10 reps",
                    "instructions": "Rest barbell across upper traps, brace core with Valsalva maneuver, break at hips and knees simultaneously."
                },
                {
                    "name": "Dumbbell Romanian Deadlift",
                    "muscle_group": "Hamstrings & Glutes",
                    "reps": "10-12 reps",
                    "instructions": "Hinge at hips with soft knees, keeping dumbbells close to legs until deep hamstring stretch is felt."
                },
                {
                    "name": "Leg Press Machine",
                    "muscle_group": "Quads & Glutes",
                    "reps": "12 reps",
                    "instructions": "Place feet shoulder-width on platform. Lower carriage under control without letting lower back round."
                }
            ],
            "Compound Upper": [
                {
                    "name": "Dumbbell Flat Bench Press",
                    "muscle_group": "Chest & Triceps",
                    "reps": "8-10 reps",
                    "instructions": "Retract shoulder blades, press dumbbells over chest with controlled 3-second eccentric lowering."
                },
                {
                    "name": "Lat Pulldown (Wide Grip)",
                    "muscle_group": "Lats & Upper Back",
                    "reps": "10-12 reps",
                    "instructions": "Grip bar outside shoulder width. Pull bar to upper collarbone driving elbows down and back."
                },
                {
                    "name": "Seated Cable Row",
                    "muscle_group": "Mid Back & Rhomboids",
                    "reps": "10-12 reps",
                    "instructions": "Keep torso upright with soft knees. Drive elbows past torso squeezing shoulder blades together."
                },
                {
                    "name": "Dumbbell Overhead Shoulder Press",
                    "muscle_group": "Anterior & Lateral Delts",
                    "reps": "8-10 reps",
                    "instructions": "Press dumbbells upward in a natural arc from ear level, locking out gently without hyperextending lower back."
                },
                {
                    "name": "Incline Dumbbell Chest Press",
                    "muscle_group": "Clavicular Pectoralis",
                    "reps": "10 reps",
                    "instructions": "Set bench to 30 degrees incline. Press dumbbells upward, squeezing upper chest at peak."
                }
            ],
            "Core & Trunk": [
                {
                    "name": "Hanging Leg / Knee Raises",
                    "muscle_group": "Lower Abs & Hip Flexors",
                    "reps": "10-12 reps",
                    "instructions": "Hang from pull-up bar. Flex hips and curl pelvis upward towards chest without swinging momentum."
                },
                {
                    "name": "Cable Woodchoppers (High-to-Low)",
                    "muscle_group": "Obliques & Core",
                    "reps": "12 reps each side",
                    "instructions": "Diagonal rotation from high pulley to low across body, initiating movement through torso rotation."
                },
                {
                    "name": "Ab Wheel Rollouts or Cable Crunches",
                    "muscle_group": "Rectus Abdominis",
                    "reps": "10-12 reps",
                    "instructions": "Kneel on pad, roll wheel forward maintaining poster pelvic tilt, pull back using abdominal contraction."
                }
            ],
            "Conditioning & Finisher": [
                {
                    "name": "Kettlebell Swings",
                    "muscle_group": "Posterior Chain & Cardio",
                    "reps": "15 reps",
                    "instructions": "Hinge powerfully at hips to propel kettlebell forward to chest level. Keep arms relaxed like ropes."
                },
                {
                    "name": "Farmer's Walk with Dumbbells",
                    "muscle_group": "Grip, Traps & Core",
                    "reps": "45 secs walk",
                    "instructions": "Pick up two heavy dumbbells, keep chest proud and walk steadily with short, controlled paces."
                },
                {
                    "name": "Rowing Machine Sprints",
                    "muscle_group": "Full Body Cardio",
                    "reps": "500m pace",
                    "instructions": "Drive through legs first, lean back slightly, finish pull with arms into lower ribs."
                }
            ]
        },
        "Outdoor": {
            "Compound Lower": [
                {
                    "name": "Park Bench Step-Ups",
                    "muscle_group": "Quads & Glutes",
                    "reps": "12 reps each leg",
                    "instructions": "Step completely onto park bench driving through leading foot heel. Control the descent smoothly."
                },
                {
                    "name": "Walking Lunges with Torso Twist",
                    "muscle_group": "Legs & Obliques",
                    "reps": "10 each leg",
                    "instructions": "Lunge forward and rotate torso toward front knee for balance and functional rotational core engagement."
                },
                {
                    "name": "Broad Jumps onto Grass",
                    "muscle_group": "Explosive Lower Body",
                    "reps": "8 jumps",
                    "instructions": "Swing arms back, jump forward powerfully, and absorb shock softly into athletic squat on grass."
                }
            ],
            "Compound Upper": [
                {
                    "name": "Park Bench Incline Push-Ups",
                    "muscle_group": "Chest & Shoulders",
                    "reps": "12-15 reps",
                    "instructions": "Hands on bench edge, body straight. Perform smooth controlled push-ups."
                },
                {
                    "name": "Outdoor Pull-Up Bar Hang & Pulls",
                    "muscle_group": "Lats & Biceps",
                    "reps": "6-8 reps or 30s hang",
                    "instructions": "Hang from outdoor bar or calisthenics station. Retract scapulae and pull chin above bar."
                },
                {
                    "name": "Bench Tricep Dips",
                    "muscle_group": "Triceps",
                    "reps": "12-15 reps",
                    "instructions": "Grip bench edge, feet out front. Lower hips until upper arms are parallel to ground."
                }
            ],
            "Core & Trunk": [
                {
                    "name": "Bench Flutter Kicks",
                    "muscle_group": "Lower Abs",
                    "reps": "30 secs",
                    "instructions": "Sit on bench end, lean back holding bench edges. Kick legs alternately with pointed toes."
                },
                {
                    "name": "Side Plank on Grass",
                    "muscle_group": "Obliques & Glute Medius",
                    "reps": "30 secs each side",
                    "instructions": "Stack feet and elbow directly under shoulder. Lift hips to form straight line from head to heels."
                }
            ],
            "Conditioning & Finisher": [
                {
                    "name": "Brisk Interval Jogging / Walking",
                    "muscle_group": "Cardio & Endurance",
                    "reps": "3 mins jog / 1 min brisk walk",
                    "instructions": "Interval aerobic training to build cardiovascular endurance and increase calorie burn."
                },
                {
                    "name": "Hill or Incline Power Strides",
                    "muscle_group": "Posterior Chain & Lungs",
                    "reps": "4 x 20-meter strides",
                    "instructions": "Find a moderate incline or hill. Stride powerfully upward with high knee drive."
                },
                {
                    "name": "Grass Shuttle Runs",
                    "muscle_group": "Agility & Cardio",
                    "reps": "5 x 10-meter touches",
                    "instructions": "Sprint between two markers 10 meters apart, touching ground at each reversal point."
                }
            ]
        }
    }

    SESSION_THEMES = [
        "Full Body Strength & Metabolic Circuit",
        "Functional Compound & Core Architecture",
        "Lower Body Power & Posterior Chain Split",
        "Upper Body Hypertrophy & Trunk Stability",
        "Dynamic Mobility & Conditioning Routine"
    ]

    @classmethod
    def generate_daily_workout(
        cls,
        goal: str,
        fitness_level: str,
        workout_preference: str,
        available_time: str
    ) -> Dict[str, Any]:
        """Generate structured workout session customized to user settings with dynamic variations on each regeneration."""
        loc_key = workout_preference if workout_preference in cls.EXERCISE_DATABASE else "Home"
        loc_pools = cls.EXERCISE_DATABASE.get(loc_key, cls.EXERCISE_DATABASE["Home"])

        # Determine target exercise count based on available time
        if "15" in available_time:
            target_count = 3
        elif "30" in available_time:
            target_count = 4
        elif "45" in available_time:
            target_count = 5
        else:
            target_count = 6

        # Pick one exercise from each key movement group for balanced biomechanics
        selected_raw = []
        categories = ["Compound Lower", "Compound Upper", "Core & Trunk", "Conditioning & Finisher"]
        
        for cat in categories:
            pool = loc_pools.get(cat, [])
            if pool:
                selected_raw.append(random.choice(pool))

        # If we need more exercises to reach target_count, pick non-duplicate extras from all pools
        all_exercises = [ex for cat in categories for ex in loc_pools.get(cat, [])]
        chosen_names = {ex["name"] for ex in selected_raw}
        remaining = [ex for ex in all_exercises if ex["name"] not in chosen_names]
        random.shuffle(remaining)

        while len(selected_raw) < target_count and remaining:
            extra = remaining.pop()
            selected_raw.append(extra)

        # Truncate to target_count if needed
        selected_raw = selected_raw[:target_count]

        # Adjust sets and difficulty
        diff = fitness_level if fitness_level in ["Beginner", "Intermediate", "Advanced"] else "Beginner"
        set_count = 2 if diff == "Beginner" else (3 if diff == "Intermediate" else 4)
        rest_period = "60-75 seconds" if diff == "Beginner" else ("45-60 seconds" if diff == "Intermediate" else "30-45 seconds")

        result_exercises = []
        for ex in selected_raw:
            result_exercises.append({
                "name": ex["name"],
                "muscle_group": ex["muscle_group"],
                "sets": set_count,
                "reps": ex["reps"],
                "duration": None,
                "rest": rest_period,
                "difficulty": diff,
                "instructions": ex["instructions"]
            })

        theme = random.choice(cls.SESSION_THEMES)

        return {
            "goal": goal,
            "duration": available_time,
            "difficulty": diff,
            "title": f"{theme} ({workout_preference})",
            "notes": f"Personalized for {diff} level training targeting {goal}. Perform 3-5 minutes of dynamic warm-up before beginning.",
            "exercises": result_exercises
        }

    @classmethod
    def generate_weekly_schedule(cls, goal: str, workout_preference: str, available_time: str) -> List[Dict[str, Any]]:
        """Generate a 7-day adaptive training split."""
        days = [
            {"day": "Monday", "title": "Upper Body & Core Power", "type": "Strength", "duration": available_time, "description": "Chest, back, shoulders, and core stabilization."},
            {"day": "Tuesday", "title": "Lower Body Foundation", "type": "Strength", "duration": available_time, "description": "Quads, hamstrings, glutes, and calves with balance work."},
            {"day": "Wednesday", "title": "Active Recovery & Mobility", "type": "Recovery", "duration": "20 minutes", "description": "Gentle yoga, thoracic mobility, hip openers, and leisurely walk."},
            {"day": "Thursday", "title": "Functional Full Body Circuit", "type": "Full Body", "duration": available_time, "description": "Compound functional movements targeting major muscle groups."},
            {"day": "Friday", "title": "Cardio & Core Intervals", "type": "Cardio", "duration": available_time, "description": "Heart rate elevating circuits and core strength builders."},
            {"day": "Saturday", "title": "Outdoor / Recreational Activity", "type": "Active", "duration": "45 minutes", "description": "Cycling, brisk walking, swimming, or sports of personal choice."},
            {"day": "Sunday", "title": "Rest & Mindful Recovery", "type": "Rest", "duration": "0 minutes", "description": "Full physiological rest, quality sleep, and weekly nutrition prep."}
        ]
        return days
