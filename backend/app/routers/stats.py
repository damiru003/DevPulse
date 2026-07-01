from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from app.database import get_db
from app import models
from app.schemas import StatsResponse, DailyStatItem, CategoryStatItem, LeaderboardEntry, UserOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("/", response_model=StatsResponse)
async def get_stats(
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)
    
    # ── Weekly hours & total activities ───────────────────────────────────────
    weekly_result = await db.execute(
        select(
            func.coalesce(func.sum(models.Activity.hours_spent), 0),
            func.count(models.Activity.id),
        ).where(
            models.Activity.user_id == current_user.id,
            models.Activity.logged_at >= week_ago,
        )
    )
    weekly_hours_raw, total_activities = weekly_result.one()
    weekly_hours = float(weekly_hours_raw)

    # ── Daily breakdown (last 7 days) ─────────────────────────────────────────
    daily_result = await db.execute(
        select(
            func.date(models.Activity.logged_at).label("date"),
            func.sum(models.Activity.hours_spent).label("hours"),
            func.count(models.Activity.id).label("count"),
        )
        .where(
            models.Activity.user_id == current_user.id,
            models.Activity.logged_at >= week_ago,
        )
        .group_by(func.date(models.Activity.logged_at))
        .order_by(func.date(models.Activity.logged_at))
    )
    daily_stats = [
        DailyStatItem(date=str(row.date), hours=float(row.hours), count=row.count)
        for row in daily_result.all()
    ]

    # ── Category breakdown ────────────────────────────────────────────────────
    category_result = await db.execute(
        select(
            models.Activity.category,
            func.sum(models.Activity.hours_spent).label("hours"),
            func.count(models.Activity.id).label("count"),
        )
        .where(models.Activity.user_id == current_user.id)
        .group_by(models.Activity.category)
        .order_by(desc("hours"))
    )
    category_stats = [
        CategoryStatItem(category=row.category, hours=float(row.hours), count=row.count)
        for row in category_result.all()
    ]

    # ── Streak calculation ────────────────────────────────────────────────────
    streak_result = await db.execute(
        select(func.date(models.Activity.logged_at).label("d"))
        .where(models.Activity.user_id == current_user.id)
        .group_by(func.date(models.Activity.logged_at))
        .order_by(desc("d"))
        .limit(60)
    )
    dates = [row.d for row in streak_result.all()]
    streak = 0
    check_date = now.date()
    for d in dates:
        if d == check_date or d == check_date - timedelta(days=1):
            streak += 1
            check_date = d - timedelta(days=1)
        else:
            break

    # ── Leaderboard (top 10 by total hours all-time) ──────────────────────────
    lb_result = await db.execute(
        select(
            models.User,
            func.coalesce(func.sum(models.Activity.hours_spent), 0).label("total_hours"),
            func.count(models.Activity.id).label("activity_count"),
        )
        .join(models.Activity, models.Activity.user_id == models.User.id, isouter=True)
        .group_by(models.User.id)
        .order_by(desc("total_hours"))
        .limit(10)
    )
    leaderboard = [
        LeaderboardEntry(
            user=UserOut.model_validate(row.User),
            total_hours=float(row.total_hours),
            activity_count=row.activity_count,
        )
        for row in lb_result.all()
    ]

    return StatsResponse(
        weekly_hours=weekly_hours,
        total_activities=total_activities,
        current_streak=streak,
        daily_stats=daily_stats,
        category_stats=category_stats,
        leaderboard=leaderboard,
    )
