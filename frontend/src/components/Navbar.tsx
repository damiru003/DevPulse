"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";
import type { User } from "@/types";

interface NavbarProps {
  user?: User | null;
  wsConnected?: boolean;
}

export default function Navbar({ user, wsConnected = false }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/dashboard/log", label: "Log Activity", icon: "✏️" },
    { href: "/dashboard/profile", label: "Profile", icon: "👤" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/dashboard" className="navbar-brand">
          <div className="navbar-logo">⚡</div>
          <span className="navbar-name">DevPulse</span>
        </Link>

        <div className="navbar-nav">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${pathname === link.href ? "active" : ""}`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <div className="ws-indicator" title={wsConnected ? "Live feed connected" : "Connecting..."}>
            <div className={`ws-dot ${wsConnected ? "connected" : ""}`} />
            <span>{wsConnected ? "Live" : "..."}</span>
          </div>

          {user && (
            <Link href="/dashboard/profile" className="avatar-btn" title={user.username}>
              {(user.full_name || user.username).charAt(0).toUpperCase()}
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="btn btn-secondary btn-sm"
            title="Sign out"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
