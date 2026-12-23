import { useEffect, useRef, useState } from "react";
import logo from "@/assets/logo.png";

export type SplashPhase = "loading" | "leaving" | "gone";

const MIN_DISPLAY_MS = 760;
const MAX_DISPLAY_MS = 1800;
const EXIT_MS = 460;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Keeps the splash up only while the app underneath is actually getting ready.
 *
 * The app mounts on the first render either way; this waits for the typefaces and the
 * logo to be decoded (the things that would otherwise pop in), gives the brief mark
 * animation a moment to read, and never holds the user hostage to a slow font.
 */
export function useSplashGate(): SplashPhase {
  const [phase, setPhase] = useState<SplashPhase>("loading");
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
    const reduced = window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
    let cancelled = false;
    let waitTimer: number | undefined;
    let leaveTimer: number | undefined;
    let capTimer: number | undefined;
    let leaving = false;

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
      if (cancelled) return;
      const elapsed = performance.now() - startedAt.current;
      waitTimer = window.setTimeout(beginLeaving, reduced ? 0 : Math.max(0, MIN_DISPLAY_MS - elapsed));
    };

    void waitForAssets();
    capTimer = window.setTimeout(beginLeaving, reduced ? 0 : MAX_DISPLAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(waitTimer);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(capTimer);
    };
  }, []);

  return phase;
}

/**
 * A quiet brand moment while the app loads underneath: the mark breathes once, the
 * wordmark rises, and a hairline fills. Transform and opacity only — no blur, no shadow
 * animation — so it costs almost nothing on a phone.
 */
export function SplashScreen({ leaving }: { leaving: boolean }) {
  return (
    <div
      className={`splash${leaving ? " leaving" : ""}`}
      role="status"
      aria-label="Loading Dua and Adhkaar"
      aria-hidden={leaving || undefined}
    >
      <span className="splash-halo" aria-hidden="true" />
      <div className="splash-inner">
        <span className="splash-logo-wrap">
          <img className="splash-logo" src={logo} alt="" width={112} height={112} decoding="async" fetchPriority="high" />
        </span>
        <div className="splash-copy">
          <strong>Dua &amp; Adhkaar</strong>
          <span>Morning &amp; Evening Reminders</span>
        </div>
        <span className="splash-line" aria-hidden="true">
          <i />
        </span>
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
