"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import ScrollCue from "./ScrollCue";
import ProjectModal from "./ProjectModal";
import { projects } from "./showcase";

const StoryCadStage = dynamic(() => import("./StoryCadStage"), { ssr: false });
const count = projects.length;
const number = (n: number) => String(n).padStart(2, "0");
function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export default function ScrollStory() {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const root = section.current!;
    const pin = stage.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduce(motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "240px" },
    );
    observer.observe(root);
    let top = 0,
      travel = 1;
    function update() {
      const y = top - root.getBoundingClientRect().top;
      setPosition(Math.max(0, Math.min(count, (y * count) / travel)));
    }
    function measure() {
      top = parseFloat(getComputedStyle(pin).top);
      travel = Math.max(1, root.clientHeight - pin.offsetHeight);
      update();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    resize.observe(pin);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      motion.removeEventListener("change", syncMotion);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const index = Math.min(count - 1, Math.floor(position));
  const project = projects[index];
  const yaw = reduce ? 45 : 45 + 360 * (index + smooth(position - index));
  // The midpoint of each quarter-segment crossfade is the project boundary.
  const opacity = projects.map((_, i) =>
    reduce
      ? Number(i === index)
      : (i === 0 ? 1 : smooth((position - i) * 4 + 0.5)) *
        (i === count - 1 ? 1 : smooth((i + 1 - position) * 4 + 0.5)),
  );

  function jump(i: number, instant = false) {
    const root = section.current!;
    const pin = stage.current!;
    const start =
      root.getBoundingClientRect().top +
      window.scrollY -
      parseFloat(getComputedStyle(pin).top);
    const step = (root.clientHeight - pin.offsetHeight) / count;
    window.scrollTo({
      top: start + step * (i + 0.25),
      behavior: instant || reduce ? "instant" : "smooth",
    });
  }

  return (
    <div className="project-track" ref={section}>
      {projects.map((item, i) => (
        <span
          key={item.id}
          className="jump-target"
          id={"project-" + item.id}
          style={{
            top: `calc((100% - var(--stage-height)) * ${(i + 0.25) / count})`,
          }}
        />
      ))}
      <div ref={stage} className="project-stage">
        <div className="project-status">
          <span>Selected projects</span>
          {!open && index < count - 1 && (
            <ScrollCue onNext={() => jump(index + 1)} />
          )}
          <span>
            {number(index + 1)} / {number(count)}
          </span>
        </div>
        <div className="project-copy" aria-live="polite">
          <div key={project.id} style={{ opacity: opacity[index] }}>
            <div className="eyeline">{project.category}</div>
            <h2>{project.title}</h2>
            <div className="project-context">{project.context}</div>
            <p>{project.summary}</p>
            <div className="tech-list">
              {project.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </div>
          <button
            className="action primary"
            onClick={() => {
              setSelected(index);
              setOpen(true);
            }}
          >
            View project <span aria-hidden>↗</span>
          </button>
        </div>
        <div
          className="project-cad"
          role="img"
          aria-label={project.short + " rotating CAD assembly"}
        >
          {near && <StoryCadStage index={index} opacity={opacity} yaw={yaw} />}
        </div>
        <nav className="project-rail" aria-label="Choose a project">
          {projects.map((item, i) => (
            <button
              key={item.id}
              aria-label={item.short}
              aria-current={i === index ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span>{item.short}</span>
            </button>
          ))}
        </nav>
      </div>
      {open && (
        <ProjectModal
          key={selected}
          project={projects[selected]}
          onClose={() => {
            setOpen(false);
            if (selected !== index) jump(selected, true);
          }}
          onMove={(delta) => setSelected((selected + delta + count) % count)}
          reduce={reduce}
        />
      )}
    </div>
  );
}
