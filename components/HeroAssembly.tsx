"use client";
import { useEffect, useState } from "react";
import ModelViewerClient from "./ModelViewerClient";

export default function HeroAssembly() {
  const [rotate, setRotate] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setRotate(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  return (
    <div className="hero-assembly">
      <ModelViewerClient />
      <model-viewer
        src="/models/beam_balancer.glb"
        alt="Servo-driven ball and beam assembly"
        camera-controls
        auto-rotate={rotate || undefined}
        rotation-per-second="10deg"
        interaction-prompt="none"
        camera-orbit="25deg 70deg auto"
      />
      <button onClick={() => setRotate(!rotate)}>
        {rotate ? "Pause" : "Rotate"}
      </button>
      <span>Ball & beam · Drag to inspect</span>
    </div>
  );
}
