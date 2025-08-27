import { useEffect } from "react";
import { API_BASE } from "../lib/constants";

export default function useRealtime(userId, setFeed) {
  useEffect(() => {
    let closed = false;
    const source = new EventSource(`${API_BASE}/events/stream?userId=${encodeURIComponent(userId)}`);

    const onMessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "snapshot" || msg.type === "patch") {
          setFeed(prev => ({ ...prev, ...msg.payload, lastUpdatedAt: new Date().toISOString() }));
        }
      } catch {}
    };

    const onError = () => { if (!closed) source.close(); };

    source.addEventListener("message", onMessage);
    source.addEventListener("error", onError);

    return () => { closed = true; try { source.close(); } catch {} };
  }, [userId, setFeed]);
}
