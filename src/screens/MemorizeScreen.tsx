import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { Icon } from "@/components/Icon";
import { LiquidLens, LiquidTray, LENS_LOOK, TRAY_LOOK } from "@/components/LiquidTray";
import { Scroll } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { sparks } from "@/lib/fx";
import type { DuaView } from "@/lib/types";

/** How much of the verse is covered: every how-many-th word. */
const LEVELS = [
  { label: "None", every: 0 },
  { label: "Some", every: 4 },
  { label: "Half", every: 2 },
  { label: "All", every: 1 },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const moving = () => document.documentElement.dataset.fx !== "off";

interface LevelDrag {
  from: number;
  startAt: number;
  at: number;
  shown: number;
  slotWidth: number;
  moving: boolean;
  frame: number;
}

/**
 * Self-testing on one dua. Words are covered by lids as wide as the word beneath, so the shape of
 * the verse stays readable. Tap a lid to look under it, hold Peek to lift them all for a moment,
 * Shuffle to cover a different set.
 */
export default function MemorizeScreen({ dua }: { dua: DuaView }) {
  const api = useApp();
  const { prefs, ui } = api;
  const level = Math.min(LEVELS.length - 1, Math.max(0, ui.memLevel));
  const every = LEVELS[level].every;
  const [shift, setShift] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const levelsRef = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<LevelDrag | null>(null);
  const skipClick = useRef(false);
  const pressedAt = useRef(0);
  const letGo = useRef(0);

  useEffect(() => () => window.clearTimeout(letGo.current), []);

  const words = useMemo(
    () => dua.arabicText.trim().split(/\s+/).filter(Boolean),
    [dua.arabicText]
  );
  const covered = (index: number) => every > 0 && (index + shift) % every === 0;
  const hidden = words.filter((_, index) => covered(index)).length;
  const peeked = words.filter((_, index) => covered(index) && ui.memHints[index]).length;
  const learned = api.store.learned.includes(dua.id);
  const size = Math.round(33 * prefs.arabicScale);

  function settleDock() {
    if (!moving()) return;
    barRef.current?.querySelector(".tray-glass")?.animate(
      [
        { transform: "translate3d(0,0,0) scale(1,1)" },
        { transform: "translate3d(0,2px,0) scale(1.015,.968)", offset: 0.32 },
        { transform: "translate3d(0,-1px,0) scale(.998,1.006)", offset: 0.68 },
        { transform: "translate3d(0,0,0) scale(1,1)" },
      ],
      { duration: 460, easing: "cubic-bezier(.22,1.35,.36,1)" }
    );
  }

  function wobbleThumb() {
    if (!moving()) return;
    thumb.current?.animate(
      { scale: ["1 1", "1.18 .84", ".94 1.07", "1.02 .98", "1 1"], offset: [0, 0.24, 0.5, 0.74, 1] },
      { duration: 640, easing: "ease-in-out" }
    );
  }

  function choose(next: number) {
    if (next === level) return;
    api.memSetLevel(next);
    if (prefs.hapticsEnabled) {
      try {
        navigator.vibrate?.(8);
      } catch {
        /* haptics are best-effort */
      }
    }
    wobbleThumb();
    settleDock();
  }

  /* Drag the liquid lens smoothly across None / Some / Half / All, identical to the main dock. */
  function onLevelsDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !levelsRef.current) return;
    skipClick.current = false;
    const slotWidth = Math.max(40, (levelsRef.current.clientWidth - 6) / LEVELS.length);
    drag.current = {
      from: event.clientX,
      startAt: level,
      at: level,
      shown: level,
      slotWidth,
      moving: false,
      frame: 0,
    };
    levelsRef.current.dataset.held = "";
  }

  function onLevelsMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const levels = levelsRef.current;
    const lens = thumb.current;
    if (!state || !levels || !lens) return;
    const last = LEVELS.length - 1;
    if (!state.moving) {
      if (Math.abs(event.clientX - state.from) < 6) return;
      state.moving = true;
      state.from = event.clientX;
      levels.setPointerCapture(event.pointerId);
      levels.dataset.dragging = "";
    }
    const raw = state.startAt + (event.clientX - state.from) / state.slotWidth;
    const clamped = clamp(raw, 0, last);
    state.at = clamped + (raw - clamped) * 0.18;
    const snapped = Math.round(clamped);
    if (snapped !== api.ui.memLevel) api.memSetLevel(snapped);
    state.frame ||= requestAnimationFrame(() => {
      state.frame = 0;
      if (drag.current !== state || !thumb.current) return;
      const speed = Math.min(0.14, Math.abs(state.at - state.shown) * 0.7);
      state.shown = state.at;
      thumb.current.style.translate = `${(state.at * 100).toFixed(2)}% 0`;
      thumb.current.style.scale = `${1.05 + speed} ${1.08 - speed}`;
    });
  }

  function onLevelsEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const levels = levelsRef.current;
    const lens = thumb.current;
    drag.current = null;
    if (!state || !levels) return;
    delete levels.dataset.held;
    if (!state.moving) return;
    cancelAnimationFrame(state.frame);
    delete levels.dataset.dragging;
    if (lens) {
      lens.style.translate = "";
      lens.style.scale = "";
    }
    skipClick.current = true;
    const last = LEVELS.length - 1;
    const target = event.type === "pointercancel" ? state.startAt : clamp(Math.round(state.at), 0, last);
    if (target !== api.ui.memLevel) api.memSetLevel(target);
    wobbleThumb();
    settleDock();
  }

  function onLevelsClickCapture(event: MouseEvent) {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.stopPropagation();
  }

  function shuffle(event: MouseEvent<HTMLButtonElement>) {
    setShift((value) => value + 1);
    api.memSetLevel(level); // forget which ones were looked at
    settleDock();
    if (moving()) {
      event.currentTarget.firstElementChild?.animate(
        { rotate: ["0deg", "180deg"] },
        { duration: 620, easing: "cubic-bezier(.3,1.6,.4,1)" }
      );
    }
  }

  function look(index: number) {
    api.memHint(index);
    if (prefs.hapticsEnabled) navigator.vibrate?.(8);
  }

  /* Peek shows everything for as long as it is held. A quick tap still gives half a second. */
  function peekStart() {
    window.clearTimeout(letGo.current);
    pressedAt.current = performance.now();
    setPeeking(true);
  }
  function peekEnd() {
    const held = performance.now() - pressedAt.current;
    window.clearTimeout(letGo.current);
    letGo.current = window.setTimeout(() => setPeeking(false), Math.max(0, 520 - held));
  }

  function toggleLearned(event: MouseEvent<HTMLButtonElement>) {
    if (!learned) {
      sparks(event.currentTarget, ["var(--spark)", "var(--gold)", "var(--primary)"], 18, 76);
      if (prefs.hapticsEnabled) navigator.vibrate?.([10, 40, 14]);
    }
    settleDock();
    api.toggleLearned();
  }

  let order = 0;
  const verse = words.map((word, index) => {
    if (!covered(index)) {
      return (
        <span key={`w${index}`} className="mw">
          {word}
        </span>
      );
    }
    const open = peeking || Boolean(ui.memHints[index]);
    const wave = Math.min(order, 14);
    order += 1;
    return (
      <button
        // A new key for a new level or shuffle, so the lids drop into place again.
        key={`c${index}-${level}-${shift}`}
        type="button"
        className={open ? "mw cover open" : "mw cover"}
        style={{ "--i": wave } as CSSProperties}
        onClick={() => look(index)}
        aria-pressed={open}
        aria-label={open ? `Word ${index + 1}: ${word}. Cover again` : `Covered word ${index + 1}`}
      >
        <span className="mw-word" aria-hidden={!open}>
          {word}
        </span>
        <span className="mw-lid" aria-hidden="true" />
      </button>
    );
  });

  return (
    <div className="screen memorize">
      <header className="topbar">
        <button type="button" className="icon-btn" onClick={api.backToReading} aria-label="Back">
          <Icon name="arrowL" />
        </button>
        <span className="topbar-title left">Memorize</span>
        <button type="button" className="text-btn reader-exit" onClick={api.backToReading}>
          Done
        </button>
      </header>

      <Scroll key={`${dua.id}:memorize`} resetKey={`${dua.id}:memorize`}>
        <div className="reader-scroll mem-scroll">
          <h2 className="reader-title mem-title">{dua.title}</h2>
          {learned ? (
            <span className="mem-seal">
              <Icon name="check" size={14} />
              Memorized
            </span>
          ) : null}

          <div
            className={`mem-slate${learned ? " learned" : ""}${peeking ? " peeking" : ""}`}
            lang="ar"
            dir="rtl"
            style={{ fontSize: size, lineHeight: `${Math.round(63 * prefs.arabicScale)}px` }}
          >
            {verse}
          </div>

          <p className="mem-meta" aria-live="polite">
            {every === 0 ? (
              "Read it aloud first."
            ) : (
              <>
                <b className="tick" key={`h${hidden - peeked}`}>
                  {hidden - peeked}
                </b>{" "}
                covered
                {peeked ? (
                  <>
                    {" · "}
                    <b className="tick" key={`p${peeked}`}>
                      {peeked}
                    </b>{" "}
                    looked at
                  </>
                ) : null}
              </>
            )}
          </p>

          {dua.translation ? (
            <>
              <button
                type="button"
                className="mem-more"
                aria-expanded={meaning}
                onClick={() => setMeaning(!meaning)}
              >
                Meaning
                <Icon name="chevR" size={16} />
              </button>
              {meaning ? <p className="translation mem-meaning">{dua.translation}</p> : null}
            </>
          ) : null}
        </div>
      </Scroll>

      <LiquidTray
        look={TRAY_LOOK}
        rootRef={barRef}
        className="mem-bar"
        data-learned={learned ? "" : undefined}
      >
        <div className="mem-row">
          <span className="mem-label" id="mem-cover">
            Cover
          </span>
          <div
            ref={levelsRef}
            className="mem-levels"
            role="radiogroup"
            aria-labelledby="mem-cover"
            style={{ "--at": level } as CSSProperties}
            onPointerDown={onLevelsDown}
            onPointerMove={onLevelsMove}
            onPointerUp={onLevelsEnd}
            onPointerCancel={onLevelsEnd}
            onClickCapture={onLevelsClickCapture}
          >
            <LiquidLens look={LENS_LOOK} className="mem-thumb" rootRef={thumb} aria-hidden="true" />
            {LEVELS.map((item, index) => (
              <button
                key={item.label}
                type="button"
                role="radio"
                aria-checked={level === index}
                onClick={() => choose(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mem-row">
          <button type="button" className="mem-tool" disabled={every < 2} onClick={shuffle}>
            <Icon name="shuffle" size={18} />
            Shuffle
          </button>
          <button
            type="button"
            className="mem-tool"
            disabled={hidden === 0}
            aria-pressed={peeking}
            onPointerDown={peekStart}
            onPointerUp={peekEnd}
            onPointerCancel={peekEnd}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) peekStart();
            }}
            onKeyUp={peekEnd}
            onBlur={peekEnd}
            onContextMenu={(event) => event.preventDefault()}
          >
            <Icon name="eye" size={18} />
            Peek
          </button>
          <button
            type="button"
            className={learned ? "mem-done on" : "mem-done"}
            aria-pressed={learned}
            onClick={toggleLearned}
          >
            <Icon name="check" size={18} />
            {learned ? "Memorized" : "Mark memorized"}
          </button>
        </div>
      </LiquidTray>
    </div>
  );
}
