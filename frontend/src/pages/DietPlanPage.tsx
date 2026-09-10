import React, { useState, useEffect } from 'react';
import { RefreshCw, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { recommendationsApi } from '../services/api';
import type { DietPlan } from '../types';
import { MealCard } from '../components/diet/MealCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

export const DietPlanPage: React.FC = () => {
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [regenerating, setRegenerating] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updateKey, setUpdateKey] = useState<number>(0);

  const fetchDietPlan = async () => {
    try {
      const res = await recommendationsApi.getDiet();
      setDietPlan(res.data);
    } catch (err) {
      console.error("Failed to load diet plan", err);
      setErrorMessage("Could not load current diet plan. Please refresh or try again.");
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  useEffect(() => {
    fetchDietPlan();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    setFeedbackMessage(null);
    setErrorMessage(null);
    try {
      const res = await recommendationsApi.generateDiet();
      setDietPlan(res.data);
      setUpdateKey((prev) => prev + 1);
      setFeedbackMessage("Diet plan successfully regenerated with fresh meal variations!");
      // Auto-hide success toast after 4 seconds
      setTimeout(() => {
        setFeedbackMessage(null);
      }, 4000);
    } catch (err: any) {
      console.error("Failed to regenerate diet plan", err);
      setErrorMessage(
        err.response?.data?.detail || "Failed to regenerate diet plan. Please check your connection and try again."
      );
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Nutrition Architecture
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Diet Plan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Your personalized nutrition plan calibrated for body composition and metabolic health.
          </p>
        </div>

        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 w-full sm:w-auto shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 stroke-[2] ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Regenerating...' : 'Regenerate Plan'}</span>
        </button>
      </div>

      {/* Success Notification Banner */}
      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2]" />
          <span className="font-medium">{feedbackMessage}</span>
        </div>
      )}

      {/* Error Notification Banner */}
      {errorMessage && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-2.5 text-xs text-red-800 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 stroke-[2]" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={handleRegenerate}
            className="text-xs font-bold underline hover:no-underline text-red-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Daily Macro Summary Card */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Daily Calorie Budget</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">{dietPlan?.total_calories}</span>
              <span className="text-xs font-medium text-slate-500">kcal / day (estimate)</span>
            </div>
            {dietPlan?.notes && (
              <p className="mt-2 text-xs text-slate-500 max-w-lg leading-relaxed">{dietPlan.notes}</p>
            )}
          </div>

          {/* Macro Distribution */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto">
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 sm:p-3.5 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Protein</span>
              <span className="block text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{dietPlan?.protein_target}g</span>
              <span className="text-[10px] text-emerald-700 font-semibold">~30%</span>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 sm:p-3.5 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Carbs</span>
              <span className="block text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{dietPlan?.carbs_target}g</span>
              <span className="text-[10px] text-amber-700 font-semibold">~45%</span>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 sm:p-3.5 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fats</span>
              <span className="block text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{dietPlan?.fats_target}g</span>
              <span className="text-[10px] text-blue-700 font-semibold">~25%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Meal Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Meal Schedule & Alternatives</h3>
          <span className="text-xs text-slate-500 font-medium">{dietPlan?.meals.length || 0} scheduled meals</span>
        </div>
        <div key={updateKey} className="grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-300">
          {dietPlan?.meals.map((meal, index) => (
            <MealCard key={meal.id || index} meal={meal} />
          ))}
        </div>
      </div>

      {/* Safety Notice */}
      <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-brand-600 stroke-[2] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          Nutritional figures are approximate reference values based on standardized food composition databases. For individualized clinical conditions or allergies, consult a registered dietitian.
        </p>
      </div>
    </div>
  );
};
