import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevPulse — Real-Time Developer Activity Dashboard",
  description:
    "Track your team's daily coding activity in real time. Log tasks, monitor progress, and celebrate wins together.",
  keywords: ["developer dashboard", "activity tracker", "real-time", "team productivity"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="bg-orbs" />
        <div className="page-wrapper">{children}</div>
      </body>
    </html>
  );
}
