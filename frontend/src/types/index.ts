export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface FitnessProfile {
  id?: number;
  user_id?: number;
  age: number;
  gender: string;
  height: number; // cm
  weight: number; // kg
  activity_level: string;
  fitness_goal: string;
  diet_preference: string;
  workout_preference: string;
  fitness_level: string;
  available_time: string;
}

export interface DietMeal {
  id?: number;
  meal_type: string;
  food_name: string;
  description?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  alternatives?: string;
}

export interface DietPlan {
  id: number;
  user_id: number;
  date: string;
  goal: string;
  total_calories: number;
  protein_target: number;
  carbs_target: number;
  fats_target: number;
  notes?: string;
  meals: DietMeal[];
}

export interface Exercise {
  id?: number;
  name: string;
  muscle_group: string;
  sets: number;
  reps: string;
  duration?: string;
  rest: string;
  difficulty?: string;
  instructions?: string;
}

export interface WorkoutPlan {
  id: number;
  user_id: number;
  date: string;
  goal: string;
  duration: string;
  difficulty: string;
  title: string;
  notes?: string;
  exercises: Exercise[];
}

export interface WeeklyDaySchedule {
  day: string;
  title: string;
  type: string;
  duration: string;
  description: string;
}

export interface ProgressEntry {
  id?: number;
  user_id?: number;
  date: string;
  weight?: number;
  water: number;
  steps: number;
  sleep: number;
  workout_completed: boolean;
  notes?: string;
  created_at?: string;
}

export interface ChatMessage {
  id?: number;
  session_id?: number;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

export interface ChatSession {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface ReportItem {
  id: number;
  user_id: number;
  title: string;
  file_path: string;
  created_at: string;
}

export interface DashboardMetrics {
  bmi: number;
  bmi_category: string;
  bmr: number;
  daily_calories: number;
  target_calories: number;
  current_weight: number;
  starting_weight: number;
  weight_change: number;
  weekly_goal: string;
}

export interface DashboardHabits {
  water: number;
  water_target: number;
  steps: number;
  steps_target: number;
  sleep: number;
  sleep_target: number;
  workout_completed: boolean;
}

export interface DashboardSummary {
  user_name: string;
  has_profile: boolean;
  profile?: FitnessProfile;
  metrics?: DashboardMetrics;
  today_diet?: DietPlan;
  today_workout?: WorkoutPlan;
  habits?: DashboardHabits;
  recent_progress: ProgressEntry[];
}
