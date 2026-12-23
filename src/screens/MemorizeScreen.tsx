import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { BarGlass } from "@/components/BarGlass";
import { Icon } from "@/components/Icon";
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

const moving = () => document.documentElement.dataset.fx !== "off";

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
  const thumb = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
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

  function choose(next: number) {
    if (next === level) return;
    api.memSetLevel(next);
    // The thumb stretches as it sets off and wobbles into its new slot.
    if (moving()) {
      thumb.current?.animate(
        { scale: ["1 1", "1.22 .8", ".94 1.08", "1 1"] },
        { duration: 540, easing: "ease-in-out" }
      );
    }
  }

  function shuffle(event: MouseEvent<HTMLButtonElement>) {
    setShift((value) => value + 1);
    api.memSetLevel(level); // forget which ones were looked at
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

      <div className="mem-bar" ref={bar}>
        <BarGlass id="liquid-bar-memo" target={bar} />
        <div className="mem-row">
          <span className="mem-label" id="mem-cover">
            Cover
          </span>
          <div
            className="mem-levels"
            role="radiogroup"
            aria-labelledby="mem-cover"
            style={{ "--at": level } as CSSProperties}
          >
            <span className="mem-thumb" ref={thumb} aria-hidden="true" />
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
      </div>
    </div>
  );
}
