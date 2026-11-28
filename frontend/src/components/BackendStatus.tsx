"use client";

import { useEffect, useState } from "react";

export function BackendStatus() {
  const [ok, setOk] = useState(true);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        const data = await res.json();
        if (alive) setOk(Boolean(data.ok));
      } catch {
        if (alive) setOk(false);
      }
    };
    check();
    const id = setInterval(check, 4000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (ok) return null;
  return (
    <div
      role="alert"
      style={{
        position: "fixed", top: 12, left: "50%", transform: "translateX(-50%)",
        zIndex: 2147483647, background: "#fef2f2", color: "#991b1b",
        border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px",
        fontSize: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      Can&apos;t reach the assistant. Make sure the backend is running on port 9000.
    </div>
  );
}
