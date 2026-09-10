import React from 'react';

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="animate-pulse space-y-6 w-full">
      <div className="flex justify-between items-center">
        <div className="h-7 bg-slate-200 rounded-md w-48"></div>
        <div className="h-9 bg-slate-200 rounded-md w-32"></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-slate-100 border border-slate-200 rounded-lg"></div>
        ))}
      </div>
      <div className="space-y-3 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 border border-slate-200 rounded-lg"></div>
        ))}
      </div>
    </div>
  );
};
