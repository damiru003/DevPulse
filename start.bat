@echo off
echo.
echo  ⚡ DevPulse — Starting all services
echo  =====================================
echo.

echo  [1/3] Starting PostgreSQL via Docker...
docker-compose up -d
timeout /t 3 /nobreak > nul

echo.
echo  [2/3] Starting FastAPI backend...
start "DevPulse Backend" cmd /k "cd /d %~dp0backend && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

timeout /t 3 /nobreak > nul

echo  [3/3] Starting Next.js frontend...
start "DevPulse Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo  ✅ All services started!
echo.
echo  🌐 Frontend:   http://localhost:3000
echo  🔧 Backend:    http://localhost:8000
echo  📚 API Docs:   http://localhost:8000/docs
echo  🐘 pgAdmin:    http://localhost:5050
echo.
pause
