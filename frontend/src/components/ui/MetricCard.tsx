import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: {
    text: string;
    variant?: 'success' | 'warning' | 'info' | 'neutral';
  };
  progress?: {
    current: number;
    target: number;
  };
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  badge,
  progress,
}) => {
  const getBadgeClass = (variant?: string) => {
    switch (variant) {
      case 'success':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'warning':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'info':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const progressPercent = progress && progress.target > 0
    ? Math.min(100, Math.round((progress.current / progress.target) * 100))
    : null;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-slate-300 transition-all">
      <div className="flex items-center justify-between">
        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-50 text-brand-600 border border-slate-100 flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
        </div>
      </div>

      <div className="mt-2.5 sm:mt-3 flex items-baseline gap-1.5">
        <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">{value}</span>
        {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
      </div>

      {progressPercent !== null && (
        <div className="mt-3 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-brand-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{subtitle}</span>
        {badge && (
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${getBadgeClass(badge.variant)}`}>
            {badge.text}
          </span>
        )}
      </div>
    </div>
  );
};
