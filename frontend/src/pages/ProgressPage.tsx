import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Scale, 
  Plus, 
  Check, 
  X
} from 'lucide-react';
import { progressApi } from '../services/api';
import type { ProgressEntry } from '../types';
import { MetricCard } from '../components/ui/MetricCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

export const ProgressPage: React.FC = () => {
  const [history, setHistory] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [newWeight, setNewWeight] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchProgress = async () => {
    try {
      const res = await progressApi.getHistory();
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to load progress history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight) return;

    setSubmitting(true);
    try {
      await progressApi.record({
        date: newDate,
        weight: parseFloat(newWeight),
        notes: newNotes.trim() || undefined,
      });
      setModalOpen(false);
      setNewWeight('');
      setNewNotes('');
      fetchProgress();
    } catch (err) {
      console.error("Failed to log progress", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={4} />;
  }

  const weightEntries = history.filter((h) => h.weight !== null && h.weight !== undefined);
  const startWeight = weightEntries.length > 0 ? weightEntries[0].weight! : 0;
  const currentWeight = weightEntries.length > 0 ? weightEntries[weightEntries.length - 1].weight! : 0;
  const weightChange = Math.round((currentWeight - startWeight) * 10) / 10;

  const chartData = weightEntries.map((e) => ({
    date: e.date,
    displayDate: e.date.substring(5),
    weight: e.weight,
  }));

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Analytics & Trends
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Progress Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quantitative physical milestones and longitudinal habit tracking analytics.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl shadow-2xs transition shrink-0 w-full sm:w-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Log Weight Milestone</span>
        </button>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <MetricCard
          title="Baseline Weight"
          value={startWeight}
          unit="kg"
          subtitle={weightEntries.length > 0 ? `Logged ${weightEntries[0].date}` : "No records"}
          icon={Scale}
        />
        <MetricCard
          title="Current Weight"
          value={currentWeight}
          unit="kg"
          subtitle={weightEntries.length > 0 ? `Latest: ${weightEntries[weightEntries.length - 1].date}` : "No records"}
          icon={Scale}
          badge={{
            text: weightChange !== 0 ? `${weightChange > 0 ? '+' : ''}${weightChange} kg` : 'Stable',
            variant: 'neutral',
          }}
        />
        <MetricCard
          title="Net Progression"
          value={Math.abs(weightChange)}
          unit="kg"
          subtitle={weightChange <= 0 ? "Net downward trajectory" : "Net surplus trajectory"}
          icon={TrendingUp}
          badge={{
            text: weightChange <= 0 ? 'Deficit' : 'Surplus',
            variant: weightChange <= 0 ? 'success' : 'info',
          }}
        />
      </div>

      {/* Analytics Chart Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Body Weight Trend (kg)</h3>
            <p className="text-xs text-slate-500">Longitudinal trajectory over recorded milestones</p>
          </div>
          <span className="text-xs text-slate-400 font-semibold">{chartData.length} records</span>
        </div>

        {chartData.length > 0 ? (
          <div className="h-64 sm:h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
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
                  labelFormatter={(lbl, arr) => arr[0]?.payload?.date || lbl}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#weightAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            icon={Scale}
            title="No Weight Entries Yet"
            description="Log your current body weight to begin tracking progress over time."
            actionText="Log First Entry"
            onAction={() => setModalOpen(true)}
          />
        )}
      </div>

      {/* Historical Journal Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200/80 bg-white flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Historical Habit & Metric Log</h3>
          <span className="text-xs text-slate-400 font-medium">{history.length} entries</span>
        </div>

        {history.length > 0 ? (
          <>
            {/* Mobile Cards View (< sm) */}
            <div className="block sm:hidden divide-y divide-slate-100">
              {history.slice().reverse().map((entry, idx) => (
                <div key={entry.id || idx} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{entry.date}</span>
                    <span className="text-xs font-extrabold text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {entry.weight ? `${entry.weight} kg` : 'Weight unlogged'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Water</span>
                      <span className="font-semibold text-slate-700">{entry.water} glasses</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Steps</span>
                      <span className="font-semibold text-slate-700">{entry.steps.toLocaleString()}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Sleep</span>
                      <span className="font-semibold text-slate-700">{entry.sleep} hrs</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Workout</span>
                      {entry.workout_completed ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Done</span>
                      ) : (
                        <span className="text-[10px] text-slate-400">None</span>
                      )}
                    </div>
                  </div>

                  {entry.notes && (
                    <p className="text-[11px] text-slate-500 italic bg-slate-50/60 p-2 rounded-lg border border-slate-100">
                      "{entry.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View (>= sm) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5">Weight</th>
                    <th className="py-3.5 px-5">Water</th>
                    <th className="py-3.5 px-5">Steps</th>
                    <th className="py-3.5 px-5">Sleep</th>
                    <th className="py-3.5 px-5">Workout</th>
                    <th className="py-3.5 px-5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {history.slice().reverse().map((entry, idx) => (
                    <tr key={entry.id || idx} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-5 font-bold text-slate-900 whitespace-nowrap">{entry.date}</td>
                      <td className="py-3.5 px-5 font-extrabold text-slate-900">{entry.weight ? `${entry.weight} kg` : '—'}</td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">{entry.water} glasses</td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">{entry.steps.toLocaleString()}</td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">{entry.sleep} hrs</td>
                      <td className="py-3.5 px-5">
                        {entry.workout_completed ? (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            <Check className="w-3 h-3 stroke-[2.5]" /> Completed
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-500 max-w-xs truncate">{entry.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="text-xs text-slate-400 text-center py-8">No historical entries found.</p>
        )}
      </div>

      {/* Log Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-dropdown border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Record Weight Milestone</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecord} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Date</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Body Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="25"
                  max="350"
                  required
                  placeholder="e.g. 72.5"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional reflections or journal notes..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
