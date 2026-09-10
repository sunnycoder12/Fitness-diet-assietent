import axios from 'axios';
import { 
  User, FitnessProfile, DietPlan, WorkoutPlan, 
  WeeklyDaySchedule, ProgressEntry, ChatSession, 
  ReportItem, DashboardSummary 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fitgenie_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and trigger logout redirect if not on public routes
      const path = window.location.pathname;
      if (path !== '/' && path !== '/login' && path !== '/register') {
        localStorage.removeItem('fitgenie_token');
        localStorage.removeItem('fitgenie_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<{ access_token: string; user: User }>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ access_token: string; user: User }>('/auth/login', data),
  getMe: () => api.get<User>('/auth/me'),
  updateAccount: (data: { name?: string; current_password?: string; new_password?: string }) =>
    api.put<User>('/auth/account', data),
  exportData: () => api.get<any>('/auth/export-data'),
};

// Profile API
export const profileApi = {
  getProfile: () => api.get<FitnessProfile>('/profile'),
  saveProfile: (data: FitnessProfile) => api.post<FitnessProfile>('/profile', data),
  updateProfile: (data: Partial<FitnessProfile>) => api.put<FitnessProfile>('/profile', data),
};

// Dashboard API
export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>('/dashboard'),
};

// Recommendations API
export const recommendationsApi = {
  getDiet: () => api.get<DietPlan>('/recommendations/diet'),
  generateDiet: (data: { calorie_target?: number; diet_preference?: string; goal?: string } = {}) =>
    api.post<DietPlan>('/recommendations/diet', data),
  getWorkout: () => api.get<WorkoutPlan>('/recommendations/workout'),
  generateWorkout: (data: { duration?: string; workout_preference?: string; fitness_level?: string; goal?: string } = {}) =>
    api.post<WorkoutPlan>('/recommendations/workout', data),
  getWeeklyWorkout: () => api.get<WeeklyDaySchedule[]>('/recommendations/weekly-workout'),
};

// Progress API
export const progressApi = {
  getHistory: () => api.get<ProgressEntry[]>('/progress'),
  record: (data: Partial<ProgressEntry>) => api.post<ProgressEntry>('/progress', data),
};

// Chat API
export const chatApi = {
  sendMessage: (message: string, sessionId?: number) =>
    api.post<{ session_id: number; response: string; message_id: number }>('/chat', {
      message,
      session_id: sessionId,
    }),
  getSessions: () => api.get<ChatSession[]>('/chat/sessions'),
  getSession: (sessionId: number) => api.get<ChatSession>(`/chat/sessions/${sessionId}`),
  deleteSession: (sessionId: number) => api.delete(`/chat/sessions/${sessionId}`),
};

// Reports API
export const reportsApi = {
  generate: (title?: string) =>
    api.post<ReportItem>('/reports/generate', { title: title || 'Personalized Fitness Report' }),
  getList: () => api.get<ReportItem[]>('/reports'),
  getDownloadUrl: (reportId: number) => `${API_BASE_URL}/reports/${reportId}/download`,
  download: (reportId: number) =>
    api.get(`/reports/${reportId}/download`, { responseType: 'blob' }),
};
