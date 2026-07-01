"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ActivityForm from "@/components/ActivityForm";
import { getMeApi, hasToken } from "@/lib/api";
import type { User } from "@/types";

export default function LogActivityPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!hasToken()) {
      router.replace("/login");
      return;
    }
    getMeApi()
      .then(setUser)
      .catch(() => router.replace("/login"));
  }, [router]);

  return (
    <>
      <Navbar user={user} />

      <div className="log-page">
        <div className="animate-fade-up">
          <h1 className="log-page-title">
            Log <span className="text-gradient">Activity</span>
          </h1>
          <p className="log-page-sub">
            Record what you worked on today. Your entry will broadcast live to your team. ⚡
          </p>
        </div>

        <div className="animate-fade-up animate-fade-up-delay-1">
          <ActivityForm />
        </div>
      </div>
    </>
  );
}
