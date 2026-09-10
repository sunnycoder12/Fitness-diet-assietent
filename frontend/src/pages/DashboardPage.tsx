import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Activity, 
  Droplets, 
  Dumbbell, 
  Utensils, 
  ArrowRight, 
  RefreshCw, 
  Bot, 
  FileText,
  Beef,
  Scale
} from 'lucide-react';
import { dashboardApi, recommendationsApi } from '../services/api';
import type { DashboardSummary } from '../types';
import { MetricCard } from '../components/ui/MetricCard';
import { MealCard } from '../components/diet/MealCard';
import { WorkoutCard } from '../components/workout/WorkoutCard';
import { HabitTracker } from '../components/progress/HabitTracker';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  CartesianGrid 
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [regeneratingDiet, setRegeneratingDiet] = useState<boolean>(false);
  const [regeneratingWorkout, setRegeneratingWorkout] = useState<boolean>(false);
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    try {
      const res = await dashboardApi.getSummary();
      setData(res.data);
      if (!res.data.has_profile) {
        navigate('/onboarding');
      }
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRegenerateDiet = async () => {
    setRegeneratingDiet(true);
    try {
      await recommendationsApi.generateDiet();
      await fetchDashboard();
    } catch (err) {
      console.error("Failed to regenerate diet plan", err);
    } finally {
      setRegeneratingDiet(false);
    }
  };

  const handleRegenerateWorkout = async () => {
    setRegeneratingWorkout(true);
    try {
      await recommendationsApi.generateWorkout();
      await fetchDashboard();
    } catch (err) {
      console.error("Failed to regenerate workout", err);
    } finally {
      setRegeneratingWorkout(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return <LoadingSkeleton rows={4} />;
  }

  const metrics = data?.metrics;
  const dietPlan = data?.today_diet;

  // Chart data
  const chartData = (data?.recent_progress || [])
    .filter((p) => p.weight !== null && p.weight !== undefined)
    .map((p) => ({
      date: p.date.substring(5),
      fullDate: p.date,
      weight: p.weight,
    }));

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4 sm:pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {getGreeting()}, {data?.user_name || 'there'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Here is your health and fitness overview for today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 sm:pt-0">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchDashboard();
            }}
            title="Refresh dashboard"
            className="p-2 sm:p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-brand-600' : ''}`} />
          </button>
          
          <Link
            to="/reports"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500 stroke-[2]" />
            <span>Reports</span>
          </Link>

          <Link
            to="/chat"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-2xs transition"
          >
            <Bot className="w-3.5 h-3.5 stroke-[2]" />
            <span>AI Assistant</span>
          </Link>
        </div>
      </div>

      {/* 4-Column Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Daily Calories */}
        <MetricCard
          title="Daily Caloric Target"
          value={metrics?.target_calories ?? 0}
          unit="kcal"
          subtitle={`Burn estimate: ${metrics?.daily_calories ?? 0} kcal`}
          icon={Flame}
          badge={{ text: 'Target', variant: 'success' }}
        />

        {/* Protein Target */}
        <MetricCard
          title="Target Protein"
          value={dietPlan?.protein_target ?? 120}
          unit="g / day"
          subtitle="Essential for muscle synthesis"
          icon={Beef}
          badge={{ text: 'Macro Goal', variant: 'info' }}
        />

        {/* Water Intake */}
        <MetricCard
          title="Hydration Intake"
          value={data?.habits?.water ?? 0}
          unit="/ 8 glasses"
          subtitle={`${(data?.habits?.water ?? 0) * 250} ml logged today`}
          icon={Droplets}
          progress={{
            current: data?.habits?.water ?? 0,
            target: 8
          }}
        />

        {/* Estimated BMI */}
        <MetricCard
          title="Estimated BMI"
          value={metrics?.bmi ?? 0}
          unit="kg/m²"
          subtitle={`Current weight: ${metrics?.current_weight ?? 0} kg`}
          icon={Activity}
          badge={{
            text: metrics?.bmi_category || 'Normal range',
            variant: metrics?.bmi_category === 'Normal range' ? 'success' : 'warning',
          }}
        />
      </div>

      {/* Today's Overview Habits */}
      <HabitTracker
        initialWater={data?.habits?.water}
        initialSteps={data?.habits?.steps}
        initialSleep={data?.habits?.sleep}
        initialWorkoutCompleted={data?.habits?.workout_completed}
        onUpdated={fetchDashboard}
      />

      {/* Plans Section: Side-by-side Nutrition & Exercise */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Nutrition Overview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2">
              <Utensils className="w-4 h-4 text-slate-500 stroke-[2]" />
              <h2 className="text-sm font-bold text-slate-900">Today's Meal Plan</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRegenerateDiet}
                disabled={regeneratingDiet}
                title="Regenerate meals"
                className="text-xs font-semibold text-slate-500 hover:text-brand-600 flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${regeneratingDiet ? 'animate-spin text-brand-600' : ''}`} />
                <span>{regeneratingDiet ? 'Regenerating...' : 'Regenerate'}</span>
              </button>
              <Link
                to="/diet"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition"
              >
                <span>View Full Plan</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {dietPlan && dietPlan.meals.length > 0 ? (
            <div className="space-y-3">
              {dietPlan.meals.slice(0, 3).map((meal, idx) => (
                <MealCard key={idx} meal={meal} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center shadow-card">
              <p className="text-xs text-slate-500">No diet plan active for today.</p>
              <Link
                to="/diet"
                className="mt-3 inline-block px-4 py-2 bg-brand-600 text-white text-xs font-semibold rounded-xl shadow-2xs transition"
              >
                Generate Diet Plan
              </Link>
            </div>
          )}
        </div>

        {/* Workout Routine & Weight Trend */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-slate-500 stroke-[2]" />
                <h2 className="text-sm font-bold text-slate-900">Today's Workout Routine</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleRegenerateWorkout}
                  disabled={regeneratingWorkout}
                  title="Regenerate workout"
                  className="text-xs font-semibold text-slate-500 hover:text-brand-600 flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${regeneratingWorkout ? 'animate-spin text-brand-600' : ''}`} />
                  <span>{regeneratingWorkout ? 'Regenerating...' : 'Regenerate'}</span>
                </button>
                <Link
                  to="/workout"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition"
                >
                  <span>7-Day Schedule</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {data?.today_workout && data.today_workout.exercises.length > 0 ? (
              <div className="space-y-3">
                {data.today_workout.exercises.slice(0, 3).map((ex, idx) => (
                  <WorkoutCard key={idx} exercise={ex} index={idx} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center shadow-card">
                <p className="text-xs text-slate-500">No workout active for today.</p>
                <Link
                  to="/workout"
                  className="mt-3 inline-block px-4 py-2 bg-brand-600 text-white text-xs font-semibold rounded-xl shadow-2xs transition"
                >
                  Generate Workout
                </Link>
              </div>
            )}
          </div>

          {/* Clean Weight Progression Chart Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-brand-600 stroke-[2]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Weight Progression</h3>
              </div>
              <Link to="/progress" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition">
                <span>Log Milestone</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {chartData.length > 1 ? (
              <div className="h-44 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashWeightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#16A34A" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111827',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '11px',
                        padding: '8px 12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                      formatter={(val: any) => [`${val} kg`, 'Weight']}
                    />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      stroke="#16A34A"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#dashWeightGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                Record weight logs in the Progress tab to view analytics.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
