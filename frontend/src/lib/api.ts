import Cookies from "js-cookie";
import type {
  User,
  Activity,
  StatsResponse,
  TokenResponse,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getToken(): string | undefined {
  return Cookies.get("devpulse_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function loginApi(email: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerApi(data: {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}): Promise<User> {
  return request<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMeApi(): Promise<User> {
  return request<User>("/api/users/me");
}

// ── Activities ────────────────────────────────────────────────────────────────

export async function getActivitiesApi(limit = 50): Promise<Activity[]> {
  return request<Activity[]>(`/api/activities/?limit=${limit}`);
}

export async function getMyActivitiesApi(limit = 50): Promise<Activity[]> {
  return request<Activity[]>(`/api/activities/my?limit=${limit}`);
}

export async function createActivityApi(data: {
  title: string;
  description?: string;
  category: string;
  hours_spent: number;
  tags?: string;
}): Promise<Activity> {
  return request<Activity>("/api/activities/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteActivityApi(id: string): Promise<void> {
  return request<void>(`/api/activities/${id}`, { method: "DELETE" });
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export async function getStatsApi(): Promise<StatsResponse> {
  return request<StatsResponse>("/api/stats/");
}

// ── Users ─────────────────────────────────────────────────────────────────────

export async function updateProfileApi(data: {
  full_name?: string;
  bio?: string;
  avatar_url?: string;
}): Promise<User> {
  return request<User>("/api/users/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ── Token helpers ─────────────────────────────────────────────────────────────

export function saveToken(token: string) {
  Cookies.set("devpulse_token", token, { expires: 7, sameSite: "lax" });
}

export function clearToken() {
  Cookies.remove("devpulse_token");
}

export function hasToken(): boolean {
  return !!getToken();
}
