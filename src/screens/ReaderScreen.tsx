import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
} from "react";
import { Emblem } from "@/components/Emblem";
import { Icon } from "@/components/Icon";
import { LENS_LOOK, LiquidLens, LiquidTray, TRAY_LOOK } from "@/components/LiquidTray";
import { Scroll } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { pop, ripple, sparks } from "@/lib/fx";
import { categoryAccent, categoryPill, isDone, sourceText } from "@/lib/logic";
import type { DuaView } from "@/lib/types";
import MemorizeScreen from "./MemorizeScreen";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The counter: a liquid-glass tasbih bead pushed down on each tap, inside its progress ring. */
function ReaderRing({ dua, onTap }: { dua: DuaView; onTap?: () => void }) {
  const api = useApp();
  const label = useRef<HTMLSpanElement>(null);
  const accent = categoryAccent(dua.category);
  const target = Math.max(1, dua.targetCount);
  const done = isDone(dua);
  const fraction = Math.min(1, dua.currentCount / target);
  const circumference = 2 * Math.PI * 37;

  function tap(event: MouseEvent<HTMLButtonElement>) {
    ripple(event.currentTarget, accent.accent);
    pop(label.current);
    onTap?.();
    if (!done && dua.currentCount + 1 >= target) {
      sparks(event.currentTarget, ["var(--spark)", accent.accent, "var(--primary)"], 18, 78);
    }
    api.countDua(dua.id, true);
  }

  return (
    <button
      type="button"
      className="ring-btn"
      onClick={tap}
      aria-label={
        done
          ? `Completed. Tap to reset the counter for ${dua.title}`
          : `Count for ${dua.title}: ${dua.currentCount} of ${target}`
      }
    >
      <svg className="count-ring" viewBox="0 0 82 82" aria-hidden="true">
        <circle
          cx="41"
          cy="41"
          r="37"
          fill="none"
          stroke="var(--outline-variant)"
          strokeWidth={6}
        />
        <circle
          cx="41"
          cy="41"
          r="37"
          fill="none"
          stroke={accent.accent}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          style={{ transition: "stroke-dashoffset .45s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <span
        className={`bead${done ? " full" : ""}`}
        style={{ "--bead": accent.bg, "--bead-edge": accent.accent } as CSSProperties}
      >
        <span ref={label}>
          {done ? (
            <span style={{ color: accent.fg }}>
              <Icon name="check" size={28} />
            </span>
          ) : (
            <>
              <span className="rc tick" key={dua.currentCount}>
            {dua.currentCount}
          </span>
              <span className="ro" style={{ display: "block" }}>
                of {target}
              </span>
            </>
          )}
        </span>
      </span>
    </button>
  );
}

interface Drag {
  x: number;
  y: number;
  /** Undecided until the finger has moved a little: true = turning the page, false = scrolling. */
  turning: boolean | null;
  frame: number;
}

/** Lets the page follow a sideways drag in 3D, then turns it or lets it swing back. */
function usePageTurn(canGoBack: boolean, next: () => void, previous: () => void) {
  const page = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  function settle() {
    const element = page.current;
    if (!element) return;
    element.style.transition = "transform .34s cubic-bezier(.2,.9,.3,1)";
    element.style.transform = "";
    window.setTimeout(() => {
      element.style.transition = "";
      element.style.willChange = "";
    }, 360);
  }

  return {
    page,
    handlers: {
      onTouchStart(event: TouchEvent) {
        const touch = event.touches[0];
        drag.current =
          event.touches.length === 1
            ? { x: touch.clientX, y: touch.clientY, turning: null, frame: 0 }
            : null;
      },
      onTouchMove(event: TouchEvent) {
        const state = drag.current;
        const touch = event.touches[0];
        if (!state || !touch) return;
        const dx = touch.clientX - state.x;
        const dy = touch.clientY - state.y;
        if (state.turning === null && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
          state.turning = Math.abs(dx) > Math.abs(dy) * 1.3;
          if (state.turning && page.current) page.current.style.willChange = "transform";
        }
        if (!state.turning || state.frame || document.documentElement.dataset.fx === "off") return;
        state.frame = requestAnimationFrame(() => {
          state.frame = 0;
          if (drag.current !== state || !page.current) return;
          // At the first dua there is nothing before it, so the page resists.
          const x = dx > 0 && !canGoBack ? dx * 0.22 : dx * 0.9;
          page.current.style.transform = `perspective(900px) translate3d(${x.toFixed(1)}px, 0, 0) rotateY(${(x * 0.05).toFixed(2)}deg)`;
        });
      },
      onTouchEnd(event: TouchEvent) {
        const state = drag.current;
        drag.current = null;
        const touch = event.changedTouches[0];
        if (!state || !touch) return;
        const dx = touch.clientX - state.x;
        const dy = touch.clientY - state.y;
        // Horizontal, deliberate swipe only (vertical scrolling must still work).
        const deliberate = Math.abs(dx) >= 70 && Math.abs(dx) >= Math.abs(dy) * 1.6;
        if (deliberate && dx < 0) next();
        else if (deliberate && canGoBack) previous();
        else if (state.turning) settle();
      },
      onTouchCancel() {
        if (drag.current?.turning) settle();
        drag.current = null;
      },
    },
  };
}

/** Reading screen with Focus + Memorize modes, swipe navigation, and the tasbih ring. */
export default function ReaderScreen() {
  const api = useApp();
  const turn = usePageTurn(api.readerIndex > 0, api.readerNext, api.readerPrev);
  const dua = api.readerDua;
  const grown = useRef(false);
  const trayRef = useRef<HTMLDivElement>(null);
  const countPill = useRef<HTMLSpanElement>(null);
  const shownIndex = useRef(api.readerIndex);
  const pillDrag = useRef<{
    from: number;
    dx: number;
    shown: number;
    moving: boolean;
    frame: number;
  } | null>(null);

  function settleTray() {
    if (document.documentElement.dataset.fx === "off") return;
    // Animate only the glass shell so button hit targets stay still for fast double-taps.
    trayRef.current?.querySelector(".tray-glass")?.animate(
      [
        { transform: "translate3d(0,0,0) scale(1,1)" },
        { transform: "translate3d(0,2px,0) scale(1.014,.97)", offset: 0.32 },
        { transform: "translate3d(0,-1px,0) scale(.998,1.006)", offset: 0.68 },
        { transform: "translate3d(0,0,0) scale(1,1)" },
      ],
      { duration: 460, easing: "cubic-bezier(.22,1.35,.36,1)" }
    );
  }

  function wobbleLens() {
    if (document.documentElement.dataset.fx === "off") return;
    countPill.current?.animate(
      { scale: ["1 1", "1.18 .84", ".94 1.07", "1.02 .98", "1 1"], offset: [0, 0.24, 0.5, 0.74, 1] },
      { duration: 640, easing: "ease-in-out" }
    );
  }

  // Each page turn nudges the liquid lens in the direction of travel and settles the dock.
  useEffect(() => {
    const previous = shownIndex.current;
    shownIndex.current = api.readerIndex;
    const pill = countPill.current;
    if (previous === api.readerIndex || !pill || document.documentElement.dataset.fx === "off") return;
    const direction = api.readerIndex > previous ? 1 : -1;
    pill.animate(
      [
        { translate: `${direction * 12}px 0`, scale: "1.16 .84", opacity: 0.4 },
        { translate: `${direction * -3}px 0`, scale: ".95 1.06", opacity: 1, offset: 0.52 },
        { translate: "0 0", scale: "1 1", opacity: 1 },
      ],
      { duration: 600, easing: "cubic-bezier(.22, 1.3, .36, 1)" }
    );
    settleTray();
  }, [api.readerIndex]);

  function onPillDown(event: PointerEvent<HTMLSpanElement>) {
    if (!event.isPrimary || event.button !== 0 || !countPill.current) return;
    pillDrag.current = { from: event.clientX, dx: 0, shown: 0, moving: false, frame: 0 };
    countPill.current.dataset.held = "";
  }

  function onPillMove(event: PointerEvent<HTMLSpanElement>) {
    const state = pillDrag.current;
    const pill = countPill.current;
    if (!state || !pill) return;
    const raw = event.clientX - state.from;
    if (!state.moving) {
      if (Math.abs(raw) < 6) return;
      state.moving = true;
      pill.setPointerCapture(event.pointerId);
      pill.dataset.dragging = "";
    }
    const minDx = api.readerIndex > 0 ? -42 : -10;
    const maxDx = 42;
    const clamped = clamp(raw * 0.72, minDx, maxDx);
    state.dx = clamped + (raw * 0.72 - clamped) * 0.18;
    state.frame ||= requestAnimationFrame(() => {
      state.frame = 0;
      if (pillDrag.current !== state || !countPill.current) return;
      const speed = Math.min(0.14, Math.abs(state.dx - state.shown) * 0.015);
      state.shown = state.dx;
      countPill.current.style.translate = `${state.dx.toFixed(1)}px 0`;
      countPill.current.style.scale = `${1.05 + speed} ${1.08 - speed}`;
    });
  }

  function onPillEnd(event: PointerEvent<HTMLSpanElement>) {
    const state = pillDrag.current;
    const pill = countPill.current;
    pillDrag.current = null;
    if (!state || !pill) return;
    delete pill.dataset.held;
    if (!state.moving) return;
    cancelAnimationFrame(state.frame);
    delete pill.dataset.dragging;
    pill.style.translate = "";
    pill.style.scale = "";
    if (event.type !== "pointercancel") {
      if (state.dx <= -22 && api.readerIndex > 0) api.readerPrev();
      else if (state.dx >= 22) api.readerNext();
      else wobbleLens();
    } else {
      wobbleLens();
    }
  }

  // The page grows out of the card that was tapped. The stretch happens under a quick crossfade, so
  // it reads as one object opening rather than a second page sliding over the first.
  useLayoutEffect(() => {
    const page = turn.page.current;
    const from = api.ui.origin;
    if (!page || !from || grown.current || document.documentElement.dataset.fx === "off") return;
    grown.current = true;
    const box = page.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    const x = Math.max(0.35, Math.min(1.3, from.width / box.width));
    const y = Math.max(0.1, Math.min(1.3, from.height / box.height));
    const at = (k: number) => ({
      transformOrigin: "top left",
      transform: `translate(${(from.x - box.x) * k}px, ${(from.y - box.y) * k}px) scale(${1 - (1 - x) * k}, ${1 - (1 - y) * k})`,
    });
    page.animate(
      [{ ...at(1), opacity: 0 }, { ...at(0.35), opacity: 1, offset: 0.38 }, { ...at(0), opacity: 1 }],
      { duration: 520, easing: "cubic-bezier(.16,.84,.3,1)" }
    );
  }, []);

  if (!dua) return null;

  const { prefs, ui } = api;
  const accent = categoryAccent(dua.category);
  const { mode } = ui;
  const arabicSize = Math.round(31 * prefs.arabicScale);
  const arabicLineHeight = Math.round(60 * prefs.arabicScale);

  /* ---------------- Memorize / Focus ---------------- */
  if (mode === "memorize") return <MemorizeScreen key={dua.id} dua={dua} />;

  if (mode === "focus") {
    return (
      <div className="screen">
        <header className="topbar">
          <button type="button" className="icon-btn" onClick={api.backToReading} aria-label="Back">
            <Icon name="arrowL" />
          </button>
          <span className="topbar-title left">Focus</span>
          <button type="button" className="text-btn reader-exit" onClick={api.backToReading}>
            Exit focus
          </button>
        </header>
        <Scroll key={`${dua.id}:${mode}`} resetKey={`${dua.id}:${mode}`}>
          <div className="reader-scroll">
            <h2 className="reader-title" style={{ fontSize: 20, lineHeight: "28px" }}>
              {dua.title}
            </h2>
            {/* The "amiri" class keeps Focus mode in the Arabic face. */}
            <p
              className="amiri"
              lang="ar"
              dir="rtl"
              style={{ fontSize: arabicSize, lineHeight: `${arabicLineHeight}px` }}
            >
              {dua.arabicText}
            </p>
            {prefs.showTransliteration && dua.transliteration ? (
              <p className="translit" style={{ fontStyle: "normal" }}>
                {dua.transliteration}
              </p>
            ) : null}
            {prefs.showTranslation && dua.translation ? (
              <p className="translation" style={{ marginTop: 14 }}>
                {dua.translation}
              </p>
            ) : null}
          </div>
        </Scroll>
      </div>
    );
  }

  /* ---------------- Read mode ---------------- */
  const index = api.readerIndex;
  const total = api.readerTotal;
  const done = isDone(dua);
  const isMorning = dua.category === "MORNING";
  const isEvening = dua.category === "EVENING";

  return (
    <div className="screen reader" {...turn.handlers}>
      <header className="topbar">
        <button type="button" className="icon-btn" onClick={api.closeReader} aria-label="Back">
          <Icon name="arrowL" />
        </button>
        <span className="pill" style={{ background: accent.bg, color: accent.fg }}>
          {categoryPill(dua)}
        </span>
        <span style={{ flex: 1 }} />
        <span className="bar-group">
          <button
            type="button"
            className="icon-btn"
            onClick={(event) => {
              pop(event.currentTarget.firstElementChild, 1.4);
              api.toggleFavorite(dua.id);
            }}
            aria-label={dua.isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={dua.isFavorite}
            style={{ color: dua.isFavorite ? accent.accent : "var(--on-variant)" }}
          >
            <Icon name={dua.isFavorite ? "heart-fill" : "heart"} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => api.openModal({ kind: "addEdit", id: dua.id })}
            aria-label="Edit Dua"
          >
            <Icon name="edit" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => api.openModal({ kind: "delete", id: dua.id })}
            aria-label="Delete Dua"
          >
            <Icon name="trash" />
          </button>
        </span>
      </header>

      <Scroll
        key={dua.id}
        resetKey={`${dua.id}:${mode}`}
        pageRef={turn.page}
        enter={api.ui.origin && document.documentElement.dataset.fx !== "off" ? "flip" : undefined}
      >
        <div className="reader-scroll">
          {dua.arabicText ? (
            <div className="mode-row">
              <button type="button" className="text-btn" onClick={() => api.setMode("focus")}>
                Focus
              </button>
              <button type="button" className="text-btn" onClick={() => api.setMode("memorize")}>
                Memorize
              </button>
            </div>
          ) : null}
          {isMorning || isEvening ? <Emblem morning={isMorning} className="reader-emblem" /> : null}
          <h2 className="reader-title">{dua.title}</h2>
          {dua.arabicText ? (
            <div className="arabic-box">
              <p
                lang="ar"
                dir="rtl"
                style={{
                  fontSize: Math.round(31 * prefs.arabicScale),
                  lineHeight: `${Math.round(60 * prefs.arabicScale)}px`,
                }}
              >
                {dua.arabicText}
              </p>
            </div>
          ) : null}
          {prefs.showTransliteration && dua.transliteration ? (
            <p className="translit">{dua.transliteration}</p>
          ) : null}
          {prefs.showTranslation && dua.translation ? (
            <>
              <div className="hr-short" />
              <p className="translation">{dua.translation}</p>
            </>
          ) : null}
          <div className="card source-card">
            <div className="sl" style={{ color: accent.accent }}>
              Source &amp; authenticity
            </div>
            <div className="sb">{sourceText(dua)}</div>
          </div>
        </div>
      </Scroll>

      <LiquidTray
        look={TRAY_LOOK}
        rootRef={trayRef}
        className="reader-bottom"
        data-cat={dua.category}
      >
        <div className="rb-nav">
          <button
            type="button"
            className="text-btn"
            onClick={api.readerPrev}
            disabled={index === 0}
          >
            Previous
          </button>
          <LiquidLens
            look={LENS_LOOK}
            rootRef={countPill}
            className="rb-count"
            aria-live="polite"
            onPointerDown={onPillDown}
            onPointerMove={onPillMove}
            onPointerUp={onPillEnd}
            onPointerCancel={onPillEnd}
          >
            <span className="tick" key={index}>
              {index + 1}
            </span>{" "}
            / {Math.max(1, total)}
          </LiquidLens>
          <button type="button" className="text-btn" onClick={api.readerNext}>
            {index + 1 === total ? "Finish" : "Next"}
          </button>
        </div>
        <div className="rb-main-row">
          <span className="rb-status">
            <span
              className="rt"
              style={{ display: "block", color: done ? accent.accent : "var(--ink)" }}
            >
              {done ? "Completed" : `${Math.max(0, dua.targetCount - dua.currentCount)} left`}
            </span>
            <span className="rs" style={{ display: "block" }}>
              {dua.targetCount}× each
            </span>
          </span>
          <span className="rb-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                settleTray();
                api.resetDua(dua.id);
              }}
              aria-label="Reset counter"
              disabled={dua.currentCount === 0}
              style={dua.currentCount === 0 ? { opacity: 0.35 } : undefined}
            >
              <Icon name="refresh" size={21} />
            </button>
            <ReaderRing dua={dua} onTap={settleTray} />
          </span>
        </div>
      </LiquidTray>
    </div>
  );
}
