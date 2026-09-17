"use client";

import { useEffect, useState } from "react";
import type { Project } from "./projectTypes";

export default function ProjectModal({
  open,
  onClose,
  project,
}: {
  open: boolean;
  onClose: () => void;
  project: Project | null;
}) {
  const [tab, setTab] = useState<"mechanical" | "hardware">("mechanical");
  const [showPhotos, setShowPhotos] = useState(false);

  const tabs = project?.tabs ?? [];
  const hasTabs = tabs.length > 0;
  const hasStory = (project?.story?.length ?? 0) > 0;

  // ✅ Reset state safely
  useEffect(() => {
    if (!open) return;

    setTab("mechanical");
    setShowPhotos(!hasTabs && !hasStory); // auto gallery if no tabs
  }, [open, project?.id, hasTabs, hasStory]);

  // ✅ ESC + scroll lock
  useEffect(() => {
    if (!open) return;
  
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
  
    document.addEventListener("keydown", onKeyDown);
  
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
  
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
  
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
  
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
    };
  }, [open, onClose]);
  

  // ✅ Early return AFTER hooks
  if (!open || !project) return null;

  const activeTab = tabs.find((t) => t.key === tab) ?? tabs[0];

  return (
    <div
      className="cs-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cs-card" onMouseDown={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="cs-topbar">

          {hasTabs && !hasStory && (
            <>
              <div className="cs-cornerCad">
                {project.cornerCad?.src ? (
                  <img
                    src={project.cornerCad.src}
                    alt={project.cornerCad.alt ?? "CAD preview"}
                    className="cs-cornerCadImg"
                  />
                ) : (
                  <div className="cs-cornerCadPlaceholder">
                    Full 3d cad in corner
                  </div>
                )}
              </div>

              <div className="cs-tabs">
                <button
                  className={`cs-tab ${tab === "mechanical" ? "active" : ""}`}
                  onClick={() => setTab("mechanical")}
                  type="button"
                >
                  Mechanical
                </button>
                <button
                  className={`cs-tab ${tab === "hardware" ? "active" : ""}`}
                  onClick={() => setTab("hardware")}
                  type="button"
                >
                  Hardware
                </button>
              </div>

              <button
                className="cs-photosBtn"
                type="button"
                onClick={() => setShowPhotos((v) => !v)}
              >
                {showPhotos ? (
                  <>
                    view
                    <br />
                    descriptions
                  </>
                ) : (
                  <>
                    view more
                    <br />
                    photos
                  </>
                )}
              </button>
            </>
          )}

          <button
            className="cs-close"
            onClick={onClose}
            aria-label="Close"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Body */}
<div className="cs-body">
  {hasStory ? (
    <div className="story-wrap">

      {/* HERO */}
      <div className="story-hero">
        <div className="story-kicker">
          JETSON · HARDWARE SYSTEMS ENGINEERING
        </div>

        <h1 className="story-title">
          {project.title}
        </h1>

        <p className="story-subtitle">
          Replacing a proprietary wired HVAC communication link
          with a transparent wireless bridge.
        </p>

        <div className="story-tags">
          <span>STM32</span>
          <span>RS-485</span>
          <span>LoRa</span>
          <span>Altium</span>
          <span>C</span>
          <span>Oscilloscope</span>
        </div>
      </div>

      {/* ROADMAP */}
      <div className="story-roadmap">
        <div className="story-line" />

        {project.story?.map((step, index) => (
          <section
          className={`story-step ${
            index % 2 === 0 ? "story-left" : "story-right"
          }`}
          key={step.number}
        >
          {/* CENTER NUMBER */}
          <div className="story-node">
            {step.number}
          </div>
        
          {/* TEXT */}
          <div className="story-content">
            {step.eyebrow && (
              <div className="story-eyebrow">
                {step.eyebrow}
              </div>
            )}
        
            <h2>{step.title}</h2>
        
            {step.description && (
              <p className="story-description">
                {step.description}
              </p>
            )}
        
            {step.stats && (
              <div className="story-stats">
                {step.stats.map((stat) => (
                  <div
                    className="story-stat"
                    key={stat.label}
                  >
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            )}
        
            {step.flow && (
              <div className="story-flow">
                {step.flow.map((item, i) => (
                  <div
                    className="story-flow-piece"
                    key={item + i}
                  >
                    <span>{item}</span>
        
                    {i < step.flow!.length - 1 && (
                      <span className="story-arrow">→</span>
                    )}
                  </div>
                ))}
              </div>
            )}
        
            {step.bullets && (
              <ul className="story-bullets">
                {step.bullets.map((bullet, i) => (
                  <li key={i}>{bullet}</li>
                ))}
              </ul>
            )}
        
            {step.highlight && (
              <div className="story-highlight">
                {step.highlight}
              </div>
            )}
          </div>
        
          {/* IMAGE — SEPARATE FROM TEXT */}
          {step.image && (
            <div className="story-media">
              <img
                className="story-image"
                src={step.image.src}
                alt={step.image.alt ?? step.title}
              />
            </div>
          )}
        </section>
        ))}
      </div>
    </div>

  ) : hasTabs && !showPhotos ? (
    <div className="cs-blocks">
              {activeTab?.blocks?.map((b, idx) => {
  const media = b.leftMedia;

  return (
    <div
      key={idx}
      className="cs-row"
      style={{
        display: "grid",
        gridTemplateColumns: media
          ? "minmax(240px, 380px) 1fr"
          : "1fr",
        gap: 18,
        alignItems: "start",
      }}
    >
      {media && (
        <div className="cs-left">
          {media.type === "image" && (
            <img
              className="cs-leftMedia"
              src={media.src}
              alt={media.alt ?? b.title}
            />
          )}

          {media.type === "video" && (
            <video
              className="cs-leftMedia"
              src={media.src}
              poster={media.poster}
              controls
              playsInline
            />
          )}

          {media.type === "cad" && (
            <model-viewer
              src={media.src}
              poster={media.poster}
              className="cs-leftMedia cs-leftCad"
              camera-controls
              auto-rotate
              alt={media.alt ?? b.title}
            />
          )}
        </div>
      )}

      <div className="cs-right">
        <div className="cs-heading">{b.title}</div>
        <ul className="cs-bullets">
          {b.bullets.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>
    </div>
  );
})}

            </div>
          ) : (
            <div className="cs-photosGrid">
              {(project.gallery ?? []).map((img, i) => (
                <img
                  key={img.src + i}
                  className="cs-photo"
                  src={img.src}
                  alt={img.alt ?? ""}
                />
              ))}
              {(!project.gallery || project.gallery.length === 0) && (
                <div className="cs-empty">
                  No photos set for this project.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
