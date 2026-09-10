import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Loader2, 
  ShieldCheck, 
  CheckCircle2, 
  Plus 
} from 'lucide-react';
import { reportsApi } from '../services/api';
import type { ReportItem } from '../types';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      const res = await reportsApi.getList();
      setReports(res.data);
    } catch (err) {
      console.error("Failed to load reports", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      await reportsApi.generate();
      await fetchReports();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate report. Ensure you have completed your profile.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (reportId: number, fileName: string) => {
    setDownloadingId(reportId);
    try {
      const response = await reportsApi.download(reportId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError('Failed to download report. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Documentation & Exports
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Fitness Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Comprehensive health, nutrition, and exercise summary reports compiled in PDF format.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 w-full sm:w-auto shrink-0 cursor-pointer"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 stroke-[2] animate-spin" />
              <span>Compiling PDF...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 stroke-[2]" />
              <span>Generate New Report</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Overview Information Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">Report Contents Overview</h3>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-600 stroke-[2] shrink-0" />
              <span>Anthropometrics, BMI classification, and Mifflin-St Jeor BMR targets</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-600 stroke-[2] shrink-0" />
              <span>Structured 5-meal nutrition breakdown with macro distribution</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-600 stroke-[2] shrink-0" />
              <span>Exercise prescriptions with sets, reps, rest intervals, and clinical wellness disclaimer</span>
            </li>
          </ul>
        </div>

        <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl text-xs text-slate-700 max-w-xs shrink-0">
          <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Standard PDF Export</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Formatted for desktop review, personal records, or consultation with fitness professionals.
          </p>
        </div>
      </div>

      {/* Reports Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200/80 bg-white flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Report Archive</h3>
          <span className="text-xs text-slate-400 font-medium">{reports.length} reports</span>
        </div>

        {reports.length > 0 ? (
          <>
            {/* Mobile Cards View (< sm) */}
            <div className="block sm:hidden divide-y divide-slate-100">
              {reports.map((report) => (
                <div key={report.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-600 stroke-[2] shrink-0" />
                      <span className="text-xs font-bold text-slate-900">{report.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(report.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 truncate bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {report.file_path}
                  </div>

                  <button
                    onClick={() => handleDownload(report.id, report.file_path)}
                    disabled={downloadingId === report.id}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                  >
                    {downloadingId === report.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 stroke-[2] animate-spin" />
                        <span>Downloading...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5 stroke-[2]" />
                        <span>Download PDF</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table View (>= sm) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-5">Report Title</th>
                    <th className="py-3.5 px-5">Date Generated</th>
                    <th className="py-3.5 px-5">File Name</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-5 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-brand-600 stroke-[2]" />
                          <span>{report.title}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-500 whitespace-nowrap">
                        {new Date(report.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-[11px] text-slate-500 max-w-xs truncate">
                        {report.file_path}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleDownload(report.id, report.file_path)}
                          disabled={downloadingId === report.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                        >
                          {downloadingId === report.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 stroke-[2] animate-spin" />
                              <span>Downloading...</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5 stroke-[2]" />
                              <span>Download PDF</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-8">
            <EmptyState
              icon={FileText}
              title="No Reports Generated Yet"
              description="Compile your current profile metrics and recommended plans into a formal PDF report."
              actionText="Generate First Report"
              onAction={handleGenerate}
            />
          </div>
        )}
      </div>
    </div>
  );
};
