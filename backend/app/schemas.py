import uuid
from datetime import datetime
from pydantic import BaseModel, EmailStr, field_validator


# ─── Auth Schemas ─────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: str | None = None

    @field_validator("username")
    @classmethod
    def username_alphanumeric(cls, v: str) -> str:
        if not v.replace("_", "").replace("-", "").isalnum():
            raise ValueError("Username must be alphanumeric (underscores/hyphens allowed)")
        if len(v) < 3 or len(v) > 50:
            raise ValueError("Username must be 3-50 characters")
        return v.lower()

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ─── User Schemas ──────────────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: uuid.UUID
    username: str
    email: str
    full_name: str | None
    avatar_url: str | None
    bio: str | None
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None


# ─── Activity Schemas ──────────────────────────────────────────────────────────

VALID_CATEGORIES = {"feature", "bug", "review", "learning", "meeting", "devops", "other"}


class ActivityCreate(BaseModel):
    title: str
    description: str | None = None
    category: str
    hours_spent: float
    tags: str | None = None

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str) -> str:
        if v not in VALID_CATEGORIES:
            raise ValueError(f"Category must be one of: {', '.join(VALID_CATEGORIES)}")
        return v

    @field_validator("hours_spent")
    @classmethod
    def validate_hours(cls, v: float) -> float:
        if v <= 0 or v > 24:
            raise ValueError("Hours must be between 0 and 24")
        return round(v, 2)

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class ActivityOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    description: str | None
    category: str
    hours_spent: float
    tags: str | None
    logged_at: datetime
    user: UserOut

    model_config = {"from_attributes": True}


# ─── Stats Schemas ─────────────────────────────────────────────────────────────

class DailyStatItem(BaseModel):
    date: str
    hours: float
    count: int


class CategoryStatItem(BaseModel):
    category: str
    hours: float
    count: int


class LeaderboardEntry(BaseModel):
    user: UserOut
    total_hours: float
    activity_count: int


class StatsResponse(BaseModel):
    weekly_hours: float
    total_activities: int
    current_streak: int
    daily_stats: list[DailyStatItem]
    category_stats: list[CategoryStatItem]
    leaderboard: list[LeaderboardEntry]
