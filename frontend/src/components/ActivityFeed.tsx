"use client";
import { useState, useEffect, useCallback } from "react";
import { useActivityFeed } from "@/lib/websocket";
import { getActivitiesApi } from "@/lib/api";
import type { Activity } from "@/types";
import { CATEGORY_META } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ActivityFeedProps {
  onConnectionChange?: (connected: boolean) => void;
}

export default function ActivityFeed({ onConnectionChange }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const handleNewActivity = useCallback((activity: Activity) => {
    setActivities((prev) => [activity, ...prev].slice(0, 100));
    setFreshIds((prev) => new Set([...prev, activity.id]));
    setTimeout(() => {
      setFreshIds((prev) => {
        const next = new Set(prev);
        next.delete(activity.id);
        return next;
      });
    }, 4000);
  }, []);

  const { connected, systemMsg } = useActivityFeed(handleNewActivity);

  useEffect(() => {
    onConnectionChange?.(connected);
  }, [connected, onConnectionChange]);

  useEffect(() => {
    getActivitiesApi(50)
      .then(setActivities)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">🔴 Live Team Feed</h2>
        <div className="flex items-center gap-8">
          {systemMsg && (
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{systemMsg}</span>
          )}
          <span
            className="section-badge"
            style={{
              background: connected ? "rgba(16,185,129,0.15)" : "rgba(148,163,184,0.1)",
              color: connected ? "var(--success)" : "var(--text-muted)",
              border: `1px solid ${connected ? "rgba(16,185,129,0.3)" : "var(--border)"}`,
            }}
          >
            {connected ? "● LIVE" : "○ Connecting"}
          </span>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <div className="empty-title">No activities yet</div>
            <div className="empty-sub">Be the first to log your work today!</div>
          </div>
        </div>
      ) : (
        <div className="feed-container">
          {activities.map((activity) => {
            const cat = CATEGORY_META[activity.category as keyof typeof CATEGORY_META] || CATEGORY_META.other;
            const initials = (activity.user.full_name || activity.user.username)
              .charAt(0)
              .toUpperCase();
            const isFresh = freshIds.has(activity.id);

            return (
              <div
                key={activity.id}
                className={`feed-item ${isFresh ? "fresh" : ""}`}
              >
                <div className="feed-avatar">{initials}</div>

                <div className="feed-content">
                  <span className="feed-user">
                    {activity.user.full_name || activity.user.username}
                    <span style={{ color: "var(--text-muted)", fontWeight: 400, marginLeft: 4 }}>
                      @{activity.user.username}
                    </span>
                  </span>
                  <span className="feed-title">{activity.title}</span>
                  {activity.description && (
                    <span
                      style={{
                        fontSize: 13,
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {activity.description}
                    </span>
                  )}
                  <div className="feed-meta">
                    <span
                      className="badge"
                      style={{
                        background: `${cat.color}20`,
                        color: cat.color,
                        border: `1px solid ${cat.color}40`,
                      }}
                    >
                      {cat.icon} {cat.label}
                    </span>
                    <span className="hours-badge">
                      ⏱ {activity.hours_spent}h
                    </span>
                    {activity.tags && (
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        #{activity.tags.split(",")[0].trim()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="feed-time">
                  {formatDistanceToNow(new Date(activity.logged_at), { addSuffix: true })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
