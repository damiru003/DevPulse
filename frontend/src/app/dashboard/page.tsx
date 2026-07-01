"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ActivityFeed from "@/components/ActivityFeed";
import StatsChart from "@/components/StatsChart";
import { getMeApi, getStatsApi } from "@/lib/api";
import { hasToken } from "@/lib/api";
import type { User, StatsResponse } from "@/types";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasToken()) {
      router.replace("/login");
      return;
    }
    Promise.all([getMeApi(), getStatsApi()])
      .then(([u, s]) => {
        setUser(u);
        setStats(s);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleConnectionChange = useCallback((connected: boolean) => {
    setWsConnected(connected);
  }, []);

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: "100vh" }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <>
      <Navbar user={user} wsConnected={wsConnected} />

      <div className="dashboard-layout">
        {/* ── Main Column ─────────────────────────────────────────────────── */}
        <div className="dashboard-main">
          {/* Welcome header */}
          <div className="animate-fade-up">
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "-0.5px",
                marginBottom: 4,
              }}
            >
              Good{" "}
              {new Date().getHours() < 12
                ? "morning"
                : new Date().getHours() < 17
                ? "afternoon"
                : "evening"}
              ,{" "}
              <span className="text-gradient">
                {user?.full_name?.split(" ")[0] || user?.username || "Dev"}
              </span>{" "}
              👋
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Stats row */}
          {stats && (
            <div className="stats-row animate-fade-up animate-fade-up-delay-1">
              <div className="stat-card">
                <div className="stat-icon">⏱</div>
                <div className="stat-value">{stats.weekly_hours.toFixed(1)}h</div>
                <div className="stat-label">Hours this week</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-value">{stats.total_activities}</div>
                <div className="stat-label">Activities logged</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔥</div>
                <div className="stat-value">{stats.current_streak}</div>
                <div className="stat-label">
                  {stats.current_streak === 1 ? "Day streak" : "Days streak"}
                </div>
              </div>
            </div>
          )}

          {/* Quick log CTA */}
          <div
            className="card animate-fade-up animate-fade-up-delay-2"
            style={{
              background:
                "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(34,211,238,0.08) 100%)",
              border: "1px solid rgba(99,102,241,0.25)",
              padding: "20px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  marginBottom: 2,
                }}
              >
                ✏️ What did you build today?
              </p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Log your activity and update the team feed in real time.
              </p>
            </div>
            <Link href="/dashboard/log" className="btn btn-primary">
              Log Activity →
            </Link>
          </div>

          {/* Charts */}
          {stats && (
            <div className="animate-fade-up animate-fade-up-delay-3">
              <StatsChart stats={stats} />
            </div>
          )}

          {/* Live Feed */}
          <div className="animate-fade-up">
            <ActivityFeed onConnectionChange={handleConnectionChange} />
          </div>
        </div>

        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <div className="dashboard-sidebar">
          {/* Leaderboard */}
          {stats && stats.leaderboard.length > 0 && (
            <div className="card card-body animate-fade-up">
              <h3 className="section-title" style={{ marginBottom: 16 }}>
                🏆 Leaderboard
              </h3>
              <div className="leaderboard-list">
                {stats.leaderboard.slice(0, 8).map((entry, i) => (
                  <div key={entry.user.id} className="lb-item">
                    <span
                      className={`lb-rank ${
                        i === 0 ? "top-1" : i === 1 ? "top-2" : i === 2 ? "top-3" : ""
                      }`}
                    >
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`}
                    </span>
                    <div className="lb-avatar">
                      {(entry.user.full_name || entry.user.username)
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div className="lb-info">
                      <div className="lb-name">
                        {entry.user.full_name || entry.user.username}
                      </div>
                      <div className="lb-sub">
                        {entry.activity_count} activities
                      </div>
                    </div>
                    <div className="lb-hours">{entry.total_hours.toFixed(1)}h</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User profile card */}
          {user && (
            <div className="card card-body animate-fade-up animate-fade-up-delay-1">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: "var(--accent-gradient)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 20,
                    color: "white",
                    flexShrink: 0,
                    boxShadow: "0 0 20px rgba(99,102,241,0.3)",
                  }}
                >
                  {(user.full_name || user.username).charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {user.full_name || user.username}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    @{user.username}
                  </div>
                </div>
              </div>

              {user.bio && (
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                    marginBottom: 16,
                  }}
                >
                  {user.bio}
                </p>
              )}

              <div className="divider" />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                }}
              >
                {[
                  { label: "This week", value: `${stats?.weekly_hours.toFixed(1) || 0}h` },
                  { label: "Activities", value: stats?.total_activities || 0 },
                  { label: "Streak", value: `${stats?.current_streak || 0}d 🔥` },
                ].map((s) => (
                  <div key={s.label} style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        background: "var(--accent-gradient)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                      }}
                    >
                      {s.value}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              <Link href="/dashboard/profile" className="btn btn-secondary btn-full btn-sm">
                Edit Profile
              </Link>
            </div>
          )}

          {/* Quick category legend */}
          <div className="card card-body animate-fade-up animate-fade-up-delay-2">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: "var(--text-secondary)" }}>
              ACTIVITY TYPES
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(
                [
                  { color: "#6366f1", icon: "✨", label: "Feature" },
                  { color: "#f43f5e", icon: "🐛", label: "Bug Fix" },
                  { color: "#f59e0b", icon: "👀", label: "Code Review" },
                  { color: "#22d3ee", icon: "📚", label: "Learning" },
                  { color: "#a78bfa", icon: "🤝", label: "Meeting" },
                  { color: "#10b981", icon: "⚙️", label: "DevOps" },
                  { color: "#94a3b8", icon: "📝", label: "Other" },
                ] as const
              ).map((c) => (
                <div
                  key={c.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13,
                    color: "var(--text-secondary)",
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: c.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ marginRight: 4 }}>{c.icon}</span>
                  {c.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
