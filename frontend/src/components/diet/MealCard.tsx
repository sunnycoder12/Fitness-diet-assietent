import React, { useState } from 'react';
import { ArrowLeftRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { DietMeal } from '../../types';

interface MealCardProps {
  meal: DietMeal;
}

export const MealCard: React.FC<MealCardProps> = ({ meal }) => {
  const [showAlternatives, setShowAlternatives] = useState<boolean>(false);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            {meal.meal_type}
          </span>
          <h4 className="mt-2 text-sm font-bold text-slate-900 leading-snug">{meal.food_name}</h4>
        </div>

        <div className="text-right shrink-0">
          <span className="text-base font-extrabold text-slate-900">{Math.round(meal.calories)}</span>
          <span className="text-[11px] text-slate-500 block font-medium">kcal</span>
        </div>
      </div>

      {meal.description && (
        <p className="mt-3 text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
          {meal.description}
        </p>
      )}

      {/* Macros Row */}
      <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
        <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-2">
          <span className="block text-[10px] uppercase font-bold text-slate-400">Protein</span>
          <span className="text-xs font-bold text-slate-800">{meal.protein}g</span>
        </div>
        <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-2">
          <span className="block text-[10px] uppercase font-bold text-slate-400">Carbs</span>
          <span className="text-xs font-bold text-slate-800">{meal.carbs}g</span>
        </div>
        <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-2">
          <span className="block text-[10px] uppercase font-bold text-slate-400">Fats</span>
          <span className="text-xs font-bold text-slate-800">{meal.fat}g</span>
        </div>
      </div>

      {/* Alternative Swaps Accordion */}
      {meal.alternatives && (
        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => setShowAlternatives(!showAlternatives)}
            className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors pt-1"
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-brand-600" />
              <span>Alternative food options</span>
            </span>
            {showAlternatives ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAlternatives && (
            <div className="mt-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed">
              {meal.alternatives}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
