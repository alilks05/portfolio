"use client";
import { useRef, useEffect, useState, type ReactNode } from "react";
import type { Showcase } from "./showcase";
import dynamic from "next/dynamic";
import ModelViewerClient from "./ModelViewerClient";

const AssemblyViewer = dynamic(() => import("./AssemblyViewer"), {
  ssr: false,
});

function Dialog({
  label,
  children,
  close,
  css,
}: {
  label: string;
  children: ReactNode;
  close: () => void;
  css: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={css}
      aria-label={label}
      ref={ref}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {children}
    </dialog>
  );
}

type Preview = { src: string; alt: string; cad?: boolean };
function Photo({
  src,
  alt,
  css,
  onPreview,
}: {
  onPreview: (image: Preview) => void;
  src: string;
  alt: string;
  css: string;
}) {
  return (
    <button
      className="zoom-photo"
      aria-label={"Enlarge " + alt}
      onClick={() => onPreview({ src, alt })}
    >
      <img loading="lazy" className={css} src={src} alt={alt} />
    </button>
  );
}

export default function ProjectModal({
  project,
  onClose,
  onMove,
  reduce,
}: {
  project: Showcase;
  onClose: () => void;
  onMove: (delta: number) => void;
  reduce: boolean;
}) {
  const tabs = project.tabs ?? [];
  const hasStory = !!project.story?.length;
  const [tab, setTab] = useState(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const activeTab = tabs[tab];
  return (
    <Dialog css="case-shell" label={project.title} close={onClose}>
      <div className="cs-card" ref={card}>
        <ModelViewerClient />
        <header className="case-bar">
          <strong>{project.short}</strong>
          <button aria-label="Previous project" onClick={() => onMove(-1)}>
            ←
          </button>
          <button aria-label="Next project" onClick={() => onMove(1)}>
            →
          </button>
          <button
            onClick={() =>
              setPreview({ src: project.model, alt: project.short, cad: true })
            }
          >
            Inspect CAD
          </button>
          <button
            className="case-close"
            aria-label="Close project"
            onClick={onClose}
          >
            ✕
          </button>
          {!!tabs.length && (
            <div className="case-tabs">
              {tabs.map(({ key, label }, i) => (
                <button
                  key={key}
                  aria-pressed={tab === i}
                  onClick={() => {
                    setTab(i);
                    card.current!.scrollTop = 0;
                  }}
                >
                  {label}
                </button>
              ))}
              {!!project.gallery?.length && (
                <button
                  aria-pressed={tab === tabs.length}
                  onClick={() => {
                    setTab(tabs.length);
                    card.current!.scrollTop = 0;
                  }}
                >
                  Photos
                </button>
              )}
            </div>
          )}
        </header>
        <div className="cs-body">
          {!hasStory && (
            <section className="case-summary">
              <div className="eyeline">{project.context}</div>
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
              {project.note && <p>{project.note}</p>}
            </section>
          )}
          {hasStory ? (
            <div className="story-wrap">
              {/* HERO */}
              <div className="story-hero">
                <div className="story-kicker">
                  JETSON · HARDWARE SYSTEMS ENGINEERING
                </div>

                <h1 className="story-title">{project.title}</h1>

                <p className="story-subtitle">
                  Replacing a proprietary wired HVAC communication link with a
                  transparent wireless bridge.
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
                    <div className="story-node">{step.number}</div>

                    {/* TEXT */}
                    <div className="story-content">
                      {step.eyebrow && (
                        <div className="story-eyebrow">{step.eyebrow}</div>
                      )}

                      <h2>{step.title}</h2>

                      {step.description && (
                        <p className="story-description">{step.description}</p>
                      )}

                      {step.stats && (
                        <div className="story-stats">
                          {step.stats.map((stat) => (
                            <div className="story-stat" key={stat.label}>
                              <strong>{stat.value}</strong>
                              <span>{stat.label}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {step.flow && (
                        <div className="story-flow">
                          {step.flow.map((item, i) => (
                            <div className="story-flow-piece" key={item + i}>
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
                        <div className="story-highlight">{step.highlight}</div>
                      )}
                    </div>

                    {/* IMAGE — SEPARATE FROM TEXT */}
                    {step.image && (
                      <div className="story-media">
                        <Photo
                          onPreview={setPreview}
                          css="story-image"
                          src={step.image.src}
                          alt={step.image.alt ?? step.title}
                        />
                      </div>
                    )}
                  </section>
                ))}
              </div>
            </div>
          ) : activeTab ? (
            <div className="cs-blocks">
              {activeTab?.blocks?.map((b) => {
                const media = b.leftMedia;

                return (
                  <div
                    key={b.title}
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
                          <Photo
                            onPreview={setPreview}
                            css="cs-leftMedia"
                            src={media.src}
                            alt={media.alt ?? b.title}
                          />
                        )}

                        {media.type === "video" && (
                          <video
                            preload="none"
                            className="cs-leftMedia"
                            src={media.src}
                            poster={media.poster}
                            controls
                            playsInline
                          />
                        )}

                        {media.type === "cad" && (
                          <>
                            <model-viewer
                              src={media.src}
                              poster={media.poster}
                              className="cs-leftMedia cs-leftCad"
                              camera-controls
                              auto-rotate={!reduce || undefined}
                              alt={media.alt ?? b.title}
                            />
                            <button
                              className="inspect-link"
                              onClick={() =>
                                setPreview({
                                  src: media.src,
                                  alt: b.title,
                                  cad: true,
                                })
                              }
                            >
                              Inspect fullscreen ↗
                            </button>
                          </>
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
                <Photo
                  onPreview={setPreview}
                  key={img.src + i}
                  css="cs-photo"
                  src={img.src}
                  alt={img.alt || project.short}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {preview && (
        <Dialog
          css="media-view"
          label={preview.alt}
          close={() => setPreview(null)}
        >
          <button aria-label="Close preview" onClick={() => setPreview(null)}>
            ✕
          </button>
          {preview.cad ? (
            <AssemblyViewer
              src={preview.src}
              alt={preview.alt}
              reduce={reduce}
            />
          ) : (
            <img src={preview.src} alt={preview.alt} />
          )}
        </Dialog>
      )}
    </Dialog>
  );
}
