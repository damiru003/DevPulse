# DevPulse âš¡ â€” Real-Time Developer Activity Dashboard

> **A full-stack real-time productivity tracker where developers log daily work and see their team's progress update live â€” powered by WebSockets, FastAPI, and Next.js.**

DevPulse solves a simple problem: most teams have no visibility into what everyone's actually working on day-to-day. Log a bug fix, a feature, a code review â€” and it instantly broadcasts to your entire team's live feed. No refresh. No polling. Pure real-time.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat&logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python_3.11-3776AB?style=flat&logo=python&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-Live-10b981?style=flat)

---

## âœ¨ Features

- **ðŸ” JWT Authentication** â€” Secure register/login with bcrypt password hashing
- **ðŸ“‹ Activity Logging** â€” Log tasks, bugs, reviews, learning sessions with time tracking
- **âš¡ Real-Time WebSocket Feed** â€” Activity broadcasts to all connected users instantly
- **ðŸ“Š Stats Dashboard** â€” Weekly hours, day streaks, category pie chart, daily bar chart
- **ðŸ† Team Leaderboard** â€” See who's contributing the most, ranked by hours
- **ðŸ‘¤ User Profiles** â€” Editable bio, personal activity history with delete support
- **ðŸŒ™ Glassmorphism Dark UI** â€” Animated, premium design with micro-interactions

---

## ðŸ—ï¸ Architecture

```
DevPulse/
â”œâ”€â”€ backend/                    # FastAPI Python backend
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ main.py             # Entry point + WebSocket /ws/feed endpoint
â”‚   â”‚   â”œâ”€â”€ models.py           # SQLAlchemy ORM models (User, Activity)
â”‚   â”‚   â”œâ”€â”€ schemas.py          # Pydantic request/response validators
â”‚   â”‚   â”œâ”€â”€ auth.py             # JWT token creation + bcrypt hashing
â”‚   â”‚   â”œâ”€â”€ websocket.py        # ConnectionManager (broadcast to all clients)
â”‚   â”‚   â””â”€â”€ routers/            # auth Â· activities Â· users Â· stats
â”‚   â””â”€â”€ requirements.txt
â””â”€â”€ frontend/                   # Next.js 16 App Router
    â””â”€â”€ src/
        â”œâ”€â”€ app/                # Pages: dashboard Â· log Â· profile Â· login Â· register
        â”œâ”€â”€ components/         # ActivityFeed Â· StatsChart Â· ActivityForm Â· Navbar
        â”œâ”€â”€ lib/                # api.ts (typed fetch) Â· websocket.ts (auto-reconnect hook)
        â””â”€â”€ types/              # Full TypeScript interface definitions
```

---

## ðŸš€ Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL (local install or Docker)

### 1. Set Up the Database

Create the database and user in PostgreSQL:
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

â†’ API running at **http://localhost:8000**  
â†’ Interactive docs at **http://localhost:8000/docs**  
â†’ Tables are auto-created on first startup

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

â†’ App running at **http://localhost:3000**

---

## ðŸ“¡ API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login â†’ JWT token |
| GET | `/api/users/me` | Yes | Get my profile |
| PATCH | `/api/users/me` | Yes | Update bio / name |
| GET | `/api/activities/` | Yes | All team activities |
| GET | `/api/activities/my` | Yes | My activities only |
| POST | `/api/activities/` | Yes | Log activity + WS broadcast |
| DELETE | `/api/activities/{id}` | Yes | Delete my activity |
| GET | `/api/stats/` | Yes | Stats + leaderboard |
| WS | `/ws/feed` | No | Real-time activity stream |

---

## ðŸŽ¨ Design System

- **Theme**: Dark glassmorphism â€” `rgba(255,255,255,0.04)` cards with `backdrop-filter: blur(20px)`
- **Palette**: Indigo `#6366f1` + Cyan `#22d3ee` gradient accents on near-black `#07070f` base
- **Font**: Inter (Google Fonts)
- **Animations**: CSS keyframe slide-ins, pulse effects, smooth hover transitions
- **Charts**: Recharts â€” Bar chart (daily hours) + Pie chart (category breakdown)
- **Responsive**: CSS Grid layout, mobile-friendly down to 480px

---

## ðŸ› ï¸ Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| **Backend API** | FastAPI (Python 3.11) | Async, blazing fast, auto Swagger docs |
| **Database** | PostgreSQL + SQLAlchemy 2.0 | Production-grade, async ORM, relational |
| **Auth** | JWT (python-jose) + bcrypt | Stateless tokens, secure password hashing |
| **Real-time** | WebSocket (FastAPI native) | Instant push â€” no polling overhead |
| **Frontend** | Next.js 16 (App Router) | SSR, file-based routing, React 18 |
| **Language** | TypeScript | Type safety across the entire frontend |
| **Styling** | Vanilla CSS | Full control, zero framework overhead |
| **Charts** | Recharts | React-native, composable, responsive |
