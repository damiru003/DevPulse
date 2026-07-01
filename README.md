# DevPulse ⚡ — Real-Time Developer Activity Dashboard

> **A full-stack real-time productivity tracker where developers log daily work and see their team's progress update live — powered by WebSockets, FastAPI, and Next.js.**

DevPulse solves a simple problem: most teams have no visibility into what everyone is actually working on day-to-day. Log a bug fix, a feature, a code review — and it instantly broadcasts to your entire team's live feed. No refresh. No polling. Pure real-time.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python_3.11-3776AB?style=flat&logo=python&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-Live-10b981?style=flat)

---

## Features

- **JWT Authentication** — Secure register/login with bcrypt password hashing
- **Activity Logging** — Log tasks, bugs, reviews, and learning sessions with time tracking
- **Real-Time WebSocket Feed** — Activity broadcasts to all connected users instantly
- **Stats Dashboard** — Weekly hours, day streaks, category pie chart, daily bar chart
- **Team Leaderboard** — See who is contributing the most, ranked by hours
- **User Profiles** — Editable bio, personal activity history with delete support
- **Glassmorphism Dark UI** — Animated, premium design with micro-interactions

---

## Architecture

```
DevPulse/
├── backend/                    # FastAPI Python backend
│   ├── app/
│   │   ├── main.py             # Entry point + WebSocket /ws/feed endpoint
│   │   ├── models.py           # SQLAlchemy ORM models (User, Activity)
│   │   ├── schemas.py          # Pydantic request/response validators
│   │   ├── auth.py             # JWT token creation + bcrypt hashing
│   │   ├── websocket.py        # ConnectionManager (broadcast to all clients)
│   │   └── routers/            # auth, activities, users, stats
│   └── requirements.txt
└── frontend/                   # Next.js 16 App Router
    └── src/
        ├── app/                # Pages: dashboard, log, profile, login, register
        ├── components/         # ActivityFeed, StatsChart, ActivityForm, Navbar
        ├── lib/                # api.ts (typed fetch), websocket.ts (auto-reconnect hook)
        └── types/              # Full TypeScript interface definitions
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL (local install or Docker)

### 1. Set Up the Database

Run these commands in your PostgreSQL shell (psql):

```sql
CREATE USER devpulse WITH PASSWORD 'devpulse_secret';
CREATE DATABASE devpulse OWNER devpulse;
GRANT ALL PRIVILEGES ON DATABASE devpulse TO devpulse;
```

### 2. Start the Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies and start server
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API running at **http://localhost:8000**
- Interactive docs at **http://localhost:8000/docs**
- Tables are auto-created on first startup

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

- App running at **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint               | Auth | Description                     |
|--------|------------------------|------|---------------------------------|
| POST   | `/api/auth/register`   | No   | Create account                  |
| POST   | `/api/auth/login`      | No   | Login and receive JWT token     |
| GET    | `/api/users/me`        | Yes  | Get my profile                  |
| PATCH  | `/api/users/me`        | Yes  | Update bio and name             |
| GET    | `/api/activities/`     | Yes  | All team activities             |
| GET    | `/api/activities/my`   | Yes  | My activities only              |
| POST   | `/api/activities/`     | Yes  | Log activity and WS broadcast   |
| DELETE | `/api/activities/{id}` | Yes  | Delete my activity              |
| GET    | `/api/stats/`          | Yes  | Personal stats and leaderboard  |
| WS     | `/ws/feed`             | No   | Real-time activity stream       |

---

## Design System

- **Theme**: Dark glassmorphism — `rgba(255,255,255,0.04)` cards with `backdrop-filter: blur(20px)`
- **Palette**: Indigo `#6366f1` and Cyan `#22d3ee` gradient accents on near-black `#07070f` base
- **Font**: Inter (Google Fonts)
- **Animations**: CSS keyframe slide-ins, pulse effects, smooth hover transitions
- **Charts**: Recharts — Bar chart (daily hours) and Pie chart (category breakdown)
- **Responsive**: CSS Grid layout, mobile-friendly down to 480px

---

## Tech Stack

| Layer        | Technology                      | Reason                                  |
|--------------|---------------------------------|-----------------------------------------|
| Backend API  | FastAPI (Python 3.11)           | Async, blazing fast, auto Swagger docs  |
| Database     | PostgreSQL + SQLAlchemy 2.0     | Production-grade, async ORM, relational |
| Auth         | JWT (python-jose) + bcrypt      | Stateless tokens, secure password hashing |
| Real-time    | WebSocket (FastAPI native)      | Instant push — no polling overhead      |
| Frontend     | Next.js 16 (App Router)         | SSR, file-based routing, React 18       |
| Language     | TypeScript                      | Type safety across the entire frontend  |
| Styling      | Vanilla CSS                     | Full control, zero framework overhead   |
| Charts       | Recharts                        | React-native, composable, responsive    |
