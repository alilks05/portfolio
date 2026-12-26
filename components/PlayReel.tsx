"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./Reel.module.css";

const Reel = dynamic(() => import("./Reel"), {
  ssr: false,
  loading: () => <p className={styles.loading}>Preparing CAD presentation…</p>,
});

function Screen({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const activeMedia = [...document.querySelectorAll("video")].filter(
      (v) => !v.paused,
    );
    activeMedia.forEach((v) => v.pause());
    return () => {
      dialog.close();
      activeMedia.forEach((v) => void v.play().catch(() => {}));
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Ali Lakhani CAD presentation"
      className={styles.screen}
      onCancel={close}
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Close presentation"
        onClick={close}
      >
        ✕
      </button>
      <Reel />
    </dialog>
  );
}

export default function PlayReel({ featured = false }: { featured?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={featured ? styles.featured : styles.launch}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {featured && (
          <strong className={styles.prompt} aria-hidden="true">
            <PromptArrow />
            Click to watch!
            <PromptArrow />
          </strong>
        )}
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M4 2.6 Q4 1.5 5 2 L14 7.4 Q15 8 14 8.6 L5 14 Q4 14.5 4 13.4Z"
            fill="currentColor"
          />
        </svg>
        {featured ? (
          <>
            Watch project reel <span>2:11</span>
          </>
        ) : (
          "Watch reel"
        )}
      </button>
      {open &&
        createPortal(<Screen close={() => setOpen(false)} />, document.body)}
    </>
  );
}

function PromptArrow() {
  return (
    <svg
      viewBox="0 0 56 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M51 6 Q12 2 14 38 M3 25 L14 38 L28 26" />
    </svg>
  );
}
