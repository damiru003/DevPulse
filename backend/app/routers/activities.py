from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload
from app.database import get_db
from app import models
from app.schemas import ActivityCreate, ActivityOut
from app.auth import get_current_user
from app.websocket import manager, make_activity_event
import uuid

router = APIRouter(prefix="/api/activities", tags=["activities"])


@router.post("/", response_model=ActivityOut, status_code=201)
async def create_activity(
    payload: ActivityCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    activity = models.Activity(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        category=payload.category,
        hours_spent=payload.hours_spent,
        tags=payload.tags,
    )
    db.add(activity)
    await db.commit()
    await db.refresh(activity)

    # Load user relationship for response
    result = await db.execute(
        select(models.Activity)
        .options(selectinload(models.Activity.user))
        .where(models.Activity.id == activity.id)
    )
    activity_with_user = result.scalar_one()

    # Broadcast to all WebSocket clients
    activity_dict = {
        "id": str(activity_with_user.id),
        "user_id": str(activity_with_user.user_id),
        "title": activity_with_user.title,
        "description": activity_with_user.description,
        "category": activity_with_user.category,
        "hours_spent": float(activity_with_user.hours_spent),
        "tags": activity_with_user.tags,
        "logged_at": activity_with_user.logged_at.isoformat(),
        "user": {
            "id": str(activity_with_user.user.id),
            "username": activity_with_user.user.username,
            "full_name": activity_with_user.user.full_name,
            "avatar_url": activity_with_user.user.avatar_url,
            "role": activity_with_user.user.role,
        },
    }
    await manager.broadcast(make_activity_event(activity_dict))

    return activity_with_user


@router.get("/", response_model=list[ActivityOut])
async def list_activities(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    category: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = (
        select(models.Activity)
        .options(selectinload(models.Activity.user))
        .order_by(desc(models.Activity.logged_at))
        .limit(limit)
        .offset(offset)
    )
    if category:
        query = query.where(models.Activity.category == category)

    result = await db.execute(query)
    return result.scalars().all()


@router.get("/my", response_model=list[ActivityOut])
async def my_activities(
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    result = await db.execute(
        select(models.Activity)
        .options(selectinload(models.Activity.user))
        .where(models.Activity.user_id == current_user.id)
        .order_by(desc(models.Activity.logged_at))
        .limit(limit)
    )
    return result.scalars().all()


@router.delete("/{activity_id}", status_code=204)
async def delete_activity(
    activity_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    result = await db.execute(
        select(models.Activity).where(models.Activity.id == activity_id)
    )
    activity = result.scalar_one_or_none()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    if activity.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your activity")
    await db.delete(activity)
    await db.commit()
