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

export default function PlayReel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={styles.launch}
        aria-label="Play CAD presentation"
        title="Play CAD presentation"
        onClick={() => setOpen(true)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M4 2.6 Q4 1.5 5 2 L14 7.4 Q15 8 14 8.6 L5 14 Q4 14.5 4 13.4Z"
            fill="currentColor"
          />
        </svg>
      </button>
      {open &&
        createPortal(<Screen close={() => setOpen(false)} />, document.body)}
    </>
  );
}
