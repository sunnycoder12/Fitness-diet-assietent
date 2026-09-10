import React, { useState } from 'react';
import { Clock, Info, Check } from 'lucide-react';
import type { Exercise } from '../../types';

interface WorkoutCardProps {
  exercise: Exercise;
  index: number;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({ exercise, index }) => {
  const [completed, setCompleted] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);

  return (
    <div className={`bg-white rounded-2xl p-4 border transition-all ${
      completed 
        ? 'border-emerald-300 bg-emerald-50/30' 
        : 'border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-slate-300'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCompleted(!completed)}
            title={completed ? "Mark incomplete" : "Mark complete"}
            className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all ${
              completed
                ? 'bg-brand-600 border-brand-600 text-white shadow-2xs'
                : 'border-slate-300 bg-white hover:border-slate-400 text-transparent'
            }`}
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">#{index + 1}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {exercise.muscle_group}
              </span>
            </div>
            <h4 className={`mt-1 text-sm font-bold ${completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
              {exercise.name}
            </h4>
          </div>
        </div>

        <div className="flex flex-col items-end text-right shrink-0">
          <span className="text-xs font-bold text-slate-900">{exercise.sets} sets × {exercise.reps}</span>
          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1 mt-0.5">
            <Clock className="w-3.5 h-3.5 stroke-[2]" /> {exercise.rest}
          </span>
        </div>
      </div>

      {exercise.instructions && (
        <div className="mt-3 pt-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-brand-600" />
            <span>{showInstructions ? "Hide instructions" : "Form & execution notes"}</span>
          </button>

          {showInstructions && (
            <p className="mt-2 text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
              {exercise.instructions}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
