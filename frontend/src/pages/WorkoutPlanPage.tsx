import React, { useState, useEffect } from 'react';
import { RefreshCw, Clock, Award, ShieldAlert, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import { recommendationsApi } from '../services/api';
import type { WorkoutPlan, WeeklyDaySchedule } from '../types';
import { WorkoutCard } from '../components/workout/WorkoutCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

export const WorkoutPlanPage: React.FC = () => {
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyDaySchedule[]>([]);
  const [activeTab, setActiveTab] = useState<'today' | 'weekly'>('today');
  const [loading, setLoading] = useState<boolean>(true);
  const [regenerating, setRegenerating] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updateKey, setUpdateKey] = useState<number>(0);

  const fetchWorkoutData = async () => {
    try {
      const [wRes, sRes] = await Promise.all([
        recommendationsApi.getWorkout(),
        recommendationsApi.getWeeklyWorkout(),
      ]);
      setWorkout(wRes.data);
      setWeeklySchedule(sRes.data);
    } catch (err) {
      console.error("Failed to load workout data", err);
      setErrorMessage("Could not load training routine. Please refresh or try again.");
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  useEffect(() => {
    fetchWorkoutData();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    setFeedbackMessage(null);
    setErrorMessage(null);
    try {
      const [res, sRes] = await Promise.all([
        recommendationsApi.generateWorkout(),
        recommendationsApi.getWeeklyWorkout(),
      ]);
      setWorkout(res.data);
      setWeeklySchedule(sRes.data);
      setUpdateKey((prev) => prev + 1);
      setFeedbackMessage("New training session generated with updated exercise sequence!");
      setTimeout(() => {
        setFeedbackMessage(null);
      }, 4000);
    } catch (err: any) {
      console.error("Failed to regenerate workout", err);
      setErrorMessage(
        err.response?.data?.detail || "Failed to regenerate workout. Please check your connection and try again."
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Training Architecture
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Workout Plan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Evidence-based resistance and conditioning protocols structured for progressive adaptation.
          </p>
        </div>

        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 w-full sm:w-auto shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 stroke-[2] ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Regenerating...' : 'Regenerate Workout'}</span>
        </button>
      </div>

      {/* Success Banner */}
      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2]" />
          <span className="font-medium">{feedbackMessage}</span>
        </div>
      )}

      {/* Error Banner */}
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

      {/* Routine Metadata Card */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">{workout?.title}</h3>
            {workout?.notes && (
              <p className="mt-1.5 text-xs text-slate-500 max-w-xl leading-relaxed">{workout.notes}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
              <Clock className="w-3.5 h-3.5 text-slate-400 stroke-[2]" />
              <span>{workout?.duration}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
              <Award className="w-3.5 h-3.5 text-brand-600 stroke-[2]" />
              <span>{workout?.difficulty}</span>
            </div>
          </div>
        </div>

        {/* Tab Switches */}
        <div className="flex items-center gap-2 mt-4 border-t border-slate-100 pt-3 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex-1 sm:flex-initial text-center whitespace-nowrap px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'today'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Today's Session <span className="hidden sm:inline">({workout?.exercises.length || 0} exercises)</span>
          </button>
          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex-1 sm:flex-initial text-center whitespace-nowrap px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'weekly'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            7-Day Split
          </button>
        </div>
      </div>

      {/* Content depending on Tab */}
      {activeTab === 'today' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Prescribed Exercise Sequence</h3>
            <span className="text-xs text-slate-500 font-medium">{workout?.exercises.length || 0} movement stations</span>
          </div>
          <div key={updateKey} className="space-y-3 transition-all duration-300">
            {workout?.exercises.map((exercise, index) => (
              <WorkoutCard key={exercise.id || index} exercise={exercise} index={index} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">7-Day Adaptive Weekly Split</h3>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Weekly Progression</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weeklySchedule.map((day) => (
              <div
                key={day.day}
                className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-card flex flex-col justify-between hover:border-slate-300 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {day.day}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      day.type === 'Rest'
                        ? 'bg-slate-100 text-slate-600'
                        : day.type === 'Recovery'
                        ? 'bg-blue-50 text-blue-700'
                        : day.type === 'Cardio'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {day.type}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{day.title}</h4>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{day.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Planned Target</span>
                  <span className="font-semibold text-slate-700">{day.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Safety Notice */}
      <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-brand-600 stroke-[2] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-500 leading-relaxed">
          Perform movements within a pain-free range of motion. If you experience dizziness, sharp joint discomfort, or shortness of breath, stop immediately and seek medical evaluation.
        </p>
      </div>
    </div>
  );
};
