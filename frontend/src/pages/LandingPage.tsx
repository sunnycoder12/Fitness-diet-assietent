import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Utensils, 
  Dumbbell, 
  Bot, 
  Mic, 
  FileText, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2, 
  Activity, 
  Flame, 
  Zap 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithDemo, isAuthenticated } = useAuth();

  const handleDemoClick = async () => {
    try {
      await loginWithDemo();
      navigate('/dashboard');
    } catch (e) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 selection:bg-brand-500 selection:text-white">
      {/* Top Navigation */}
      <header className="shrink-0 sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 h-16 sm:h-20 lg:h-24 flex items-center transition-all">
        <div className="max-w-7xl mx-auto w-full px-3.5 sm:px-6 lg:px-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-subtle">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg lg:text-xl tracking-tight text-slate-900">
                FitGenie<span className="text-brand-600">.ai</span>
              </span>
              <span className="hidden md:inline-flex text-[10px] lg:text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Clinical Health
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-4 sm:px-5 py-2 sm:py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-subtle transition inline-flex items-center gap-2"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDemoClick}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 lg:px-4 lg:py-2.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-xl transition"
                >
                  <Zap className="w-4 h-4 text-brand-600" />
                  <span>Demo Mode</span>
                </button>
                <Link
                  to="/login"
                  className="text-xs font-bold text-slate-700 hover:text-slate-900 transition px-2.5 sm:px-3 py-2"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 sm:px-5 py-2 sm:py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-subtle transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="shrink-0 relative pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
                <Activity className="w-3.5 h-3.5 text-brand-600" />
                <span>AI Health & Nutrition Assistant</span>
              </div>

              <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight sm:leading-[1.2]">
                <span className="block sm:inline">Personalized wellness</span>{' '}
                <span className="block sm:inline">recommendations driven by</span>{' '}
                <span className="text-brand-600">clinical insight</span>.
              </h1>

              <p className="text-base text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Build lasting consistency with custom daily meal distributions, adaptive workout splits, voice guidance, and verified metabolic tracking.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-lg shadow-2xs flex items-center justify-center gap-2 transition"
                >
                  <span>Start Free Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleDemoClick}
                  className="w-full sm:w-auto px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold rounded-lg shadow-2xs transition flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-brand-600" />
                  <span>Explore Demo</span>
                </button>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" /> No credit card required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Web Speech API enabled
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Instant PDF reports
                </span>
              </div>
            </div>

            {/* Right Interactive Card Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 space-y-4">
                {/* Header widget */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-brand-600 animate-pulse"></div>
                    <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Assistant Status</span>
                  </div>
                  <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-0.5 rounded-full">
                    Voice Active
                  </span>
                </div>

                {/* Metrics Mini-Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide">BMI</span>
                      <Activity className="w-3.5 h-3.5 text-brand-600" />
                    </div>
                    <span className="text-lg font-bold text-slate-900">22.8</span>
                    <span className="text-[11px] text-brand-600 font-medium block">Normal range</span>
                  </div>

                  <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide">Target</span>
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <span className="text-lg font-bold text-slate-900">1,950 kcal</span>
                    <span className="text-[11px] text-slate-500 font-medium block">Moderate Deficit</span>
                  </div>
                </div>

                {/* Workout Preview */}
                <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-brand-600" /> Today's Session
                    </span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded-md">30 min</span>
                  </div>
                  <p className="text-xs text-slate-600">Full Body Conditioning • 4 Sets • Rest 60s</p>
                </div>

                {/* AI Assistant Insight */}
                <div className="bg-brand-50/50 p-4 rounded-xl border border-brand-100 space-y-1">
                  <div className="flex items-center gap-2 text-brand-800">
                    <Bot className="w-4 h-4 text-brand-600" />
                    <span className="text-xs font-semibold">FitGenie Recommendation</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Prioritize oatmeal with almonds for breakfast (450 kcal, 14g protein) and complete your 3L hydration goal today.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="shrink-0 py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">Core Capabilities</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Designed for consistency, backed by science.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-brand-600 flex items-center justify-center mb-3.5 shadow-2xs">
                <Utensils className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Custom Nutrition Plans</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Balanced meal distribution across Breakfast, Lunch, Snacks, and Dinner calibrated for Vegetarian, Vegan, Non-Veg, and Eggetarian dietary preferences.
              </p>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-teal-600 flex items-center justify-center mb-3.5 shadow-2xs">
                <Dumbbell className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Adaptive Exercise Engine</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Workouts tailored with specific sets, reps, rest intervals, and form instructions for Home, Gym, or Outdoor environments.
              </p>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center mb-3.5 shadow-2xs">
                <Mic className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Voice-Activated AI Assistant</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Query nutrition questions hands-free via browser Web Speech recognition and receive spoken responses with browser Text-to-Speech synthesis.
              </p>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-brand-600 flex items-center justify-center mb-3.5 shadow-2xs">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Mifflin-St Jeor Formulations</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Metabolic calculations estimate BMR and daily calorie expenditures accurately, avoiding dangerous crash diets and promoting sustainable energy balance.
              </p>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-amber-600 flex items-center justify-center mb-3.5 shadow-2xs">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Habit & Progress Tracking</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Log weight milestones alongside daily hydration counters, step counts, sleep hours, and completed workouts with interactive analytics.
              </p>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 transition hover:shadow-card-hover hover:border-slate-300">
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-indigo-600 flex items-center justify-center mb-3.5 shadow-2xs">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Downloadable PDF Reports</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Generate clean, publication-quality fitness dossiers summarizing metabolic indices, 7-day workout plans, and AI wellness guidelines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Health Safety Section */}
      <section className="shrink-0 py-8 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-1.5 text-slate-700 font-semibold text-xs uppercase tracking-wide mb-2">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Health & Safety Commitment</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            FitGenie AI is designed for general wellness and educational fitness planning. It does not provide medical diagnoses, treatment prescriptions, or clinical therapy. Always consult a licensed healthcare provider before beginning strenuous workout routines or restrictive dietary regimens.
          </p>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="shrink-0 py-14 bg-white text-center">
        <div className="max-w-2xl mx-auto px-4 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Build sustainable fitness habits today.
          </h2>
          <p className="text-slate-600 text-sm">
            Experience AI-driven diet and fitness guidance customized precisely to your routine and goals.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="shrink-0 mt-auto py-6 bg-white border-t border-slate-200 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Activity className="w-3.5 h-3.5 text-brand-600" />
            <span>FitGenie AI</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            AI-Powered Personal Diet, Fitness & Wellness Platform
          </p>
        </div>
      </footer>
    </div>
  );
};
