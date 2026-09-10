import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Loader2,
  Activity
} from 'lucide-react';
import { profileApi, recommendationsApi } from '../services/api';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    age: 24,
    gender: 'Male',
    height: 172,
    weight: 70,
    activity_level: 'Moderately Active',
    fitness_goal: 'Lose Weight',
    diet_preference: 'Vegetarian',
    workout_preference: 'Home',
    fitness_level: 'Beginner',
    available_time: '30 minutes',
  });

  useEffect(() => {
    profileApi.getProfile()
      .then((res) => {
        if (res.data) {
          setFormData({
            age: res.data.age || 24,
            gender: res.data.gender || 'Male',
            height: res.data.height || 172,
            weight: res.data.weight || 70,
            activity_level: res.data.activity_level || 'Moderately Active',
            fitness_goal: res.data.fitness_goal || 'Lose Weight',
            diet_preference: res.data.diet_preference || 'Vegetarian',
            workout_preference: res.data.workout_preference || 'Home',
            fitness_level: res.data.fitness_level || 'Beginner',
            available_time: res.data.available_time || '30 minutes',
          });
        }
      })
      .catch(() => {});
  }, []);

  const totalSteps = 6;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      await profileApi.saveProfile(formData);
      try {
        await recommendationsApi.generateDiet();
        await recommendationsApi.generateWorkout();
      } catch (e) {}

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to calibrate fitness profile. Please check all fields.");
      setLoading(false);
    }
  };

  const stepsList = [
    "Demographics",
    "Measurements",
    "Activity",
    "Goal",
    "Nutrition",
    "Training"
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center py-6 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 text-slate-700 rounded-full text-xs font-semibold mb-3 shadow-2xs">
            <Activity className="w-3.5 h-3.5 text-brand-600 stroke-[2]" />
            <span>Fitness Profile Assessment</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Personalize Your Protocol
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Step {step} of {totalSteps} — {stepsList[step - 1]}
          </p>

          {/* Stepper Progression */}
          <div className="flex items-center justify-center gap-1 sm:gap-2 mt-4 sm:mt-5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className="flex items-center">
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-[11px] sm:text-xs font-bold flex items-center justify-center border transition-all ${
                    step === i + 1
                      ? 'bg-brand-600 border-brand-600 text-white shadow-2xs'
                      : step > i + 1
                      ? 'bg-emerald-50 border-brand-600 text-brand-700'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {step > i + 1 ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : i + 1}
                </div>
                {i < totalSteps - 1 && (
                  <div
                    className={`w-3 sm:w-8 h-0.5 mx-0.5 sm:mx-1 transition-colors ${
                      step > i + 1 ? 'bg-brand-600' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Wizard Form Card */}
        <div className="bg-white rounded-2xl p-4 sm:p-8 border border-slate-200/90 shadow-card">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 mb-5">
              {error}
            </div>
          )}

          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Demographic Information</h3>
                <p className="text-xs text-slate-500">Required for basal metabolic rate (BMR) estimation.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Age (Years)</label>
                <input
                  type="number"
                  min="14"
                  max="95"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Biological Sex</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Male', 'Female', 'Other'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender: g })}
                      className={`h-11 rounded-xl text-xs font-semibold border transition-all ${
                        formData.gender === g
                          ? 'border-brand-600 bg-emerald-50 text-emerald-800 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Body Measurements */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Body Measurements</h3>
                <p className="text-xs text-slate-500">Used for calculating BMI and safe deficit boundaries.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  min="100"
                  max="250"
                  required
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  placeholder="Height in centimeters"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Current Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="30"
                  max="300"
                  required
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  placeholder="Weight in kilograms"
                />
              </div>
            </div>
          )}

          {/* Step 3: Activity Level */}
          {step === 3 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Daily Physical Activity Level</h3>
                <p className="text-xs text-slate-500">Calibrates total daily energy expenditure (TDEE).</p>
              </div>

              {[
                { title: 'Sedentary', desc: 'Little to no exercise, desk occupation' },
                { title: 'Lightly Active', desc: 'Light exercise or active movement 1-3 days/week' },
                { title: 'Moderately Active', desc: 'Moderate physical training 3-5 days/week' },
                { title: 'Very Active', desc: 'Intensive exercise 6-7 days/week' },
                { title: 'Extremely Active', desc: 'Very heavy physical work or multi-daily training' },
              ].map((act) => (
                <button
                  key={act.title}
                  type="button"
                  onClick={() => setFormData({ ...formData, activity_level: act.title })}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                    formData.activity_level === act.title
                      ? 'border-brand-600 bg-emerald-50 text-emerald-900 shadow-2xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div>
                    <span className="font-bold text-xs block">{act.title}</span>
                    <span className="text-[11px] text-slate-500">{act.desc}</span>
                  </div>
                  {formData.activity_level === act.title && (
                    <Check className="w-4 h-4 text-brand-600 stroke-[2.5]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Fitness Goal */}
          {step === 4 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Primary Fitness Goal</h3>
                <p className="text-xs text-slate-500">Determines calorie surplus, deficit, or maintenance.</p>
              </div>

              {[
                { title: 'Lose Weight', desc: 'Controlled deficit for gradual fat reduction' },
                { title: 'Maintain Weight', desc: 'Caloric balance with functional health maintenance' },
                { title: 'Build Muscle', desc: 'Moderate caloric surplus paired with progressive resistance' },
                { title: 'Improve Fitness', desc: 'Endurance, stamina, and cardiovascular efficiency' },
                { title: 'Improve General Wellness', desc: 'Daily habit consistency and balanced energy' },
              ].map((g) => (
                <button
                  key={g.title}
                  type="button"
                  onClick={() => setFormData({ ...formData, fitness_goal: g.title })}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                    formData.fitness_goal === g.title
                      ? 'border-brand-600 bg-emerald-50 text-emerald-900 shadow-2xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div>
                    <span className="font-bold text-xs block">{g.title}</span>
                    <span className="text-[11px] text-slate-500">{g.desc}</span>
                  </div>
                  {formData.fitness_goal === g.title && (
                    <Check className="w-4 h-4 text-brand-600 stroke-[2.5]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 5: Dietary Preference */}
          {step === 5 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Dietary Preference</h3>
                <p className="text-xs text-slate-500">Meal generation will filter according to your diet.</p>
              </div>

              {[
                { title: 'Vegetarian', desc: 'Plant-based with dairy products (paneer, curd, milk, legumes)' },
                { title: 'Vegan', desc: '100% plant-based (tofu, legumes, soy, grains, nuts, seeds)' },
                { title: 'Non-Vegetarian', desc: 'Whole food diet including poultry, fish, eggs, and dairy' },
                { title: 'Eggetarian', desc: 'Vegetarian diet supplemented with whole eggs and whites' },
                { title: 'Other', desc: 'Balanced flexible nutrition' },
              ].map((d) => (
                <button
                  key={d.title}
                  type="button"
                  onClick={() => setFormData({ ...formData, diet_preference: d.title })}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                    formData.diet_preference === d.title
                      ? 'border-brand-600 bg-emerald-50 text-emerald-900 shadow-2xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div>
                    <span className="font-bold text-xs block">{d.title}</span>
                    <span className="text-[11px] text-slate-500">{d.desc}</span>
                  </div>
                  {formData.diet_preference === d.title && (
                    <Check className="w-4 h-4 text-brand-600 stroke-[2.5]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 6: Training Environment & Duration */}
          {step === 6 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Training Environment & Time</h3>
                <p className="text-xs text-slate-500">Calibrates equipment availability and session density.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Workout Location</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Home', 'Gym', 'Outdoor', 'Mixed'].map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setFormData({ ...formData, workout_preference: loc })}
                      className={`h-11 rounded-xl text-xs font-semibold border transition-all ${
                        formData.workout_preference === loc
                          ? 'border-brand-600 bg-emerald-50 text-emerald-900 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Experience Level</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFormData({ ...formData, fitness_level: lvl })}
                      className={`h-11 rounded-xl text-xs font-semibold border transition-all ${
                        formData.fitness_level === lvl
                          ? 'border-brand-600 bg-emerald-50 text-emerald-900 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">Available Daily Time</label>
                <select
                  value={formData.available_time}
                  onChange={(e) => setFormData({ ...formData, available_time: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                >
                  <option value="15 minutes">15 minutes (Circuit)</option>
                  <option value="30 minutes">30 minutes (Standard)</option>
                  <option value="45 minutes">45 minutes (Comprehensive)</option>
                  <option value="60 minutes">60 minutes (Complete)</option>
                  <option value="90+ minutes">90+ minutes (Athletic)</option>
                </select>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            ) : <div />}

            <button
              type="button"
              onClick={handleNext}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Calibrating...</span>
                </>
              ) : step === totalSteps ? (
                <>
                  <span>Save & Generate Plans</span>
                  <Check className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
