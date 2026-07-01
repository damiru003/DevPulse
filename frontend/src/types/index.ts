export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: string;
  created_at: string;
}

export interface Activity {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: ActivityCategory;
  hours_spent: number;
  tags: string | null;
  logged_at: string;
  user: User;
}

export type ActivityCategory =
  | "feature"
  | "bug"
  | "review"
  | "learning"
  | "meeting"
  | "devops"
  | "other";

export const CATEGORY_META: Record<
  ActivityCategory,
  { label: string; color: string; icon: string }
> = {
  feature: { label: "Feature", color: "#6366f1", icon: "✨" },
  bug: { label: "Bug Fix", color: "#f43f5e", icon: "🐛" },
  review: { label: "Code Review", color: "#f59e0b", icon: "👀" },
  learning: { label: "Learning", color: "#22d3ee", icon: "📚" },
  meeting: { label: "Meeting", color: "#a78bfa", icon: "🤝" },
  devops: { label: "DevOps", color: "#10b981", icon: "⚙️" },
  other: { label: "Other", color: "#94a3b8", icon: "📝" },
};

export interface DailyStatItem {
  date: string;
  hours: number;
  count: number;
}

export interface CategoryStatItem {
  category: string;
  hours: number;
  count: number;
}

export interface LeaderboardEntry {
  user: User;
  total_hours: number;
  activity_count: number;
}

export interface StatsResponse {
  weekly_hours: number;
  total_activities: number;
  current_streak: number;
  daily_stats: DailyStatItem[];
  category_stats: CategoryStatItem[];
  leaderboard: LeaderboardEntry[];
}

export interface WsEvent {
  type: "new_activity" | "system";
  payload: Activity | { message: string };
  timestamp: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
