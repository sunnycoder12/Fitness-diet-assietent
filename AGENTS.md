# AGENTS.md

# FITGENIE AI
## AI-Powered Personalized Diet, Fitness & Wellness Assistant

---

## 1. PROJECT OVERVIEW

Build a complete, production-quality web application called:

**FitGenie AI**

FitGenie AI is an intelligent personal diet and fitness recommendation platform.

The application allows users to:

- Create a personal fitness profile
- Enter body and lifestyle information
- Calculate BMI and estimated BMR
- Estimate daily calorie requirements
- Select fitness goals
- Receive personalized diet recommendations
- Receive personalized workout recommendations
- Track fitness progress
- Chat with an AI personal assistant
- Ask questions using text
- Ask questions using voice
- Receive AI-generated responses
- Generate a personalized fitness report
- Download the report as a PDF
- View previous recommendations and progress

The application should feel like a **modern AI health/wellness SaaS product**, not a basic college CRUD project.

The UI must be clean, minimal, professional, responsive, accessible and visually polished.

---

# 2. PRIMARY OBJECTIVE

Build the entire working application from frontend to backend.

DO NOT create only a frontend prototype.

The final application must have:

Frontend
→ Backend
→ Database
→ Authentication
→ Recommendation engine
→ AI assistant
→ Voice interaction
→ Progress tracking
→ PDF report generation

All major features must actually work.

If an external AI API key is unavailable during development, implement a clean provider abstraction and a development fallback/mock response system so the application remains runnable.

---

# 3. TARGET USERS

Primary users:

- Students
- Beginners in fitness
- People interested in healthy lifestyle planning
- Home workout users
- Users wanting basic nutrition guidance
- Users wanting a personal AI fitness assistant

The application is for general wellness and fitness assistance.

It is NOT a medical diagnosis or treatment application.

---

# 4. RECOMMENDED TECH STACK

## Frontend

Use:

- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React icons
- Recharts

Use modern component architecture.

Do NOT create one huge React file.

Organize components properly.

---

## Backend

Use:

- Python
- FastAPI
- Pydantic
- SQLAlchemy

Backend must expose REST APIs.

---

## Database

Development:

- SQLite

Architecture should make it easy to migrate to PostgreSQL later.

---

## Authentication

Implement:

- Register
- Login
- Logout
- Protected routes
- Password hashing
- User session/token handling

Use JWT authentication.

Never store plain-text passwords.

---

## AI

Create an AI provider abstraction.

Example:

```text
AI Provider
    |
    ├── OpenAI-compatible provider
    |
    └── Development fallback provider
```

The exact AI provider should be configurable through environment variables.

Never hard-code API keys.

Use `.env`.

Provide `.env.example`.

---

## Voice

Implement:

### Speech-to-Text

Use browser Web Speech API where supported.

Architecture must allow another speech provider to be added later.

### Text-to-Speech

Use browser SpeechSynthesis API initially.

The assistant should be able to:

1. Listen to the user
2. Convert speech to text
3. Send the question to the AI backend
4. Receive the response
5. Display the response
6. Read the response aloud

---

## PDF

Generate downloadable fitness reports.

Prefer backend PDF generation using a Python PDF library.

---

# 5. PROJECT STRUCTURE

Create a clean monorepo structure:

```text
fitgenie-ai/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── core/
│   │   ├── utils/
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── reports/
│
├── README.md
├── AGENTS.md
└── .gitignore
```

Keep frontend and backend separated.

---

# 6. APPLICATION PAGES

Create the following pages.

## Public Pages

### 1. Landing Page

Sections:

- Hero
- Product introduction
- How it works
- Features
- AI assistant preview
- Diet recommendation preview
- Fitness recommendation preview
- Voice assistant preview
- Report preview
- Safety disclaimer
- CTA
- Footer

Hero example:

```text
Your Personal AI Fitness & Nutrition Assistant

Build better habits with personalized diet,
workout and wellness recommendations.

[Get Started] [Try AI Assistant]
```

Do not use excessive gradients or generic AI visuals.

The design should look premium and human-designed.

---

### 2. Login

Fields:

- Email
- Password

Actions:

- Login
- Forgot password placeholder
- Register

---

### 3. Register

Fields:

- Name
- Email
- Password
- Confirm password

---

# 7. ONBOARDING / FITNESS ASSESSMENT

After registration, guide the user through an onboarding wizard.

Steps:

### Step 1 — Basic Information

- Age
- Gender

### Step 2 — Body Information

- Height
- Weight

### Step 3 — Activity

Options:

```text
Sedentary
Lightly Active
Moderately Active
Very Active
Extremely Active
```

### Step 4 — Goal

Options:

```text
Lose Weight
Maintain Weight
Build Muscle
Improve Fitness
Improve General Wellness
```

### Step 5 — Diet Preference

Options:

```text
Vegetarian
Vegan
Non-Vegetarian
Eggetarian
Other
```

### Step 6 — Workout Preference

Options:

```text
Home
Gym
Outdoor
Mixed
```

### Step 7 — Experience

```text
Beginner
Intermediate
Advanced
```

### Step 8 — Available Time

Examples:

```text
15 minutes
30 minutes
45 minutes
60 minutes
90+ minutes
```

Allow users to edit their profile later.

---

# 8. DASHBOARD

Dashboard should be the main application screen.

Layout:

```text
Sidebar
    Dashboard
    My Profile
    Diet Plan
    Workout Plan
    Progress
    AI Assistant
    Reports
    Settings

Main Content
```

Dashboard should display:

### Greeting

```text
Good morning, [Name]
Ready to stay consistent today?
```

### Overview cards

```text
BMI
Calories
Current Weight
Weekly Goal
```

### Today's Plan

Diet:

- Breakfast
- Lunch
- Snack
- Dinner

Workout:

- Today's workout
- Duration
- Difficulty

### Progress

Show weight/progress chart.

### AI Assistant

Floating assistant button:

```text
Ask FitGenie AI
```

---

# 9. BMI CALCULATION

Implement BMI calculation.

Formula:

```text
BMI = weight(kg) / height(m)^2
```

Show:

```text
BMI value
Category
```

Categories:

```text
Underweight
Normal range
Overweight
Obesity
```

Do not present BMI as a medical diagnosis.

Use neutral language such as:

"Estimated BMI category."

---

# 10. BMR CALCULATION

Implement BMR estimation using a recognized formula such as Mifflin-St Jeor.

For example:

Male:

```text
BMR = 10W + 6.25H - 5A + 5
```

Female:

```text
BMR = 10W + 6.25H - 5A - 161
```

Where:

```text
W = weight in kg
H = height in cm
A = age
```

Use the selected biological sex input only for the calculation where required and explain that these are estimates.

---

# 11. CALORIE ESTIMATION

Calculate estimated daily energy requirements from BMR and activity level.

Example activity multipliers:

```text
Sedentary = 1.2
Light = 1.375
Moderate = 1.55
Very Active = 1.725
Extremely Active = 1.9
```

Use the result as an estimate.

Do not prescribe extreme calorie deficits.

Implement reasonable safety limits.

---

# 12. DIET RECOMMENDATION ENGINE

Create a dedicated backend service:

```text
DietRecommendationService
```

Inputs:

```text
Age
Weight
Height
Activity
Goal
Diet preference
Calories
Fitness level
```

Output:

```text
Daily meal plan
Meal alternatives
Estimated calories
Protein estimate
General nutrition guidance
```

Example response:

```json
{
  "breakfast": {},
  "morning_snack": {},
  "lunch": {},
  "evening_snack": {},
  "dinner": {}
}
```

Each meal should contain:

```text
name
description
estimated_calories
protein
carbohydrates
fats
alternatives
```

Avoid claiming exact nutritional values when the underlying data is approximate.

Label nutritional values as estimates.

---

# 13. FOOD DATABASE

Create a basic food dataset.

Include foods such as:

- Oats
- Milk
- Curd
- Rice
- Roti
- Dal
- Chickpeas
- Rajma
- Paneer
- Tofu
- Eggs
- Chicken
- Fish
- Vegetables
- Fruits
- Nuts
- Seeds
- Sprouts

Include:

```text
food_id
name
category
diet_type
calories
protein
carbs
fat
serving_size
```

Allow filtering based on diet preference.

---

# 14. WORKOUT RECOMMENDATION ENGINE

Create:

```text
WorkoutRecommendationService
```

Inputs:

```text
Goal
Fitness level
Workout location
Available time
Experience
```

Generate workouts.

Each exercise:

```text
name
muscle_group
sets
reps
duration
rest
difficulty
instructions
```

Example:

```text
Bodyweight Squat
3 sets
12 reps
60 seconds rest
Beginner
```

Include workout types:

```text
Strength
Cardio
Full Body
Upper Body
Lower Body
Core
Mobility
Recovery
```

Do not recommend exercises that require unavailable equipment.

---

# 15. WEEKLY PLAN

Generate a 7-day plan.

Example:

```text
Monday
Workout + Diet

Tuesday
Workout + Diet

Wednesday
Recovery

Thursday
Workout

Friday
Workout

Saturday
Cardio / Activity

Sunday
Rest / Recovery
```

The plan should adapt to:

- User goal
- Experience
- Available time
- Workout location

---

# 16. AI PERSONAL ASSISTANT

Create a dedicated AI assistant.

Name:

**FitGenie AI**

The assistant should understand the user's profile.

Example context:

```text
User:
Age: 21
Weight: 75 kg
Height: 170 cm
Goal: Weight Loss
Diet: Vegetarian
Experience: Beginner
Workout: Home
```

If the user asks:

```text
"What should I eat tonight?"
```

The assistant should use this profile context.

It should NOT respond as if it is a generic chatbot.

---

# 17. CHATBOT FEATURES

Chat page should include:

- Conversation history
- User messages
- AI messages
- Typing indicator
- Send button
- Microphone button
- Clear conversation
- Suggested prompts

Suggested prompts:

```text
What should I eat today?
Give me a 30-minute workout.
What should I eat after exercise?
Suggest a high-protein vegetarian meal.
How can I improve my fitness?
Explain my fitness report.
```

---

# 18. CHATBOT BACKEND

Create API:

```text
POST /api/chat
```

Input:

```json
{
  "message": "Give me a workout for today"
}
```

Backend should:

1. Authenticate user
2. Load user profile
3. Load relevant fitness information
4. Load recent conversation history
5. Build AI context
6. Send request to AI provider
7. Validate response
8. Save conversation
9. Return response

---

# 19. AI SYSTEM PROMPT

Create a dedicated system prompt.

The assistant should behave as:

```text
FitGenie AI is a wellness and fitness assistant.

It provides general fitness, nutrition and lifestyle information.

It should personalize responses using the user's profile.

It should not claim to be a doctor.

It should not diagnose diseases.

It should not prescribe medication.

It should not recommend dangerous or extreme diets.

It should encourage professional medical advice for medical concerns.

Responses should be practical, concise and understandable.

If the user's request is unclear, ask for clarification.

Never invent user data.
```

---

# 20. VOICE ASSISTANT

Implement a microphone button inside the AI Assistant.

Flow:

```text
Click microphone
       ↓
Request microphone permission
       ↓
Speech recognition
       ↓
Convert speech → text
       ↓
Show text in input
       ↓
Send to AI
       ↓
Receive response
       ↓
Display response
       ↓
Text-to-Speech
```

UI states:

```text
Idle
Listening
Processing
Speaking
```

Show visual feedback while listening.

Example:

```text
🎤 Listening...
```

Allow the user to stop speaking.

---

# 21. TEXT-TO-SPEECH

Add:

```text
Read response aloud
```

button.

Use browser SpeechSynthesis.

Controls:

- Play
- Stop

Do not automatically speak every message unless the user enables voice mode.

Add a voice setting:

```text
Voice Mode
ON / OFF
```

---

# 22. PROGRESS TRACKING

Create progress page.

Users can record:

```text
Weight
Date
Optional notes
```

Display:

- Starting weight
- Current weight
- Weight change
- Progress chart
- Recent entries

Use Recharts.

Do not imply that weight loss is always the only desirable progress metric.

Include general wellness progress.

---

# 23. DAILY HABITS

Allow optional tracking:

```text
Water
Workout completed
Sleep duration
Steps
Meals followed
```

Dashboard can show:

```text
Today's Progress

Workout       ✓
Water         6/8
Meals         3/4
Steps         7,200
```

These values should be user-entered unless an integration is explicitly implemented.

---

# 24. REPORT GENERATION

Create:

```text
Generate Fitness Report
```

button.

Generate a professional PDF.

Report structure:

```text
FITGENIE AI

Personal Wellness & Fitness Report

--------------------------------

User Profile

Name
Age
Height
Weight
Activity Level
Fitness Goal
Diet Preference

--------------------------------

Body Metrics

BMI
Estimated BMR
Estimated Daily Calories

--------------------------------

Nutrition Plan

Breakfast
Lunch
Snacks
Dinner

--------------------------------

Workout Plan

Weekly Workout Schedule

--------------------------------

Progress

Starting Weight
Current Weight
Progress

--------------------------------

AI Recommendations

Lifestyle recommendations
Nutrition recommendations
Fitness recommendations

--------------------------------

Safety Notice

This report provides general wellness
information and is not medical advice.
```

Use a professional PDF layout.

---

# 25. REPORT HISTORY

Users should be able to see previously generated reports.

Page:

```text
Reports

September 10, 2026
Fitness Report
[View] [Download]

September 3, 2026
Fitness Report
[View] [Download]
```

Store report metadata in database.

---

# 26. DATABASE MODELS

Create the following models.

## User

```text
id
name
email
password_hash
created_at
updated_at
```

## FitnessProfile

```text
id
user_id
age
gender
height
weight
activity_level
fitness_goal
diet_preference
workout_preference
fitness_level
available_time
created_at
updated_at
```

## Food

```text
id
name
category
diet_type
serving_size
calories
protein
carbs
fat
```

## DietPlan

```text
id
user_id
date
goal
total_calories
created_at
```

## DietMeal

```text
id
diet_plan_id
meal_type
food_name
calories
protein
carbs
fat
```

## WorkoutPlan

```text
id
user_id
date
goal
duration
difficulty
created_at
```

## Exercise

```text
id
workout_plan_id
name
sets
reps
duration
rest
instructions
```

## Progress

```text
id
user_id
weight
water
steps
sleep
workout_completed
notes
date
```

## ChatSession

```text
id
user_id
title
created_at
updated_at
```

## ChatMessage

```text
id
session_id
role
content
created_at
```

## Report

```text
id
user_id
title
file_path
created_at
```

---

# 27. API DESIGN

Create APIs such as:

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/profile
PUT    /api/profile

GET    /api/dashboard

POST   /api/recommendations/diet
GET    /api/recommendations/diet

POST   /api/recommendations/workout
GET    /api/recommendations/workout

POST   /api/progress
GET    /api/progress

POST   /api/chat
GET    /api/chat/sessions
GET    /api/chat/sessions/{id}

POST   /api/reports/generate
GET    /api/reports
GET    /api/reports/{id}
GET    /api/reports/{id}/download
```

Use proper HTTP status codes.

Validate all request data.

---

# 28. FRONTEND COMPONENTS

Create reusable components:

```text
Button
Input
Select
Modal
Card
MetricCard
ProgressChart
Sidebar
Navbar
Avatar
Toast
LoadingSpinner
EmptyState
ErrorState
ChatMessage
ChatInput
VoiceButton
MealCard
WorkoutCard
ReportCard
```

Avoid duplicated UI code.

---

# 29. DESIGN SYSTEM

The application should look premium.

## Design direction

Use:

- Clean white/light background
- Dark text
- Soft neutral surfaces
- One restrained green accent for wellness
- Subtle borders
- Moderate shadows
- Medium rounded corners
- Plenty of whitespace

Avoid:

- Excessive gradients
- Neon colors
- Huge rounded blobs
- Excessive glassmorphism
- Generic AI robot graphics
- Excessive animations
- Overly colorful dashboards

The product should feel like a **professional health/wellness SaaS dashboard**.

---

# 30. TYPOGRAPHY

Use a professional modern font such as:

```text
Inter
```

Fallback:

```text
system-ui
sans-serif
```

Typography hierarchy:

```text
Hero heading: 48–64px desktop
Page heading: 28–36px
Section heading: 20–24px
Card heading: 16–18px
Body: 14–16px
Small text: 12–13px
```

Do not make everything huge.

---

# 31. SPACING

Use a consistent spacing system.

Prefer:

```text
4px
8px
12px
16px
20px
24px
32px
40px
48px
64px
```

Avoid random padding values.

---

# 32. BORDER RADIUS

Use moderate radius.

Examples:

```text
Buttons: 8–10px
Cards: 12–16px
Inputs: 8–10px
Large containers: 16–20px
```

Do not make every component extremely rounded.

---

# 33. RESPONSIVE DESIGN

The application must work on:

- Desktop
- Laptop
- Tablet
- Mobile

Breakpoints should be handled properly.

Mobile sidebar should become a drawer/menu.

Chat interface must be usable on mobile.

Tables should become responsive cards where necessary.

---

# 34. ACCESSIBILITY

Implement:

- Semantic HTML
- Keyboard navigation
- Labels for inputs
- Visible focus states
- Accessible buttons
- Sufficient contrast
- ARIA labels where necessary
- Error messages associated with fields

Voice functionality must not be the only way to use the application.

---

# 35. SECURITY

Implement:

- Password hashing
- JWT authentication
- Protected API routes
- Input validation
- CORS configuration
- Environment variables
- No secrets in frontend
- No API keys committed to Git
- SQL injection protection through ORM
- Proper authorization checks

A user must never be able to access another user's:

- profile
- progress
- diet plans
- workout plans
- chats
- reports

---

# 36. ERROR HANDLING

Frontend must display useful errors.

Examples:

```text
Unable to load your profile.
Please try again.
```

```text
AI assistant is temporarily unavailable.
Please try again.
```

```text
Microphone permission is required for voice input.
```

Backend must return structured error responses.

Never show raw stack traces to users.

---

# 37. LOADING STATES

Use skeletons/spinners where appropriate.

Examples:

```text
Generating your personalized plan...
```

```text
FitGenie AI is thinking...
```

```text
Generating your report...
```

Do not freeze the interface.

---

# 38. EMPTY STATES

Create polished empty states.

Example:

```text
No progress data yet.

Start tracking your progress to see
your journey here.

[Add Progress]
```

---

# 39. AI FALLBACK MODE

The application MUST remain usable if no AI API key exists.

Create:

```text
USE_MOCK_AI=true
```

in `.env`.

When enabled:

- Return realistic demo AI responses
- Simulate short processing delay
- Keep chatbot functional
- Do not expose API errors

This is important for local development and college demonstrations.

---

# 40. SAMPLE DEMO ACCOUNT

Create seed/demo data.

Example:

```text
Name:
Demo User

Goal:
Weight Loss

Diet:
Vegetarian

Fitness:
Beginner

Workout:
Home
```

Include demo diet, workout, progress and chat history.

Do not hard-code a real user's credentials.

---

# 41. AI RESPONSE FORMAT

For structured recommendation requests, prefer JSON internally.

Example:

```json
{
  "summary": "...",
  "recommendations": [],
  "warnings": [],
  "next_steps": []
}
```

Then render the information beautifully in the frontend.

Do not expose raw JSON to normal users.

---

# 42. MEDICAL / SAFETY RULES

This application is a wellness assistant.

It must NOT:

- Diagnose diseases
- Claim certainty about medical conditions
- Prescribe medication
- Recommend stopping medication
- Recommend dangerous fasting
- Recommend extreme calorie restriction
- Encourage eating disorders
- Give dangerous exercise instructions
- Pretend to be a doctor

For medical concerns, respond with appropriate caution and encourage consultation with a qualified healthcare professional.

For allergies, serious symptoms, pregnancy, eating disorders, chronic diseases, medications or other high-risk situations, avoid personalized medical recommendations.

Always distinguish:

```text
General wellness information
```

from:

```text
Medical advice
```

---

# 43. PRIVACY

The application stores personal fitness information.

Implement:

- Privacy-conscious data handling
- Secure authentication
- User-specific authorization
- No unnecessary personal information
- Clear logout functionality

Do not collect sensitive information unless required.

---

# 44. SETTINGS PAGE

Create:

```text
Profile Settings
Account Settings
Voice Settings
Notification Settings
Privacy
Logout
```

Voice settings:

```text
Voice Assistant
[ON/OFF]

Auto-read AI responses
[ON/OFF]
```

---

# 45. ANIMATIONS

Use subtle animations only.

Examples:

- Page fade
- Card hover
- Button transition
- Chat message appearance
- Voice listening animation
- Progress animation

Avoid excessive motion.

Use CSS transitions or a lightweight animation library if needed.

---

# 46. LANDING PAGE DESIGN

The landing page should immediately communicate:

```text
Personalized
AI-powered
Fitness + Nutrition
Voice Assistant
```

Hero should have a polished dashboard preview rather than a generic AI illustration.

Suggested visual:

```text
Left:
Headline
Description
CTA buttons

Right:
Floating dashboard card
BMI
Calories
Today's Workout
AI Assistant
```

Keep the visual clean.

---

# 47. CHAT UI DESIGN

Chat should resemble a modern AI assistant.

Header:

```text
FitGenie AI
Your personal wellness assistant
```

Message area:

```text
User message
                AI response
User message
                AI response
```

Bottom:

```text
[Ask anything about your fitness...] [🎤] [Send]
```

Include suggested questions above the input.

---

# 48. VOICE UI

When listening:

```text
┌────────────────────────┐
│                        │
│       ● ● ● ●          │
│                        │
│    Listening...         │
│                        │
│     [Stop]              │
└────────────────────────┘
```

Make the interaction visually clear.

---

# 49. PERFORMANCE

Optimize:

- API calls
- Database queries
- React rendering
- Images
- Bundle size

Do not generate a new recommendation every time the dashboard renders.

Cache/store generated plans where appropriate.

---

# 50. TESTING

Create basic tests.

Backend:

- Authentication
- BMI calculation
- BMR calculation
- Calorie estimation
- Diet recommendation
- Workout recommendation
- Authorization

Frontend:

- Login form
- Profile form
- Dashboard
- Chat
- Voice controls
- Report button

---

# 51. README

Create a detailed README containing:

```text
Project Overview
Features
Technology Stack
Architecture
Folder Structure
Installation
Environment Variables
Database Setup
Running Frontend
Running Backend
AI Configuration
Voice Configuration
PDF Reports
Testing
Deployment
Future Improvements
```

Include exact commands.

Example:

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

and:

```bash
cd frontend
npm install
npm run dev
```

---

# 52. ENVIRONMENT VARIABLES

Create `.env.example`.

Example:

```env
DATABASE_URL=sqlite:///./fitgenie.db

JWT_SECRET_KEY=change-me

AI_API_KEY=

AI_MODEL=

USE_MOCK_AI=true

FRONTEND_URL=http://localhost:5173
```

Never commit `.env`.

Add it to `.gitignore`.

---

# 53. DEVELOPMENT PRIORITY

Build in this exact order.

## PHASE 1

Project setup

- React
- TypeScript
- Tailwind
- FastAPI
- SQLite
- SQLAlchemy

---

## PHASE 2

Authentication

- Register
- Login
- JWT
- Protected routes

---

## PHASE 3

Profile/onboarding

- User information
- Fitness information
- Profile editing

---

## PHASE 4

Fitness calculations

- BMI
- BMR
- Calorie estimation

---

## PHASE 5

Recommendation engine

- Diet
- Workout
- Weekly plan

---

## PHASE 6

Dashboard

- Metrics
- Today's plan
- Progress
- Recommendations

---

## PHASE 7

AI chatbot

- Chat UI
- Backend AI API
- Profile context
- Chat history

---

## PHASE 8

Voice assistant

- Speech-to-text
- Text-to-speech
- Voice UI

---

## PHASE 9

Progress tracking

- Weight
- Water
- Steps
- Sleep
- Workout completion
- Charts

---

## PHASE 10

PDF report

- Generate report
- Save report
- Download report
- Report history

---

## PHASE 11

Final polish

- Responsive design
- Accessibility
- Error states
- Loading states
- Security
- Testing
- README

---

# 54. IMPORTANT AGENT BEHAVIOR

You are the primary software development agent.

Do not stop after generating a plan.

Actually create the project files and implement the application.

Before implementing:

1. Inspect the existing workspace.
2. Determine whether a project already exists.
3. Preserve useful existing code if present.
4. Avoid unnecessarily deleting working files.

Then build the project incrementally.

After each major phase:

1. Run the application.
2. Check for errors.
3. Fix errors.
4. Continue to the next phase.

Do not leave obvious TODO placeholders for core functionality.

---

# 55. QUALITY STANDARD

The final project should NOT look like:

```text
Basic college CRUD website
```

It should look like:

```text
Modern AI SaaS product
```

The interface must have:

- Consistent typography
- Consistent spacing
- Professional cards
- Good hierarchy
- Responsive layout
- Clean navigation
- Useful empty states
- Good loading states
- Proper error handling
- Real working functionality

---

# 56. DO NOT OVERENGINEER

This is an academic project intended to be realistically completed.

Prefer:

```text
Simple
Reliable
Maintainable
Demonstrable
```

over:

```text
Overly complex
Unnecessary microservices
Complicated ML pipelines
Unnecessary infrastructure
```

Do NOT introduce Kubernetes, Docker orchestration, microservices or complex cloud architecture unless specifically requested.

---

# 57. ML EXTENSION

The first working version should use:

```text
Rule-based recommendation engine
+
AI assistant
```

Do NOT block the project waiting for a machine-learning model.

If there is sufficient time, create an optional ML module later.

Possible future ML features:

```text
Recommendation ranking
User preference prediction
Workout adherence prediction
Progress trend prediction
```

Keep ML modular.

---

# 58. FINAL ACCEPTANCE CRITERIA

The project is considered complete only when a user can perform this entire flow:

```text
Open FitGenie AI
        ↓
Register
        ↓
Login
        ↓
Complete Fitness Assessment
        ↓
Dashboard
        ↓
View BMI
        ↓
View estimated calorie requirement
        ↓
Generate Diet Plan
        ↓
Generate Workout Plan
        ↓
Track Progress
        ↓
Open AI Assistant
        ↓
Ask question by typing
        ↓
Receive personalized answer
        ↓
Ask question using microphone
        ↓
Receive voice response
        ↓
Generate Fitness Report
        ↓
Download PDF
        ↓
Logout
```

All of the above should work without requiring manual database edits.

---

# 59. FINAL UI CHECKLIST

Before declaring the project complete, verify:

[ ] Desktop layout works

[ ] Mobile layout works

[ ] Login works

[ ] Register works

[ ] Authentication works

[ ] Profile works

[ ] BMI calculation works

[ ] BMR calculation works

[ ] Calorie estimation works

[ ] Diet recommendation works

[ ] Workout recommendation works

[ ] Dashboard works

[ ] Progress tracking works

[ ] Charts work

[ ] AI chatbot works

[ ] Chat history works

[ ] Voice input works where browser-supported

[ ] Text-to-speech works

[ ] PDF report works

[ ] Report history works

[ ] Error handling works

[ ] Loading states work

[ ] Database persistence works

[ ] User authorization works

[ ] No API keys are exposed

[ ] `.env.example` exists

[ ] README exists

[ ] No major console errors

[ ] No major backend errors

[ ] No broken navigation

[ ] No placeholder core functionality

---

# 60. FINAL INSTRUCTION

Build FitGenie AI as a complete, polished, working application.

Prioritize functionality first, then visual polish.

Do not create fake buttons for core features.

Do not create static pages where dynamic functionality is expected.

Do not expose raw backend errors.

Do not expose API keys.

Do not make medical claims.

Use realistic demo data when necessary.

Keep the architecture modular so individual services can later be replaced or upgraded.

The final result should be suitable for:

- BCA academic project demonstration
- Portfolio
- GitHub
- Internship applications
- AI/ML project showcase

Build the application now, test it, fix errors, and leave the workspace in a runnable state.