"use client";
import { useEffect, useState } from "react";

export default function ZiplineStatus() {
  const [incoming, setIncoming] = useState(true);

  useEffect(() => {
    const start = Date.parse("2027-01-01T00:00:00-08:00");
    let timer: number;
    function checkStatus() {
      const remaining = start - Date.now();
      setIncoming(remaining > 0);
      if (remaining > 0) {
        timer = window.setTimeout(checkStatus, Math.min(remaining, 86_400_000));
      }
    }
    checkStatus();
    return () => window.clearTimeout(timer);
  }, []);

  return incoming ? <span className="incoming">Incoming</span> : null;
}
