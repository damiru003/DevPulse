"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createActivityApi } from "@/lib/api";
import type { ActivityCategory } from "@/types";
import { CATEGORY_META } from "@/types";

export default function ActivityForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "feature" as ActivityCategory,
    hours_spent: "",
    tags: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const hours = parseFloat(form.hours_spent);
    if (isNaN(hours) || hours <= 0 || hours > 24) {
      setError("Hours must be between 0.1 and 24");
      return;
    }

    setLoading(true);
    try {
      await createActivityApi({
        title: form.title,
        description: form.description || undefined,
        category: form.category,
        hours_spent: hours,
        tags: form.tags || undefined,
      });
      setSuccess(true);
      setForm({ title: "", description: "", category: "feature", hours_spent: "", tags: "" });
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to log activity");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {error && (
          <div className="alert alert-error">
            <span>⚠️</span> {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <span>✅</span> Activity logged! Redirecting to dashboard...
          </div>
        )}

        {/* Category selector */}
        <div className="form-group">
          <label className="form-label">Category</label>
          <div className="category-grid">
            {(Object.entries(CATEGORY_META) as [ActivityCategory, typeof CATEGORY_META[ActivityCategory]][]).map(
              ([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => update("category", key)}
                  className={`category-option ${form.category === key ? "selected" : ""}`}
                  style={
                    form.category === key
                      ? {
                          borderColor: meta.color,
                          background: `${meta.color}18`,
                          color: meta.color,
                          boxShadow: `0 0 12px ${meta.color}30`,
                        }
                      : {}
                  }
                >
                  <span className="category-emoji">{meta.icon}</span>
                  {meta.label}
                </button>
              )
            )}
          </div>
        </div>

        {/* Title */}
        <div className="form-group">
          <label className="form-label" htmlFor="act-title">
            What did you work on? *
          </label>
          <input
            id="act-title"
            type="text"
            className="form-input"
            placeholder="e.g. Implemented JWT auth middleware"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            required
            maxLength={200}
          />
        </div>

        <div className="form-grid">
          {/* Hours */}
          <div className="form-group">
            <label className="form-label" htmlFor="act-hours">
              Hours Spent *
            </label>
            <input
              id="act-hours"
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              className="form-input"
              placeholder="e.g. 2.5"
              value={form.hours_spent}
              onChange={(e) => update("hours_spent", e.target.value)}
              required
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label" htmlFor="act-tags">
              Tags{" "}
              <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>
                (comma-separated)
              </span>
            </label>
            <input
              id="act-tags"
              type="text"
              className="form-input"
              placeholder="react, typescript, api"
              value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
            />
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="act-desc">
            Description{" "}
            <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>
              (optional)
            </span>
          </label>
          <textarea
            id="act-desc"
            className="form-textarea"
            placeholder="Add more context about what you accomplished..."
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={4}
          />
        </div>

        {/* Preview */}
        <div
          style={{
            padding: "16px",
            borderRadius: "var(--radius-md)",
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.5px" }}>
            Preview
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span
              className="badge"
              style={{
                background: `${CATEGORY_META[form.category].color}20`,
                color: CATEGORY_META[form.category].color,
                border: `1px solid ${CATEGORY_META[form.category].color}40`,
              }}
            >
              {CATEGORY_META[form.category].icon} {CATEGORY_META[form.category].label}
            </span>
            <span style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: 500 }}>
              {form.title || "Your activity title"}
            </span>
            {form.hours_spent && (
              <span className="hours-badge">⏱ {form.hours_spent}h</span>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-full"
          disabled={loading || success}
        >
          {loading ? (
            <><div className="spinner" /> Logging activity...</>
          ) : success ? (
            "✅ Logged!"
          ) : (
            "Log Activity →"
          )}
        </button>
      </div>
    </form>
  );
}
