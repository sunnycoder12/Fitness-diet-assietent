import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mic, 
  Save, 
  Check, 
  LogOut, 
  Loader2,
  Bell,
  ShieldCheck,
  KeyRound,
  Download,
  Trash2,
  Volume2,
  Sparkles,
  AlertCircle,
  Activity,
  Flame,
  Lock
} from 'lucide-react';
import { profileApi, authApi, chatApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useVoice } from '../context/VoiceContext';
import type { FitnessProfile } from '../types';

type TabType = 'profile' | 'account' | 'voice' | 'notifications' | 'privacy';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { isVoiceEnabled, setIsVoiceEnabled, autoSpeak, setAutoSpeak, speak } = useVoice();

  const [activeTab, setActiveTab] = useState<TabType>('profile');

  // Profile State
  const [profile, setProfile] = useState<FitnessProfile>({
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

  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Account State
  const [displayName, setDisplayName] = useState<string>(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [savingAccount, setSavingAccount] = useState<boolean>(false);
  const [accountSuccess, setAccountSuccess] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);

  // Notifications State (persisted in localStorage)
  const [notifications, setNotifications] = useState({
    workoutReminder: true,
    workoutTime: '07:00',
    mealReminder: true,
    waterAlerts: true,
    weeklyReportEmail: true,
  });
  const [notificationSuccess, setNotificationSuccess] = useState<string | null>(null);

  // Privacy State
  const [exportingData, setExportingData] = useState<boolean>(false);
  const [clearingChat, setClearingChat] = useState<boolean>(false);
  const [privacySuccess, setPrivacySuccess] = useState<string | null>(null);
  const [privacyError, setPrivacyError] = useState<string | null>(null);

  useEffect(() => {
    // Load profile
    profileApi.getProfile()
      .then((res) => {
        if (res.data) {
          setProfile(res.data);
        }
      })
      .catch((err) => console.error(err));

    // Load user name
    if (user?.name) {
      setDisplayName(user.name);
    }

    // Load notifications from localStorage
    try {
      const savedNotifs = localStorage.getItem('fitgenie_notifications');
      if (savedNotifs) {
        setNotifications(JSON.parse(savedNotifs));
      }
    } catch (e) {}
  }, [user]);

  // Live Anthropometrics Calculations
  const calcBMI = () => {
    if (!profile.height || !profile.weight) return { bmi: 0, category: 'N/A' };
    const hM = profile.height / 100;
    const val = Number((profile.weight / (hM * hM)).toFixed(1));
    let cat = 'Normal range';
    if (val < 18.5) cat = 'Underweight';
    else if (val >= 25 && val < 30) cat = 'Overweight';
    else if (val >= 30) cat = 'Obesity';
    return { bmi: val, category: cat };
  };

  const calcBMR = () => {
    if (!profile.height || !profile.weight || !profile.age) return 0;
    if (profile.gender === 'Male') {
      return Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5);
    } else if (profile.gender === 'Female') {
      return Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161);
    }
    return Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 78);
  };

  const calcTDEE = () => {
    const bmr = calcBMR();
    const mults: Record<string, number> = {
      'Sedentary': 1.2,
      'Lightly Active': 1.375,
      'Moderately Active': 1.55,
      'Very Active': 1.725,
      'Extremely Active': 1.9,
    };
    const factor = mults[profile.activity_level] || 1.55;
    return Math.round(bmr * factor);
  };

  const { bmi, category } = calcBMI();
  const bmr = calcBMR();
  const tdee = calcTDEE();

  // Handlers
  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      await profileApi.updateProfile(profile);
      setProfileSuccess("Anthropometric parameters and fitness goals successfully saved!");
      setTimeout(() => setProfileSuccess(null), 3500);
    } catch (err: any) {
      setProfileError(err.response?.data?.detail || "Failed to update profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAccountUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountError(null);
    setAccountSuccess(null);

    if (newPassword && newPassword !== confirmPassword) {
      setAccountError("New passwords do not match. Please ensure both passwords match.");
      setSavingAccount(false);
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setAccountError("New password must be at least 6 characters long.");
      setSavingAccount(false);
      return;
    }

    try {
      const payload: { name?: string; current_password?: string; new_password?: string } = {};
      if (displayName.trim() && displayName !== user?.name) {
        payload.name = displayName.trim();
      }
      if (newPassword) {
        payload.current_password = currentPassword;
        payload.new_password = newPassword;
      }

      if (Object.keys(payload).length === 0) {
        setAccountSuccess("No changes detected.");
        setSavingAccount(false);
        return;
      }

      await authApi.updateAccount(payload);
      setAccountSuccess("Account security details successfully updated!");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setAccountSuccess(null), 3500);
    } catch (err: any) {
      setAccountError(err.response?.data?.detail || "Failed to update account settings.");
    } finally {
      setSavingAccount(false);
    }
  };

  const handleSaveNotifications = () => {
    try {
      localStorage.setItem('fitgenie_notifications', JSON.stringify(notifications));
      setNotificationSuccess("Notification schedules and reminder preferences saved!");
      setTimeout(() => setNotificationSuccess(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportData = async () => {
    setExportingData(true);
    setPrivacyError(null);
    try {
      const res = await authApi.exportData();
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitgenie_health_data_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setPrivacySuccess("Complete health and fitness profile exported as JSON.");
      setTimeout(() => setPrivacySuccess(null), 4000);
    } catch (err) {
      setPrivacyError("Failed to export fitness data. Please try again.");
    } finally {
      setExportingData(false);
    }
  };

  const handleClearChatHistory = async () => {
    if (!window.confirm("Are you sure you want to clear your AI assistant conversation history? This cannot be undone.")) {
      return;
    }
    setClearingChat(true);
    setPrivacyError(null);
    try {
      const sessionsRes = await chatApi.getSessions();
      for (const s of sessionsRes.data) {
        await chatApi.deleteSession(s.id);
      }
      setPrivacySuccess("All AI chat histories have been safely cleared.");
      setTimeout(() => setPrivacySuccess(null), 4000);
    } catch (err) {
      setPrivacyError("Failed to clear chat sessions.");
    } finally {
      setClearingChat(false);
    }
  };

  const handleTestVoice = () => {
    speak("Hello! I am FitGenie AI, your personalized nutrition and fitness assistant.");
  };

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            System & Personalization
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Application Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your fitness parameters, account security, voice assistant preferences, and privacy controls.
        </p>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center gap-2 mt-4 sm:mt-5 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            <User className="w-3.5 h-3.5 stroke-[2]" />
            <span>Profile & Body</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer ${
              activeTab === 'account'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 stroke-[2]" />
            <span>Account Security</span>
          </button>

          <button
            onClick={() => setActiveTab('voice')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            <Mic className="w-3.5 h-3.5 stroke-[2]" />
            <span>Voice & Audio</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            <Bell className="w-3.5 h-3.5 stroke-[2]" />
            <span>Reminders</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            <Lock className="w-3.5 h-3.5 stroke-[2]" />
            <span>Privacy & Data</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PROFILE SETTINGS */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {profileSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-emerald-800 animate-fade-in">
              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{profileError}</span>
            </div>
          )}

          {/* Live Metric Preview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-brand-700 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated BMI</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-slate-900">{bmi}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {category}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated BMR</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-slate-900">{bmr}</span>
                  <span className="text-[11px] text-slate-500">kcal/day</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Maintenance TDEE</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-slate-900">{tdee}</span>
                  <span className="text-[11px] text-slate-500">kcal/day</span>
                </div>
              </div>
            </div>
          </div>

          {/* Anthropometrics Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-brand-600">
                <User className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Anthropometric Parameters</h3>
                <p className="text-[11px] text-slate-400">Calibrates daily caloric targets, meal plans, and workout intensity</p>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Age</label>
                  <input
                    type="number"
                    min="10"
                    max="120"
                    required
                    value={profile.age}
                    onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Gender</label>
                  <select
                    value={profile.gender}
                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Height (cm)</label>
                  <input
                    type="number"
                    min="50"
                    max="280"
                    required
                    value={profile.height}
                    onChange={(e) => setProfile({ ...profile, height: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="20"
                    max="350"
                    required
                    value={profile.weight}
                    onChange={(e) => setProfile({ ...profile, weight: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Activity Level</label>
                  <select
                    value={profile.activity_level}
                    onChange={(e) => setProfile({ ...profile, activity_level: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Sedentary">Sedentary (Desk Job)</option>
                    <option value="Lightly Active">Lightly Active (1-3 days/wk)</option>
                    <option value="Moderately Active">Moderately Active (3-5 days/wk)</option>
                    <option value="Very Active">Very Active (6-7 days/wk)</option>
                    <option value="Extremely Active">Extremely Active (Athletic/Physical job)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Primary Fitness Goal</label>
                  <select
                    value={profile.fitness_goal}
                    onChange={(e) => setProfile({ ...profile, fitness_goal: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Lose Weight">Lose Weight</option>
                    <option value="Maintain Weight">Maintain Weight</option>
                    <option value="Build Muscle">Build Muscle</option>
                    <option value="Improve Fitness">Improve Fitness</option>
                    <option value="Improve General Wellness">Improve General Wellness</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Dietary Preference</label>
                  <select
                    value={profile.diet_preference}
                    onChange={(e) => setProfile({ ...profile, diet_preference: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Workout Location</label>
                  <select
                    value={profile.workout_preference}
                    onChange={(e) => setProfile({ ...profile, workout_preference: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Home">Home Training</option>
                    <option value="Gym">Gym Facility</option>
                    <option value="Outdoor">Outdoor Training</option>
                    <option value="Mixed">Mixed (Home & Gym)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Experience Level</label>
                  <select
                    value={profile.fitness_level}
                    onChange={(e) => setProfile({ ...profile, fitness_level: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="Beginner">Beginner (0-6 months)</option>
                    <option value="Intermediate">Intermediate (6-24 months)</option>
                    <option value="Advanced">Advanced (2+ years)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Daily Available Time</label>
                  <select
                    value={profile.available_time}
                    onChange={(e) => setProfile({ ...profile, available_time: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                  >
                    <option value="15 minutes">15 minutes</option>
                    <option value="30 minutes">30 minutes</option>
                    <option value="45 minutes">45 minutes</option>
                    <option value="60 minutes">60 minutes</option>
                    <option value="90+ minutes">90+ minutes</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Parameters...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 stroke-[2]" />
                      <span>Save Parameters</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ACCOUNT SECURITY */}
      {/* ========================================================================= */}
      {activeTab === 'account' && (
        <div className="space-y-6">
          {accountSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
              <span>{accountSuccess}</span>
            </div>
          )}

          {accountError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{accountError}</span>
            </div>
          )}

          {/* User Identification Summary */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{user?.name}</h3>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 mt-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Verified Account
                </span>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-slate-100 sm:pl-6 text-xs text-slate-500">
              <span className="block text-[11px] text-slate-400">Account ID</span>
              <span className="font-mono font-semibold text-slate-800">USR-{user?.id || 1}</span>
            </div>
          </div>

          {/* Account Modification Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                <KeyRound className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Credentials & Security</h3>
                <p className="text-[11px] text-slate-400">Update display name or replace your account password</p>
              </div>
            </div>

            <form onSubmit={handleAccountUpdate} className="space-y-4 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">Change Password</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Current Password</label>
                    <input
                      type="password"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">New Password</label>
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1.5">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:bg-white focus:border-brand-600 h-11"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingAccount}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                >
                  {savingAccount ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Account...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 stroke-[2]" />
                      <span>Update Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: VOICE & AUDIO */}
      {/* ========================================================================= */}
      {activeTab === 'voice' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                <Mic className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Voice Assistant Settings</h3>
                <p className="text-[11px] text-slate-400">Configure Web Speech recognition and automated text-to-speech audio</p>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Voice Input (Microphone)</span>
                  <span className="text-[11px] text-slate-500">Enable speech recognition to speak directly to the AI Assistant</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isVoiceEnabled ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isVoiceEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Auto-Read AI Responses</span>
                  <span className="text-[11px] text-slate-500">Automatically speak incoming answers aloud via SpeechSynthesis</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoSpeak(!autoSpeak)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoSpeak ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoSpeak ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Test Speech Output</span>
                  <span className="text-[11px] text-slate-500">Listen to a sample audio response using your browser voice engine</span>
                </div>
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 stroke-[2]" />
                  <span>Play Test Audio</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: NOTIFICATIONS & REMINDERS */}
      {/* ========================================================================= */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          {notificationSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
              <span>{notificationSuccess}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                <Bell className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Health Habit Reminders</h3>
                <p className="text-[11px] text-slate-400">Configure notifications to keep your consistency on track</p>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Daily Workout Notification</span>
                  <span className="text-[11px] text-slate-500">Schedule daily prompt for today's recommended training session</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="time"
                    value={notifications.workoutTime}
                    onChange={(e) => setNotifications({ ...notifications, workoutTime: e.target.value })}
                    className="text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setNotifications({ ...notifications, workoutReminder: !notifications.workoutReminder })}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      notifications.workoutReminder ? 'bg-brand-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        notifications.workoutReminder ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Meal & Nutrition Logging Prompt</span>
                  <span className="text-[11px] text-slate-500">Reminders after breakfast, lunch, and dinner intervals</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, mealReminder: !notifications.mealReminder })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    notifications.mealReminder ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifications.mealReminder ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Hydration Reminders</span>
                  <span className="text-[11px] text-slate-500">Periodic reminder every 2 hours to reach 8 daily water glasses</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, waterAlerts: !notifications.waterAlerts })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    notifications.waterAlerts ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifications.waterAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Weekly Progress Digest</span>
                  <span className="text-[11px] text-slate-500">Sunday evening summary alert with PDF report compile reminder</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, weeklyReportEmail: !notifications.weeklyReportEmail })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    notifications.weeklyReportEmail ? 'bg-brand-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      notifications.weeklyReportEmail ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSaveNotifications}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition cursor-pointer"
              >
                <Save className="w-4 h-4 stroke-[2]" />
                <span>Save Notification Settings</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: PRIVACY & DATA EXPORT */}
      {/* ========================================================================= */}
      {activeTab === 'privacy' && (
        <div className="space-y-6">
          {privacySuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
              <span>{privacySuccess}</span>
            </div>
          )}

          {privacyError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{privacyError}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                <Lock className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Health Data Privacy & Portability</h3>
                <p className="text-[11px] text-slate-400">Download your personal logs or wipe stored assistant history</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              FitGenie AI uses your anthropometrics and lifestyle preferences strictly to calculate nutritional estimates and adaptive workout routines. Your personal data is never sold, shared with third parties, or used for automated medical diagnosis.
            </p>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-900 block">Export Personal Health Data</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Export all your anthropometric metrics, recorded daily habits, and generated plans in standard JSON format.
                </p>
                <button
                  type="button"
                  onClick={handleExportData}
                  disabled={exportingData}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                >
                  {exportingData ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Exporting JSON...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Download JSON Export</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 bg-red-50/50 rounded-xl border border-red-200/70 space-y-2">
                <span className="text-xs font-bold text-red-900 block">Clear AI Chat History</span>
                <p className="text-[11px] text-red-700 leading-relaxed">
                  Permanently delete all previous conversational logs and assistant transcripts from the database.
                </p>
                <button
                  type="button"
                  onClick={handleClearChatHistory}
                  disabled={clearingChat}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition disabled:opacity-50 cursor-pointer"
                >
                  {clearingChat ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Wiping Chats...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Clear Conversations</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* GLOBAL SESSION / SIGN OUT FOOTER */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Active Session</span>
          <span className="text-xs font-bold text-slate-900">{user?.email}</span>
        </div>

        <button
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 text-xs font-semibold rounded-xl border border-slate-200 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 stroke-[2]" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

