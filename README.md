# FitGenie AI 🧞‍♂️
### AI-Powered Personalized Diet, Fitness & Wellness Assistant

FitGenie AI is a production-grade, full-stack personal wellness application that delivers intelligent nutrition planning, adaptive workout routines, profile-aware conversational AI assistance with voice speech-to-text (STT) and text-to-speech (TTS), progress analytics, and downloadable PDF reports.

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [Architecture & Folder Structure](#4-architecture--folder-structure)
5. [Installation & Setup](#5-installation--setup)
6. [Environment Variables](#6-environment-variables)
7. [Running the Application](#7-running-the-application)
8. [Demo Account Credentials](#8-demo-account-credentials)
9. [AI & Voice Configuration](#9-ai--voice-configuration)
10. [PDF Reports](#10-pdf-reports)
11. [Testing & Quality Assurance](#11-testing--quality-assurance)
12. [Deployment Guide](#12-deployment-guide)
13. [Adding & Pushing to GitHub](#13-adding--pushing-to-github)
14. [Medical & Safety Disclaimer](#14-medical--safety-disclaimer)

---

## 1. Project Overview

FitGenie AI solves the problem of generic, one-size-fits-all fitness advice by combining scientific physiological calculations with profile-aware AI:
- Calculates **Body Mass Index (BMI)** and Mifflin-St Jeor **Basal Metabolic Rate (BMR)**.
- Estimates safe, personalized **daily calorie & macronutrient targets** based on biological metrics and physical goals.
- Recommends tailored meal schedules for **Vegetarian**, **Vegan**, **Non-Vegetarian**, and **Eggetarian** diets with healthy alternatives.
- Formulates adaptive training routines for **Home**, **Gym**, or **Outdoor** settings.
- Features a **voice-activated conversational AI assistant** that understands individual profile context.
- Generates publication-quality **PDF wellness reports**.

---

## 2. Key Features

- **8-Step Interactive Fitness Assessment**: Captures age, gender, height, weight, activity level, fitness goal, diet preference, workout preference, and available time.
- **Dynamic SaaS Dashboard**: Overview cards for BMI, Caloric Target, Weight Delta, and Weekly Goal; today's meals; today's workout; interactive daily habit trackers (water, steps, sleep, workout completion); and weight trend visualization.
- **Rule-Based Recommendation Engines**:
  - *DietRecommendationService*: Distributes daily calories across Breakfast (25%), Morning Snack (10%), Lunch (35%), Evening Snack (10%), and Dinner (20%) with exact macros (Protein, Carbs, Fats) and alternatives.
  - *WorkoutRecommendationService*: Generates specific movements with sets, reps, rest periods, difficulty levels, and form instructions.
  - *Weekly Schedule*: Adaptive 7-day training split (Upper, Lower, Active Recovery, Full Body, Cardio/HIIT, Outdoor, Rest).
- **Conversational AI Assistant**:
  - Profile-aware system prompt injecting user anthropometrics and goal metrics into every answer.
  - Development fallback engine (`USE_MOCK_AI=true`) ensuring 100% offline runnable functionality without paid keys.
  - Support for OpenAI / Gemini-compatible LLM endpoints.
- **Voice Capabilities**:
  - Browser **Web Speech API** for real-time speech-to-text recognition with visual pulse waveforms.
  - Browser **SpeechSynthesis API** for reading AI responses aloud with play/stop controls.
- **Weight & Habit Tracking**:
  - Milestone logging with interactive **Recharts** area charts.
  - Daily habit trackers (8 glasses of water, 10k steps, sleep hours, workout completed) with celebrations.
- **Downloadable PDF Reports**:
  - Built with Python **ReportLab**, producing structured documents with client profiles, calculated energy expenditure, meal protocols, workout tables, and safety disclaimers.

---

## 3. Technology Stack

### Frontend
- **Framework**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS (neutral surfaces, sleek `#10b981` emerald brand accents, Inter typography)
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **Routing**: React Router DOM (v7)
- **HTTP Client**: Axios
- **Animations & Effects**: Canvas Confetti, Tailwind CSS keyframes

### Backend
- **Framework**: Python 3.9+, FastAPI, Uvicorn
- **ORM & Database**: SQLAlchemy 2.0, SQLite (PostgreSQL compatible)
- **Authentication**: JWT (JSON Web Tokens via `python-jose`), bcrypt password hashing (`passlib`)
- **Validation**: Pydantic V2 with `ConfigDict`
- **PDF Generation**: ReportLab
- **Testing**: Pytest, HTTPX TestClient

---

## 4. Architecture & Folder Structure

```text
fitgenie-ai/
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI route handlers (auth, profile, dashboard, recommendations, progress, chat, reports)
│   │   ├── core/            # Config, security (JWT, hashing), constants
│   │   ├── models/          # SQLAlchemy database models
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── services/        # Calculations, diet/workout engines, AI provider, PDF generator, seed data
│   │   ├── database.py      # SQLAlchemy session & SQLite engine setup
│   │   └── main.py          # FastAPI application entrypoint with CORS & startup seed
│   ├── reports/             # Generated PDF reports directory
│   ├── tests/               # Pytest automated test suite
│   ├── requirements.txt     # Python backend dependencies
│   ├── .env.example         # Backend environment template
│   └── .env                 # Local backend environment file
│
├── frontend/
│   ├── src/
│   │   ├── components/      # UI components (MetricCard, MealCard, WorkoutCard, HabitTracker, VoiceButton, etc.)
│   │   ├── context/         # AuthContext & VoiceContext
│   │   ├── pages/           # Landing, Login, Register, Onboarding, Dashboard, Diet, Workout, Progress, Chat, Reports, Settings
│   │   ├── services/        # Axios API client
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx          # Router configuration
│   │   ├── main.tsx         # Entrypoint
│   │   └── index.css        # Tailwind base and custom animations
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── AGENTS.md                # Project specification
├── README.md                # Complete documentation
└── .gitignore
```

---

## 5. Installation & Setup

### Prerequisites
- **Node.js**: v18+ (tested on v24.12.0)
- **Python**: v3.9+ (tested on v3.9.6)
- **Git**

### 1. Clone & Navigate
```bash
git clone <repository-url>
cd prj
```

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cd ..
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cd ..
```

---

## 6. Environment Variables

Create `backend/.env` (pre-configured by default):

```env
PROJECT_NAME=FitGenie AI
DATABASE_URL=sqlite:///./fitgenie.db
JWT_SECRET_KEY=fitgenie-super-secret-key-change-in-production-2026
USE_MOCK_AI=true
AI_API_KEY=
AI_MODEL=gpt-4o-mini
AI_BASE_URL=https://api.openai.com/v1
FRONTEND_URL=http://localhost:5173
```

---

## 7. Running the Application

### Option A: Run Backend & Frontend in Two Terminals

**Terminal 1 — Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```
Backend API will run at `http://localhost:8000`.
Interactive Swagger docs available at `http://localhost:8000/docs`.

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Frontend web application will run at `http://localhost:5173`.

---

## 8. Demo Account Credentials

For instant demonstration, the backend automatically provisions a pre-populated demo account upon startup:

- **Email**: `demo@fitgenie.ai`
- **Password**: `password123`

You can also click the **"⚡ One-Click Demo Account"** button directly on the login page to sign in immediately without typing.

---

## 9. AI & Voice Configuration

### AI Provider Abstraction
FitGenie AI includes a dual-mode AI engine:
1. **Mock / Offline Mode (`USE_MOCK_AI=true`)**:
   Generates intelligent, context-aware answers calibrated to the active user's weight, dietary restrictions, calorie target, and current workout preferences. Requires no internet or paid API keys.
2. **Live LLM Mode (`USE_MOCK_AI=false`)**:
   Set `AI_API_KEY=your_key_here` in `backend/.env` to route through OpenAI or any OpenAI-compatible endpoint.

### Voice Interaction
- **Speech-to-Text**: Click the microphone icon inside the AI Assistant page. Speak naturally into your microphone; the Web Speech API transcribes speech into the input field and sends it to the AI.
- **Text-to-Speech**: Click the "Speak" button on any assistant message to listen to the response. Enable "Auto-Read AI Responses" in Settings to automatically speak incoming messages.

---

## 10. PDF Reports

1. Navigate to **Fitness Reports** in the sidebar.
2. Click **Generate New Report**.
3. The backend compiles your profile anthropometrics, BMI/BMR metrics, daily meals, workout protocol, and safety notices into a styled PDF.
4. Click **Download** to save the PDF directly to your device.

---

## 11. Testing & Quality Assurance

### Run Backend Pytest Suite:
```bash
cd backend
PYTHONPATH=. venv/bin/pytest tests
```
*All 11 unit and integration tests pass cleanly (Auth, BMI/BMR Calculations, Diet Engine, Workout Engine, AI Provider, and PDF Generation).*

### Run Frontend Build Check:
```bash
cd frontend
npm run build
```
*Vite & TypeScript compiler verify 0 errors.*

---

---

## 12. Deployment Guide

FitGenie AI is architected for seamless cloud and containerized deployment.

### Option A: Docker Compose (Unified Containerization)
Run the entire production stack locally or on any cloud VPS (AWS EC2, DigitalOcean, Hetzner) with a single command:

```bash
# 1. Clone repository
git clone https://github.com/your-username/fitgenie-ai.git
cd fitgenie-ai

# 2. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env to include your AI keys (optional, or leave USE_MOCK_AI=true)

# 3. Build and launch containers
docker compose up --build -d
```
- Frontend: `http://localhost` (Port 80 via Nginx reverse proxy)
- Backend API: `http://localhost:8000/api`
- Interactive Swagger Docs: `http://localhost:8000/docs`

---

### Option B: Render (1-Click Blueprint)
The repository includes a ready-to-use [`render.yaml`](render.yaml) specification:

1. Push your repository to GitHub.
2. Sign in to [Render](https://render.com).
3. Click **New +** → **Blueprint**.
4. Connect your GitHub repository. Render will automatically detect `render.yaml` and provision:
   - **`fitgenie-backend`**: Python FastAPI Web Service.
   - **`fitgenie-frontend`**: Static Site with SPA client-side routing.
5. In the Render dashboard, set your secrets under Environment Variables:
   - `AI_API_KEY`: Your primary OpenRouter / OpenAI API key.
   - `AI_API_KEY_SECONDARY`: Optional secondary failover key.
   - `JWT_SECRET_KEY`: Automatically generated or custom 64-char string.

---

### Option C: Vercel (Frontend) + Railway / Render (Backend)

#### Frontend on Vercel:
1. Import `frontend/` into [Vercel](https://vercel.com).
2. Set Framework Preset to **Vite**.
3. Set Environment Variable:
   - `VITE_API_BASE_URL` = `https://your-backend-api.com/api`
4. Deploy! SPA routing is automatically supported via [`frontend/vercel.json`](frontend/vercel.json).

#### Backend on Railway:
1. Import `backend/` into [Railway](https://railway.app).
2. Set Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
3. Add Environment Variables: `DATABASE_URL`, `JWT_SECRET_KEY`, `AI_API_KEY`, `FRONTEND_URL`.

---

## 13. Adding & Pushing to GitHub

Follow these steps to push your local codebase to a new GitHub repository:

```bash
# 1. Initialize git (if not already initialized)
git init

# 2. Stage all production files (.env and secret files are automatically excluded by .gitignore)
git add .

# 3. Create your initial commit
git commit -m "feat: complete FitGenie AI application with SaaS redesign, multi-key AI failover, and settings suite"

# 4. Create a new repository on GitHub (https://github.com/new) named "fitgenie-ai"

# 5. Link your local repository to GitHub
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/fitgenie-ai.git

# 6. Set default branch to main and push
git branch -M main
git push -u origin main
```

> **Security Note**: Your `.gitignore` is pre-configured to strictly exclude all `.env` files, SQLite database files (`*.db`), generated PDFs, and virtual environments. Never remove `.env` from `.gitignore`.

---

## 14. Medical & Safety Disclaimer

FitGenie AI is intended solely for general wellness, fitness, and nutritional education. It is **not** a medical diagnosis tool, treatment prescription engine, or substitute for professional healthcare guidance. Always consult a physician or qualified medical professional before starting any intensive diet or physical exercise program.

