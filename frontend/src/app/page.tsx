import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DevPulse — Real-Time Developer Activity Dashboard",
};

export default function LandingPage() {
  return (
    <div className="landing-hero">
      <div className="hero-eyebrow">
        <span>⚡</span> Real-Time · WebSocket · FastAPI · Next.js
      </div>

      <h1 className="hero-title animate-fade-up">
        Where Developer
        <br />
        <span className="hero-gradient-text">Progress Lives.</span>
      </h1>

      <p className="hero-sub animate-fade-up animate-fade-up-delay-1">
        Log your daily work, watch your team&apos;s activity feed update live,
        and see who&apos;s crushing it on the leaderboard.
      </p>

      <div className="hero-cta animate-fade-up animate-fade-up-delay-2">
        <Link href="/register" className="btn btn-primary btn-lg">
          Get Started Free →
        </Link>
        <Link href="/login" className="btn btn-secondary btn-lg">
          Sign In
        </Link>
      </div>

      <div className="hero-features animate-fade-up animate-fade-up-delay-3">
        {[
          "Live WebSocket feed",
          "JWT Authentication",
          "Stats & charts",
          "Team leaderboard",
          "PostgreSQL powered",
          "SSR with Next.js",
        ].map((f) => (
          <div key={f} className="hero-feature">
            <div className="hero-feature-dot" />
            {f}
          </div>
        ))}
      </div>
    </div>
  );
}
