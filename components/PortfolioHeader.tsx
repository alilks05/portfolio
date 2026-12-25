"use client";
import PlayReel from "./PlayReel";
import { useEffect, useState } from "react";
export default function PortfolioHeader() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = scrollY;
    function scroll() {
      if (Math.abs(scrollY - last) < 6 && scrollY > 80) return;
      setHidden(scrollY > 80 && scrollY > last);
      last = scrollY;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header className={"portfolio-header" + (hidden ? " away" : "")}>
      <a className="identity" href="/scroll-cad#intro">
        AL<span>.</span>
      </a>
      <nav aria-label="Portfolio">
        {["Projects", "Experience", "Skills", "Contact"].map((name, i) => (
          <a
            key={name}
            href={
              "/scroll-cad#" + ["story", "experiences", "skills", "contact"][i]
            }
          >
            {name}
          </a>
        ))}
      </nav>
      <div className="resume">
        <a href="/Ali_Lakhani_Resume.pdf" target="_blank" rel="noreferrer">
          Resume ↗
        </a>
        <PlayReel />
      </div>
    </header>
  );
}
