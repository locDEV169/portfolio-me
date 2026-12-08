"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "lockiee:intro-seen";
const FADE_DURATION_MS = 550;
const FALLBACK_TIMEOUT_MS = 9000;

type Phase = "playing" | "fading" | "done";

let cachedInitialShow: boolean | null = null;

function subscribeNoop() {
  return () => {};
}

function getServerInitialShow() {
  return true;
}

function getClientInitialShow() {
  if (cachedInitialShow !== null) return cachedInitialShow;

  const introState = document.documentElement.dataset.intro;
  if (introState === "done") {
    cachedInitialShow = false;
    return false;
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let alreadySeen = false;
  try {
    alreadySeen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    alreadySeen = false;
  }

  cachedInitialShow = !reducedMotion && !alreadySeen;
  return cachedInitialShow;
}

export function IntroOverlay() {
  const initialShow = useSyncExternalStore(
    subscribeNoop,
    getClientInitialShow,
    getServerInitialShow,
  );
  const [phase, setPhase] = useState<Phase>("playing");
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const visible = initialShow && phase !== "done";

  const dismiss = useCallback(() => {
    setPhase((current) => {
      if (current !== "playing") return current;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage restrictions (e.g. private mode).
      }
      document.documentElement.dataset.intro = "revealing";
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      fadeTimerRef.current = window.setTimeout(() => {
        document.documentElement.dataset.intro = "done";
        setPhase("done");
      }, FADE_DURATION_MS);
      return "fading";
    });
  }, []);

  useEffect(() => {
    if (!initialShow || phase !== "playing") return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }

    document.addEventListener("keydown", onKeyDown);

    const video = videoRef.current;
    if (video) {
      if (video.ended) {
        const timer = window.setTimeout(dismiss, 0);
        return () => {
          document.removeEventListener("keydown", onKeyDown);
          window.clearTimeout(timer);
        };
      }
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {
          // If browser blocks autoplay, never trap the visitor behind the overlay.
          dismiss();
        });
      }
    }

    const fallbackTimer = window.setTimeout(dismiss, FALLBACK_TIMEOUT_MS);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(fallbackTimer);
    };
  }, [initialShow, phase, dismiss]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  }

  if (!visible) return null;

  return (
    <div
      id="lockiee-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Lockiee intro"
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black transition-opacity duration-[550ms] [transition-timing-function:var(--ease-out)] ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        src="/videos/lockiee-intro.mp4"
        autoPlay
        muted={muted}
        playsInline
        preload="auto"
        onEnded={dismiss}
        onError={dismiss}
        className="h-full w-full object-contain"
      />

      <div className="pointer-events-auto fixed right-5 bottom-5 z-10 flex items-center gap-2 sm:right-8 sm:bottom-8">
        <button
          type="button"
          onClick={toggleMute}
          className="pressable rounded-lg border border-foreground/25 bg-black/60 px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-foreground/85 uppercase backdrop-blur-sm hover:border-foreground/60 hover:text-foreground"
        >
          {muted ? "Sound on" : "Mute"}
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="pressable rounded-lg border border-foreground/25 bg-black/60 px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase backdrop-blur-sm hover:border-accent hover:bg-accent hover:text-inverse-fg"
        >
          Skip →
        </button>
      </div>
    </div>
  );
}
