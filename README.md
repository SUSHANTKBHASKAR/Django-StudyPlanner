# AI-Powered Student Study Planner: A Personalized Academic Planning & Progress Tracking System

> **Capstone / Final Year Academic Web Engineering Project**  
> Built with **Django 6**, **Python 3.13**, **Tailwind CSS**, **Chart.js**, and an **Algorithmic Cognitive Load & AI Heuristic Engine**.

---

## 🌟 Project Objectives Addressed

1. **Personalized Study Schedules**: Generates intelligent weekly timetables based on individual student recurring availability windows and peak focus hours.
2. **Multi-Factor Priority Scoring**: Weights subjects dynamically according to difficulty, departmental importance, exam proximity, and syllabus gap.
3. **Daily, Weekly, and Monthly Progress Tracking**: Captures deep study sessions, focus ratings (1–5 stars), and distraction occurrences to build behavioral consistency.
4. **AI-Driven Pedagogical Strategies**: Delivers personalized recommendations (Feynman Technique, Active Recall, Cornell Method, Dual Coding) aligned with VARK learning preferences.
5. **Anti-Procrastination Enforcement**: Incorporates an interactive Pomodoro Focus Room with metacognitive distraction logging, streaks, and the 4-quadrant Eisenhower Decision Matrix.
6. **Intelligent Performance Dashboard**: Features a command center with Chart.js analytics for planned vs. actual study time, subject distribution, and distraction sources.

---

## 🏛️ System Architecture: 8 College-Level Modules

```mermaid
graph TD
    User([Student / Evaluator]) --> A[Module 1: User & Profile Management]
    A --> B[Module 2: Curriculum & Syllabus Management]
    B --> C[Module 3: AI-Based Study Schedule Generation]
    C --> D[Module 4: Task & Assignment Management]
    C --> E[Module 5: Adaptive Planning & Pomodoro Tracker]
    E --> F[Module 6: AI Study Assistant & Recommendations]
    B --> G[Module 7: Smart Revision, Quizzes & Flashcards]
    C & E & G --> H[Module 8: Analytics Dashboard & Notifications]
```

### Module Breakdown:
| # | Module Name | Django App | Key Technical Capabilities |
|---|---|---|---|
| **1** | **User Authentication & Profile** | `accounts` | Student profiles with academic year, peak focus times, target GPA, learning styles (VARK), and procrastination tendency index. |
| **2** | **Subject & Syllabus Management** | `curriculum` | Hierarchical curriculum breakdown (`Subject` &rarr; `Chapter` &rarr; `Topic`), difficulty ratings (1–5), exam deadlines, and syllabus progress tracking. |
| **3** | **AI-Based Study Schedule Generation** | `planner` | Multi-factor optimization algorithm scheduling high-friction topics during peak focus windows with cognitive spacing. |
| **4** | **Task & Assignment Hub** | `tasks` | Dual-view workload management: interactive 3-column Kanban board plus 4-quadrant Eisenhower Decision Matrix. |
| **5** | **Adaptive Study Planning & Progress** | `tracker` | Live interactive Pomodoro timer, Web Audio synthesizers, metacognitive distraction logger, study streaks, and automated backlog recovery. |
| **6** | **AI Study Assistant & Recommendations** | `ai_assistant` | Pedagogical advice engine plus interactive AI Academic Advisor chatbot (supports optional Gemini API with robust offline heuristics). |
| **7** | **Smart Revision & Quizzes** | `quizzes` | SuperMemo SM-2 Spaced Repetition flashcards counteracting the Ebbinghaus forgetting curve, plus self-evaluation quizzes. |
| **8** | **Analytics Dashboard & Notifications** | `analytics` | High-impact command center, Chart.js visualizations (Planned vs. Actual study output, course allocation), and deadline alerts. |

---

## 🧮 Core Algorithms & Mathematical Formulations

### 1. Multi-Factor AI Priority Score Formula
The scheduling engine prioritizes academic subjects dynamically using:

$$Priority = (0.35 \times D) + (0.30 \times I) + (0.20 \times E) + (0.15 \times S)$$

- **$D$ (Difficulty)**: 1 to 5 scale (rated by student or course syllabus).
- **$I$ (Importance / Credit Weight)**: 1 to 5 scale (core vs elective).
- **$E$ (Exam Proximity Urgency)**:
  - $\le 3$ days: $4.8$ – $5.0$
  - $\le 7$ days: $4.2$
  - $\le 14$ days: $3.5$
  - $\le 30$ days: $2.5$
- **$S$ (Syllabus Gap)**: $(100 - \text{Completion \%}) / 20.0$.

### 2. Spaced Repetition System (SuperMemo SM-2)
Flashcard intervals adapt based on student recall ratings:
- **Rating 1 (Again)**: Resets interval to 1 day; repetitions set to 0.
- **Rating 2 (Hard)**: Interval $\times 1.2$, decreases ease factor.
- **Rating 3 (Good)**: Interval multiplied by current ease factor ($EF$).
- **Rating 4 (Easy)**: Interval multiplied by $EF \times 1.3$, increases ease factor.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+ (Tested on Python 3.13)
- Django 5+ or 6+ (Pre-installed)

### 2. Run Database Migrations
```bash
python manage.py migrate
```

### 3. Prepopulate Rich Demo Data (One-Click)
```bash
python manage.py seed_demo_data
```

This creates:
- **Demo Student Account**: `student` / `password123`
- **Admin Superuser Account**: `admin` / `admin123`
- 4 full college subjects (DSA, OS, DBMS, Computer Networks) with chapters and topics.
- Active weekly AI study timetable slots.
- Eisenhower Matrix tasks and milestones.
- Spaced repetition flashcard decks and practice quizzes.
- 5-day active study streak and historical Pomodoro sessions.

### 4. Start Development Server
```bash
python manage.py runserver
```
Open **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)** in your browser.

---

## 🔑 Default Credentials

| Role | Username | Password | Access Level |
|---|---|---|---|
| **Student** | `student` | `password123` | Full Academic Planner & Dashboard |
| **Administrator** | `admin` | `admin123` | Django Admin Portal (`/admin/`) |

---

## 🤖 Optional: Enabling Google Gemini API
The system features a **dual-mode AI engine**:
1. **Offline Heuristic Expert System (Default)**: Runs 100% locally with zero internet or API keys required.
2. **Generative AI (Gemini)**: If you wish to use Google's Gemini LLM, set your key:
```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
```
The chatbot and advisor will automatically utilize the live Gemini API when available and fall back gracefully if offline.

---

## 📁 Repository File Structure

```
Django-project/
├── manage.py
├── db.sqlite3
├── study_planner/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── accounts/          # Module 1: Auth & Student Profiles
├── curriculum/        # Module 2: Subjects, Chapters, Topics
├── planner/           # Module 3 & 5: AI Timetable & Adaptive Rescheduling
├── tasks/             # Module 4: Tasks, Subtasks, Kanban, Eisenhower
├── tracker/           # Module 5: Pomodoro, Distraction Logs, Streaks
├── ai_assistant/      # Module 6: Recommendations & AI Advisor Chat
├── quizzes/           # Module 7: Spaced Repetition (SM-2) & Quizzes
├── analytics/         # Module 8: KPI Dashboard, Charts, Notifications
├── templates/         # HTML5 & Tailwind UI Templates
└── static/            # Bespoke CSS, Synthesizer scripts
```
