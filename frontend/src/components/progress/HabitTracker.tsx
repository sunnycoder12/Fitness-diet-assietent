import React, { useState } from 'react';
import { Droplets, Dumbbell, Moon, Footprints, Plus, Minus, Check } from 'lucide-react';
import { progressApi } from '../../services/api';

interface HabitTrackerProps {
  initialWater?: number;
  initialSteps?: number;
  initialSleep?: number;
  initialWorkoutCompleted?: boolean;
  onUpdated?: () => void;
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({
  initialWater = 0,
  initialSteps = 0,
  initialSleep = 0,
  initialWorkoutCompleted = false,
  onUpdated,
}) => {
  const [water, setWater] = useState<number>(initialWater);
  const [steps, setSteps] = useState<number>(initialSteps);
  const [sleep, setSleep] = useState<number>(initialSleep);
  const [workoutCompleted, setWorkoutCompleted] = useState<boolean>(initialWorkoutCompleted);
  const [saving, setSaving] = useState<boolean>(false);

  const updateHabit = async (partial: { water?: number; steps?: number; sleep?: number; workout_completed?: boolean }) => {
    try {
      setSaving(true);
      await progressApi.record(partial);
      if (onUpdated) onUpdated();
    } catch (e) {
      console.error("Failed to update habit", e);
    } finally {
      setSaving(false);
    }
  };

  const handleWaterChange = (delta: number) => {
    const next = Math.max(0, Math.min(20, water + delta));
    setWater(next);
    updateHabit({ water: next });
  };

  const toggleWorkout = () => {
    const next = !workoutCompleted;
    setWorkoutCompleted(next);
    updateHabit({ workout_completed: next });
  };

  const handleStepsAdd = (amount: number) => {
    const next = steps + amount;
    setSteps(next);
    updateHabit({ steps: next });
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-card">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Today's Overview</h3>
          <p className="text-xs text-slate-500">Daily adherence tracking across key lifestyle parameters</p>
        </div>
        {saving && <span className="text-[11px] text-brand-600 font-semibold animate-pulse">Syncing...</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Water Intake */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-600 stroke-[2]" /> Water
            </span>
            <span className="text-xs font-bold text-slate-900">{water} / 8</span>
          </div>

          <div className="w-full bg-slate-200 rounded-full h-2 my-3 overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (water / 8) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => handleWaterChange(-1)}
              disabled={water <= 0}
              className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-slate-500 font-medium">{water * 250} ml</span>
            <button
              onClick={() => handleWaterChange(1)}
              className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Workout Completion */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-brand-600 stroke-[2]" /> Workout
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
              workoutCompleted ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}>
              {workoutCompleted ? 'Complete' : 'Pending'}
            </span>
          </div>

          <p className="text-xs text-slate-500 my-3">Scheduled protocol</p>

          <button
            onClick={toggleWorkout}
            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
              workoutCompleted
                ? 'bg-brand-600 border-brand-600 text-white shadow-2xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            {workoutCompleted ? 'Completed' : 'Mark as Done'}
          </button>
        </div>

        {/* Steps */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Footprints className="w-4 h-4 text-amber-600 stroke-[2]" /> Steps
            </span>
            <span className="text-xs font-bold text-slate-900">{steps.toLocaleString()} / 10k</span>
          </div>

          <div className="w-full bg-slate-200 rounded-full h-2 my-3 overflow-hidden">
            <div
              className="bg-amber-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (steps / 10000) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={() => handleStepsAdd(1000)}
              className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 rounded-lg transition"
            >
              +1,000
            </button>
            <button
              onClick={() => handleStepsAdd(2500)}
              className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 rounded-lg transition"
            >
              +2,500
            </button>
          </div>
        </div>

        {/* Sleep Duration */}
        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Moon className="w-4 h-4 text-teal-700 stroke-[2]" /> Sleep
            </span>
            <span className="text-xs font-bold text-slate-900">{sleep} hrs / 8.0</span>
          </div>

          <div className="w-full bg-slate-200 rounded-full h-2 my-3 overflow-hidden">
            <div
              className="bg-teal-700 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (sleep / 8.0) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => {
                const next = Math.max(0, Math.round((sleep - 0.5) * 10) / 10);
                setSleep(next);
                updateHabit({ sleep: next });
              }}
              className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-slate-500 font-medium">Rest</span>
            <button
              onClick={() => {
                const next = Math.min(15, Math.round((sleep + 0.5) * 10) / 10);
                setSleep(next);
                updateHabit({ sleep: next });
              }}
              className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
