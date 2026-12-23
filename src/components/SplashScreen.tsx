import { useEffect, useRef, useState, type RefObject } from "react";
import logo from "@/assets/logo.png";
import logoAnimation from "@/assets/splash/logo-animation.mp4";

export type SplashPhase = "loading" | "leaving" | "gone";

const MIN_DISPLAY_MS = 900;
const MAX_DISPLAY_MS = 3200;
const EXIT_MS = 460;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Holds the animated brand splash until the video finishes (or a slow device hits the
 * cap), while the app mounts and decodes its fonts underneath from the first render.
 * Reduced-motion users get the still mark and a short fade instead of autoplay video.
 */
export function useSplashGate(videoRef: RefObject<HTMLVideoElement | null>): SplashPhase {
  const [phase, setPhase] = useState<SplashPhase>("loading");
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
    const reduced = window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
    let cancelled = false;
    let leaving = false;
    let waitTimer: number | undefined;
    let leaveTimer: number | undefined;
    let capTimer: number | undefined;

    const beginLeaving = () => {
      if (cancelled || leaving) return;
      leaving = true;
      setPhase("leaving");
      leaveTimer = window.setTimeout(
        () => {
          if (!cancelled) setPhase("gone");
        },
        reduced ? 0 : EXIT_MS
      );
    };

    const onVideoDone = () => {
      if (cancelled || leaving) return;
      const elapsed = performance.now() - startedAt.current;
      const hold = reduced ? 0 : Math.max(0, MIN_DISPLAY_MS - elapsed) + 100;
      waitTimer = window.setTimeout(beginLeaving, hold);
    };

    const video = videoRef.current;
    if (video) {
      video.addEventListener("ended", onVideoDone);
      video.addEventListener("error", onVideoDone);
      if (reduced) video.pause();
    }

    // Still wait for fonts/logo so the app underneath never pops in.
    const waitForAssets = async () => {
      const jobs: Promise<unknown>[] = [];
      if (document.fonts) {
        jobs.push(document.fonts.ready);
        jobs.push(document.fonts.load('600 24px "PlusJakartaSans"'));
        jobs.push(document.fonts.load('600 24px "Lora"'));
        jobs.push(document.fonts.load('400 24px "Amiri"'));
      }
      const image = new Image();
      image.src = logo;
      if (typeof image.decode === "function") jobs.push(image.decode().catch(() => undefined));
      await Promise.allSettled(jobs);
      if (cancelled || leaving) return;
      if (reduced) {
        const elapsed = performance.now() - startedAt.current;
        waitTimer = window.setTimeout(beginLeaving, Math.max(0, MIN_DISPLAY_MS - elapsed));
      }
    };

    void waitForAssets();
    capTimer = window.setTimeout(beginLeaving, reduced ? MIN_DISPLAY_MS : MAX_DISPLAY_MS);

    return () => {
      cancelled = true;
      if (video) {
        video.removeEventListener("ended", onVideoDone);
        video.removeEventListener("error", onVideoDone);
      }
      window.clearTimeout(waitTimer);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(capTimer);
    };
  }, [videoRef]);

  return phase;
}

/** Full-bleed logo animation while the app loads; still brand card under reduced motion. */
export function SplashScreen({
  leaving,
  videoRef,
}: {
  leaving: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
}) {
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [reduced] = useState(
    () => typeof window !== "undefined" && (window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false)
  );

  if (reduced) {
    return (
      <div
        className={`splash splash-still${leaving ? " leaving" : ""}`}
        role="status"
        aria-label="Loading Dua and Adhkaar"
        aria-hidden={leaving || undefined}
      >
        <span className="splash-halo" aria-hidden="true" />
        <div className="splash-inner">
          <span className="splash-logo-wrap">
            <img className="splash-logo" src={logo} alt="" width={112} height={112} decoding="async" />
          </span>
          <div className="splash-copy">
            <strong>Dua &amp; Adhkaar</strong>
            <span>Morning &amp; Evening Reminders</span>
          </div>
        </div>
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return (
    <div
      className={`splash${leaving ? " leaving" : ""}`}
      role="status"
      aria-label="Loading Dua and Adhkaar"
      aria-hidden={leaving || undefined}
    >
      {!videoPlaying ? (
        <img className="splash-poster" src={logo} alt="" width={112} height={112} decoding="async" />
      ) : null}
      <video
        ref={videoRef}
        className={`splash-video${videoPlaying ? " playing" : ""}`}
        src={logoAnimation}
        autoPlay
        muted
        playsInline
        preload="auto"
        onPlaying={() => setVideoPlaying(true)}
        aria-hidden="true"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
