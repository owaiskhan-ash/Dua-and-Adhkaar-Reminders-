import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { GlassIcon, type GlassIconName } from "./GlassIcon";
import { Icon } from "./Icon";
import { useApp } from "@/lib/app-context";
import { formatTime, isDone, reminderMinutes } from "@/lib/logic";
import type { Tab } from "@/lib/types";

/* Widths of a resting tab and of the selected one. The dock as a whole never changes size and every
   part is moved with `translate`, so switching tabs needs no layout and stays on the graphics chip. */
const TAB = 58;
const OPEN = 158;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Where a tab starts when the lens is at `at`, which lies between two tabs during a drag. */
const offset = (index: number, at: number) =>
  `${index * TAB + clamp(index - at, 0, 1) * (OPEN - TAB)}px 0`;

interface Drag {
  from: number;
  at: number;
  shown: number;
  moving: boolean;
  frame: number;
}

/**
 * Bottom navigation: a clear glass bar with a glass lens on the selected tab. Tap a tab, or drag the
 * lens along the bar. The resting icons lie under the lens, so it bends them as it slides over.
 */
export function Dock() {
  const api = useApp();
  const { duas, prefs } = api;
  const dockRef = useRef<HTMLElement>(null);
  const drag = useRef<Drag | null>(null);
  const skipClick = useRef(false);
  const settled = useRef(0);

  // Reading down, the dock slides out of the way; any upward movement brings it straight back.
  useEffect(() => {
    const root = document.getElementById("app");
    if (!root) return;
    let last = 0;
    const onScroll = (event: Event) => {
      const list = event.target as HTMLElement | null;
      if (!list?.classList.contains("scroll")) return;
      const top = list.scrollTop;
      const dock = dockRef.current;
      const busy = !dock || dock.dataset.held !== undefined || dock.dataset.dragging !== undefined;
      if (!busy) {
        if (top > last + 8 && top > 110) dock!.dataset.hidden = "";
        else if (top < last - 8) delete dock!.dataset.hidden;
      }
      last = top;
    };
    root.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => root.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  function progress(morning: boolean): string {
    const list = duas.filter((dua) => dua.category === (morning ? "MORNING" : "EVENING"));
    const done = list.filter(isDone).length;
    if (list.length && done === list.length) return "All read";
    if (done) return `${done} of ${list.length} read`;
    const enabled = morning ? prefs.morningEnabled : prefs.eveningEnabled;
    return enabled ? `Daily ${formatTime(reminderMinutes(prefs, morning))}` : "Reminder off";
  }

  const items: { tab: Tab; icon: string; art: GlassIconName; label: string; note: string }[] = [
    { tab: "MORNING", icon: "sun", art: "morning", label: "Morning", note: progress(true) },
    { tab: "EVENING", icon: "moon", art: "evening", label: "Evening", note: progress(false) },
    { tab: "LIBRARY", icon: "book-open", art: "library", label: "Library", note: `${duas.length} duas` },
  ];
  const selected = items.findIndex((item) => item.tab === api.ui.tab);
  const last = items.length - 1;

  const part = (name: string) => [
    ...dockRef.current!.querySelectorAll<HTMLElement>(`.dock-${name}`),
  ];

  /** Moves everything to a position directly, without waiting for React. Used while dragging. */
  function place(at: number) {
    part("lens")[0].style.translate = `${at * TAB}px 0`;
    for (const group of [part("ghost"), part("btn")]) {
      group.forEach((element, index) => {
        element.style.translate = offset(index, at);
        element.style.setProperty("--near", String(clamp(1 - Math.abs(index - at) * 3, 0, 1)));
      });
    }
  }

  /** The lens only bends light while it is held or moving. At rest nobody would notice, and leaving it
      out saves the graphics chip a pass over the dock on every frame of scrolling. */
  function wakeLens() {
    const dock = dockRef.current!;
    dock.dataset.moving = "";
    window.clearTimeout(settled.current);
    settled.current = window.setTimeout(() => delete dock.dataset.moving, 800);
  }

  function choose(index: number) {
    if (index === selected) return;
    wakeLens();
    api.setTab(items[index].tab);
    if (prefs.hapticsEnabled) navigator.vibrate?.(10);
    if (document.documentElement.dataset.fx === "off") return;
    // The lens stretches as it sets off and wobbles into place, like a drop of water.
    part("lens")[0].animate(
      { scale: ["1 1", "1.16 .86", ".95 1.07", "1.02 .98", "1 1"], offset: [0, 0.24, 0.5, 0.74, 1] },
      { duration: 680, easing: "ease-in-out" }
    );
  }

  function onPointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    skipClick.current = false;
    drag.current = { from: event.clientX, at: selected, shown: selected, moving: false, frame: 0 };
    dockRef.current!.dataset.held = "";
  }

  function onPointerMove(event: PointerEvent) {
    const state = drag.current;
    const dock = dockRef.current;
    if (!state || !dock) return;
    if (!state.moving) {
      if (Math.abs(event.clientX - state.from) < 7) return;
      state.moving = true;
      state.from = event.clientX;
      dock.setPointerCapture(event.pointerId);
      dock.dataset.dragging = "";
    }
    const at = selected + (event.clientX - state.from) / TAB;
    // Past either end the lens resists, as if on elastic.
    state.at = clamp(at, 0, last) + (at - clamp(at, 0, last)) * 0.18;
    state.frame ||= requestAnimationFrame(() => {
      state.frame = 0;
      if (drag.current !== state) return;
      const speed = Math.min(0.12, Math.abs(state.at - state.shown) * 0.7);
      state.shown = state.at;
      place(state.at);
      part("lens")[0].style.scale = `${1.05 + speed} ${1.08 - speed}`;
    });
  }

  function onPointerEnd(event: PointerEvent) {
    const state = drag.current;
    const dock = dockRef.current;
    drag.current = null;
    if (!state || !dock) return;
    delete dock.dataset.held;
    if (!state.moving) return;
    cancelAnimationFrame(state.frame);
    delete dock.dataset.dragging;
    part("lens")[0].style.scale = "";
    skipClick.current = true;
    const index = event.type === "pointercancel" ? selected : clamp(Math.round(state.at), 0, last);
    wakeLens();
    place(index);
    choose(index);
  }

  /** Letting go after a drag also counts as a click; that one must not pick a tab. */
  function onClickCapture(event: MouseEvent) {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.stopPropagation();
  }

  return (
    <nav
      ref={dockRef}
      className="bottomnav dock"
      aria-label="Main navigation"
      data-tab={api.ui.tab}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={onClickCapture}
    >
      <span className="dock-glass" aria-hidden="true" />
      {items.map((item, index) => (
        <span
          key={item.tab}
          className={index === selected ? "dock-ghost off" : "dock-ghost"}
          style={{ translate: offset(index, selected) }}
          aria-hidden="true"
        >
          <Icon name={item.icon} size={24} />
        </span>
      ))}
      <span
        className="dock-lens"
        style={{ translate: `${selected * TAB}px 0` }}
        aria-hidden="true"
      />
      {items.map((item, index) => (
        <button
          key={item.tab}
          type="button"
          className={index === selected ? "dock-btn on" : "dock-btn"}
          style={{ translate: offset(index, selected) }}
          onClick={() => choose(index)}
          aria-current={index === selected ? "page" : undefined}
          aria-label={`${item.label}: ${item.note}`}
        >
          <span className="dock-art">
            <GlassIcon name={item.art} />
          </span>
          <span className="dock-txt">
            <b>{item.label}</b>
            <span>{item.note}</span>
          </span>
        </button>
      ))}
    </nav>
  );
}
