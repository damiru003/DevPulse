"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { StatsResponse } from "@/types";
import { CATEGORY_META } from "@/types";
import { format, parseISO } from "date-fns";

interface StatsChartProps {
  stats: StatsResponse;
}

const CustomBarTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "rgba(13,13,26,0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 10,
          padding: "10px 14px",
          fontSize: 13,
        }}
      >
        <div style={{ color: "var(--text-secondary)", marginBottom: 4 }}>{label}</div>
        <div style={{ color: "#22d3ee", fontWeight: 700 }}>
          ⏱ {payload[0].value}h logged
        </div>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "rgba(13,13,26,0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 10,
          padding: "10px 14px",
          fontSize: 13,
        }}
      >
        <div style={{ color: "var(--text-primary)", fontWeight: 600 }}>
          {payload[0].name}
        </div>
        <div style={{ color: "#6366f1" }}>{payload[0].value}h</div>
      </div>
    );
  }
  return null;
};

export default function StatsChart({ stats }: StatsChartProps) {
  const barData = stats.daily_stats.map((d) => ({
    date: (() => {
      try {
        return format(parseISO(d.date), "EEE dd");
      } catch {
        return d.date;
      }
    })(),
    hours: Number(d.hours.toFixed(1)),
    count: d.count,
  }));

  const pieData = stats.category_stats.map((c) => {
    const meta = CATEGORY_META[c.category as keyof typeof CATEGORY_META] || CATEGORY_META.other;
    return {
      name: meta.label,
      value: Number(c.hours.toFixed(1)),
      color: meta.color,
    };
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── Bar Chart: Daily hours ─────────────────────────────────────────── */}
      <div className="chart-card">
        <h3 className="chart-title">⏱ Hours Logged This Week</h3>
        {barData.length === 0 ? (
          <div className="empty-state" style={{ padding: 32 }}>
            <div className="empty-icon">📈</div>
            <div className="empty-title">No data yet</div>
            <div className="empty-sub">Start logging activities to see your chart</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.05)"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(99,102,241,0.08)" }} />
              <Bar dataKey="hours" fill="url(#barGradient)" radius={[6, 6, 0, 0]} maxBarSize={48} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Pie Chart: Category breakdown ──────────────────────────────────── */}
      {pieData.length > 0 && (
        <div className="chart-card">
          <h3 className="chart-title">🎯 Activity by Category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
