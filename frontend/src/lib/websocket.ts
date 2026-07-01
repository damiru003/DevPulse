"use client";
import { useEffect, useRef, useCallback, useState } from "react";
import type { WsEvent, Activity } from "@/types";

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

export function useActivityFeed(onActivity: (activity: Activity) => void) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [systemMsg, setSystemMsg] = useState<string>("");
  const onActivityRef = useRef(onActivity);
  onActivityRef.current = onActivity;

  const connect = useCallback(() => {
    const ws = new WebSocket(`${WS_BASE}/ws/feed`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (event) => {
      try {
        const msg: WsEvent = JSON.parse(event.data);
        if (msg.type === "new_activity") {
          onActivityRef.current(msg.payload as Activity);
        } else if (msg.type === "system") {
          setSystemMsg((msg.payload as { message: string }).message);
        }
      } catch (e) {
        console.error("WS parse error", e);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      // Reconnect after 3 seconds
      setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  return { connected, systemMsg };
}
