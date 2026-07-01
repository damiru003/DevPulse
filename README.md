# DevPulse ⚡ — Real-Time Developer Activity Dashboard

A full-stack real-time developer productivity tracker built with **FastAPI**, **Next.js 14**, **PostgreSQL**, and **WebSockets**.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)

---

## ✨ Features

- **🔐 JWT Authentication** — Secure register/login with bcrypt + JWT
- **📋 Activity Logging** — Log tasks, bugs, reviews, learning with time tracking
- **⚡ Real-Time WebSocket Feed** — Team activity broadcasts to all connected users instantly
- **📊 Stats Dashboard** — Weekly hours, streaks, category pie chart, bar chart
- **🏆 Team Leaderboard** — See who's putting in the most hours
- **👤 User Profiles** — Editable bios, personal activity history
- **🌙 Glassmorphism Dark UI** — Animated, premium design

---

## 🏗️ Architecture

```
DevPulse/
├── backend/          # FastAPI + PostgreSQL backend
│   ├── app/
│   │   ├── main.py           # App entry + WebSocket /ws/feed
│   │   ├── models.py         # SQLAlchemy models (User, Activity)
│   │   ├── schemas.py        # Pydantic validators
│   │   ├── auth.py           # JWT + bcrypt
│   │   ├── websocket.py      # WS ConnectionManager
│   │   └── routers/          # auth, activities, users, stats
│   └── requirements.txt
├── frontend/         # Next.js 14 App Router
│   └── src/
│       ├── app/              # Pages: dashboard, log, profile, login, register
│       ├── components/       # ActivityFeed, StatsChart, ActivityForm, Navbar
│       ├── lib/              # api.ts, websocket.ts (hook with auto-reconnect)
│       └── types/            # TypeScript interfaces
└── docker-compose.yml        # PostgreSQL + pgAdmin
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker Desktop (for PostgreSQL)

### 1. Start the Database

```bash
docker-compose up -d
```

PostgreSQL will be running at `localhost:5432`  
pgAdmin at http://localhost:5050 (admin@devpulse.io / admin123)

### 2. Set Up Backend (Python venv)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend API: http://localhost:8000  
Interactive API docs: http://localhost:8000/docs

### 3. Set Up Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → JWT token |
| GET | `/api/users/me` | Get current user profile |
| PATCH | `/api/users/me` | Update profile |
| GET | `/api/activities/` | List all team activities |
| GET | `/api/activities/my` | List my activities |
| POST | `/api/activities/` | Log new activity (+ WS broadcast) |
| DELETE | `/api/activities/{id}` | Delete my activity |
| GET | `/api/stats/` | Get personal stats + leaderboard |
| WS | `/ws/feed` | Real-time activity feed |

---

## 🎨 Design System

- **Theme**: Dark glassmorphism with indigo/cyan gradient accents
- **Font**: Inter (Google Fonts)
- **Animation**: CSS keyframe animations, smooth transitions
- **Charts**: Recharts (Bar + Pie with custom dark tooltips)
- **Responsive**: Mobile-friendly grid layout

---

## 🛠️ Tech Stack Deep Dive

| Layer | Technology | Why |
|-------|-----------|-----|
| **Backend** | FastAPI (Python 3.11) | Async, fast, auto-docs |
| **Database** | PostgreSQL + SQLAlchemy 2.0 async | Production-grade, async ORM |
| **Auth** | python-jose JWT + bcrypt | Industry standard |
| **Real-time** | WebSocket (native FastAPI) | Live feed without polling |
| **Frontend** | Next.js 14 App Router | SSR + React Server Components |
| **Styling** | Vanilla CSS (glassmorphism) | Full control, no framework bloat |
| **Charts** | Recharts | React-native, customizable |
| **Dev DB** | Docker PostgreSQL + pgAdmin | Zero-friction local DB |
