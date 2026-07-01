import asyncio
import json
from datetime import datetime
from fastapi import WebSocket
from typing import Any


class ConnectionManager:
    """Manages all active WebSocket connections for the live feed."""

    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        async with self._lock:
            self.active_connections.append(websocket)

    async def disconnect(self, websocket: WebSocket):
        async with self._lock:
            if websocket in self.active_connections:
                self.active_connections.remove(websocket)

    async def broadcast(self, message: dict[str, Any]):
        """Broadcast a JSON message to all connected clients."""
        if not self.active_connections:
            return

        data = json.dumps(message, default=str)
        dead = []
        for ws in list(self.active_connections):
            try:
                await ws.send_text(data)
            except Exception:
                dead.append(ws)

        # Clean up dead connections
        for ws in dead:
            await self.disconnect(ws)

    @property
    def connection_count(self) -> int:
        return len(self.active_connections)


manager = ConnectionManager()


def make_activity_event(activity_data: dict[str, Any]) -> dict[str, Any]:
    return {
        "type": "new_activity",
        "payload": activity_data,
        "timestamp": datetime.utcnow().isoformat(),
    }


def make_system_event(message: str) -> dict[str, Any]:
    return {
        "type": "system",
        "payload": {"message": message},
        "timestamp": datetime.utcnow().isoformat(),
    }
