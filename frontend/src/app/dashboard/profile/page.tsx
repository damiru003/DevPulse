"use client";
import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { getMeApi, getMyActivitiesApi, getStatsApi, updateProfileApi, deleteActivityApi, hasToken } from "@/lib/api";
import type { User, Activity, StatsResponse } from "@/types";
import { CATEGORY_META } from "@/types";
import { formatDistanceToNow } from "date-fns";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasToken()) {
      router.replace("/login");
      return;
    }
    Promise.all([getMeApi(), getMyActivitiesApi(20), getStatsApi()])
      .then(([u, acts, s]) => {
        setUser(u);
        setActivities(acts);
        setStats(s);
        setEditForm({ full_name: u.full_name || "", bio: u.bio || "" });
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveError("");
    try {
      const updated = await updateProfileApi({
        full_name: editForm.full_name || undefined,
        bio: editForm.bio || undefined,
      });
      setUser(updated);
      setEditing(false);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteActivity(id: string) {
    if (!confirm("Delete this activity?")) return;
    await deleteActivityApi(id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
  }

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: "100vh" }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <>
      <Navbar user={user} />

      <div className="profile-page">
        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <div className="card card-body animate-fade-up" style={{ marginBottom: 24 }}>
          <div className="profile-hero">
            <div className="profile-avatar-lg">
              {(user?.full_name || user?.username || "?").charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              {editing ? (
                <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {saveError && <div className="alert alert-error"><span>⚠️</span> {saveError}</div>}
                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-name">Full Name</label>
                    <input
                      id="edit-name"
                      type="text"
                      className="form-input"
                      value={editForm.full_name}
                      onChange={(e) => setEditForm((f) => ({ ...f, full_name: e.target.value }))}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-bio">Bio</label>
                    <textarea
                      id="edit-bio"
                      className="form-textarea"
                      value={editForm.bio}
                      onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                      placeholder="Tell your team about yourself..."
                      rows={3}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? <><div className="spinner" /> Saving...</> : "Save Changes"}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="profile-name">{user?.full_name || user?.username}</h1>
                  <p className="profile-username">@{user?.username}</p>
                  {user?.bio && <p className="profile-bio">{user.bio}</p>}

                  <div className="profile-meta">
                    <div className="profile-stat">
                      <span className="profile-stat-value">{stats?.weekly_hours.toFixed(1) || 0}h</span>
                      <span className="profile-stat-label">This Week</span>
                    </div>
                    <div className="profile-stat">
                      <span className="profile-stat-value">{stats?.total_activities || 0}</span>
                      <span className="profile-stat-label">Activities</span>
                    </div>
                    <div className="profile-stat">
                      <span className="profile-stat-value">{stats?.current_streak || 0}🔥</span>
                      <span className="profile-stat-label">Streak</span>
                    </div>
                  </div>

                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 16 }}
                    onClick={() => setEditing(true)}
                  >
                    ✏️ Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Member since */}
          {user?.created_at && (
            <div
              style={{
                marginTop: 16,
                paddingTop: 16,
                borderTop: "1px solid var(--border)",
                fontSize: 13,
                color: "var(--text-muted)",
              }}
            >
              🗓 Member since{" "}
              {new Date(user.created_at).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
              {" · "}
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "2px 8px",
                  borderRadius: 20,
                  background: "rgba(99,102,241,0.1)",
                  color: "var(--accent-primary)",
                  border: "1px solid rgba(99,102,241,0.2)",
                  fontWeight: 600,
                  fontSize: 11,
                }}
              >
                {user.role}
              </span>
            </div>
          )}
        </div>

        {/* ── My Recent Activities ───────────────────────────────────────────── */}
        <div className="animate-fade-up animate-fade-up-delay-1">
          <div className="section-header">
            <h2 className="section-title">📋 My Activities</h2>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
              {activities.length} recent
            </span>
          </div>

          {activities.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <div className="empty-title">No activities yet</div>
                <div className="empty-sub">Start logging your work!</div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {activities.map((activity) => {
                const cat =
                  CATEGORY_META[activity.category as keyof typeof CATEGORY_META] ||
                  CATEGORY_META.other;
                return (
                  <div
                    key={activity.id}
                    className="feed-item"
                    style={{ gridTemplateColumns: "1fr auto" }}
                  >
                    <div className="feed-content">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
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
                        <span className="hours-badge">⏱ {activity.hours_spent}h</span>
                      </div>
                      <span className="feed-user" style={{ marginTop: 4 }}>
                        {activity.title}
                      </span>
                      {activity.description && (
                        <span className="feed-title" style={{ fontSize: 13 }}>
                          {activity.description}
                        </span>
                      )}
                      <span style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                        {formatDistanceToNow(new Date(activity.logged_at), { addSuffix: true })}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDeleteActivity(activity.id)}
                      className="btn btn-danger btn-sm"
                      title="Delete activity"
                      style={{ alignSelf: "flex-start" }}
                    >
                      🗑
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
