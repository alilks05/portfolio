"use client";

import { useEffect, useState } from "react";

export default function ScrollCue({ onNext }: { onNext?: () => void }) {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let timer: number;
    function restart() {
      window.clearTimeout(timer);
      setIdle(false);
      timer = window.setTimeout(() => setIdle(true), 2400);
    }
    restart();
    window.addEventListener("scroll", restart, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", restart);
    };
  }, []);

  if (!idle) return null;
  const hint = (
    <>
      <svg
        width="18"
        height="22"
        viewBox="0 0 18 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 5l6 6 6-6M3 12l6 6 6-6" />
      </svg>
      <span className="wheel-hint">Scroll</span>
      <span className="touch-hint">Swipe up</span>
      {onNext ? "for next project" : "to explore"}
    </>
  );
  return onNext ? (
    <button className="scroll-cue" onClick={onNext} aria-label="Next project">
      {hint}
    </button>
  ) : (
    <a className="scroll-cue" href="#story">
      {hint}
    </a>
  );
}
