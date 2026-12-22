import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Diorama } from "./Diorama";
import { Icon } from "./Icon";
import logo from "@/assets/logo.svg";
import { useApp } from "@/lib/app-context";
import { sceneRef } from "@/lib/depth";
import { pop, sparks } from "@/lib/fx";
import {
  formatTime,
  isDone,
  lastSevenDays,
  listTitle,
  reminderMinutes,
  sourceShort,
  streakDays,
} from "@/lib/logic";
import { knownHeight, restorePlace } from "@/lib/place";
import type { DuaView, StreakDay } from "@/lib/types";

/* ---------------- layout primitives ---------------- */

/** Scroll area: starts at the top for a new `resetKey`, or where it was when stepping back. */
export function Scroll({
  resetKey,
  enter,
  pageRef,
  children,
}: {
  resetKey: string;
  /** "fade" for a search refresh, "flip" when the page is being grown out of a tapped card. */
  enter?: "fade" | "flip";
  pageRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const { ui } = useApp();
  const own = useRef<HTMLDivElement>(null);
  const ref = pageRef ?? own;
  const steppingBack = ui.motion === "pop";
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (steppingBack) restorePlace(ref.current, resetKey);
    else ref.current.scrollTop = 0;
    // Only a new key moves the list; `steppingBack` just says how that key was reached.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);
  return (
    <div className="scroll page" ref={ref} data-place={resetKey} data-enter={enter}>
      {children}
    </div>
  );
}

export function TopBar() {
  const api = useApp();
  return (
    <header className="topbar">
      <img className="logo" src={logo} alt="Dua And Adhkaar logo" />
      <span className="brand-title">Dua &amp; Adhkaar</span>
      <span className="bar-group">
        <button
          type="button"
          className="icon-btn"
          onClick={() => api.openModal({ kind: "addEdit", id: null })}
          aria-label="Add a Dua"
        >
          <Icon name="plus" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={api.openSettings}
          aria-label="Open settings"
        >
          <Icon name="gear" />
        </button>
      </span>
    </header>
  );
}

export function SimpleTopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="topbar">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
        <Icon name="arrowL" />
      </button>
      <span className="topbar-title left">{title}</span>
    </header>
  );
}

/* ---------------- home tab pieces ---------------- */

export function HeroBanner({ isMorning }: { isMorning: boolean }) {
  const api = useApp();
  const { duas, prefs } = api;
  const category = isMorning ? "MORNING" : "EVENING";
  const list = duas.filter((d) => d.category === category);
  const doneCount = list.filter(isDone).length;
  const enabled = isMorning ? prefs.morningEnabled : prefs.eveningEnabled;
  const mins = reminderMinutes(prefs, isMorning);
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;

  return (
    <section className={`hero ${isMorning ? "morning" : "evening"}`} ref={sceneRef}>
      <Diorama morning={isMorning} dark={api.dark} />
      <div className="hero-in">
        <button type="button" className="reminder-chip" onClick={api.openSettings}>
          <Icon name={enabled ? "bell" : "clock"} size={16} />
          {enabled ? formatTime(mins) : "Reminder off"}
        </button>
        <h1>{isMorning ? "Morning Adhkaar" : "Evening Adhkaar"}</h1>
        <div className="hero-progress">
          <span className="track">
            <span className="fill" style={{ display: "block", width: `${pct}%` }} />
          </span>
          <span>
            <span className="tick" key={doneCount}>
              {doneCount}
            </span>{" "}
            of {list.length} read
          </span>
        </div>
      </div>
    </section>
  );
}

export function StreakCard() {
  const api = useApp();
  const { duas, store } = api;
  const now = new Date();
  const streak = streakDays(store.history, now);
  const readToday = duas.filter(isDone).length;
  const days: StreakDay[] = lastSevenDays(store.history, now);
  const active = days.filter((d) => d.done).length;

  return (
    <button
      type="button"
      className="card streak"
      data-tilt="5"
      onClick={() => api.openModal({ kind: "calendar" })}
      aria-label={`Reading rhythm: ${streak} day streak, ${readToday} read today. Open reading history.`}
    >
      <span className="streak-head">
        <span className="streak-ico">
          <Icon name="leaf" size={18} />
        </span>
        <span>
          <span className="t">{streak > 0 ? `${streak}-day streak` : "Daily rhythm"}</span>
          <span className="s" style={{ display: "block" }}>
            {readToday} read today · {active} of 7 days active
          </span>
        </span>
        <span className="grow" />
        <span className="cal">
          <Icon name="calendar" size={19} />
        </span>
      </span>
      <span className="rhythm">
        {days.map((day, index) => (
          <span className={`day${day.today ? " today" : ""}`} key={index}>
            <span className="di">{day.initial}</span>
            <span className={`day-dot${day.done ? " done" : ""}${day.today ? " today" : ""}`}>
              {day.done ? <Icon name="check" size={16} /> : day.date}
            </span>
          </span>
        ))}
      </span>
    </button>
  );
}

/* ---------------- dua card ---------------- */

export function DuaCard({
  dua,
  number,
  grouped,
  queue,
}: {
  dua: DuaView;
  number: number;
  grouped: boolean;
  queue: number[];
}) {
  const api = useApp();
  const { prefs } = api;
  const done = isDone(dua);
  // Amiri sits small on the em and carries tall harakat, hence the roomy line height.
  const arabicSize = Math.round(23 * prefs.arabicScale);
  const arabicLineHeight = Math.round(44 * prefs.arabicScale);
  const counterLabel = done
    ? "Read"
    : dua.targetCount <= 1
      ? "Read"
      : `${dua.currentCount} / ${dua.targetCount}`;
  // The card is where the reader grows from (see the shared-element transition in ReaderScreen).
  const open = (from?: Element | null) =>
    api.openReader(dua.id, queue, (from?.closest("[data-dua-id]") ?? from)?.getBoundingClientRect());

  return (
    <div
      className={number <= 7 ? "slot first" : "slot"}
      style={{ "--i": number, containIntrinsicBlockSize: knownHeight(dua.id) } as CSSProperties}
      data-slot={dua.id}
    >
      <div className="rise">
        <article
          className={`dua-card${done ? " complete" : ""}`}
          onClick={(event) => open(event.currentTarget)}
          data-dua-id={dua.id}
          data-tilt="6"
        >
          <div className="dua-top">
            <span className="dua-num">
              {number < 10 ? "0" : ""}
              {number}
            </span>
            <button
              type="button"
              className="dua-title"
              onClick={(event) => {
                event.stopPropagation();
                open(event.currentTarget);
              }}
            >
              {grouped ? listTitle(dua) : dua.title}
            </button>
            <button
              type="button"
              className={`fav-btn${dua.isFavorite ? " on" : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                pop(event.currentTarget.firstElementChild, 1.45);
                api.toggleFavorite(dua.id);
              }}
              aria-label={
                dua.isFavorite
                  ? `Remove ${dua.title} from favorites`
                  : `Add ${dua.title} to favorites`
              }
              aria-pressed={dua.isFavorite}
            >
              <Icon name={dua.isFavorite ? "heart-fill" : "heart"} />
            </button>
          </div>
          {dua.arabicText ? (
            <p
              className="dua-arabic"
              lang="ar"
              dir="rtl"
              style={{ fontSize: arabicSize, lineHeight: `${arabicLineHeight}px` }}
            >
              {dua.arabicText}
            </p>
          ) : null}
          <div className="dua-bottom">
            <span className="src-ico">
              <Icon name="book-open" size={15} />
            </span>
            <span className="dua-src">{sourceShort(dua)}</span>
            {dua.currentCount > 0 && !done ? (
              <button
                type="button"
                className="mini-reset"
                onClick={(event) => {
                  event.stopPropagation();
                  api.resetDua(dua.id);
                }}
                aria-label="Reset counter"
              >
                <Icon name="refresh" size={18} />
              </button>
            ) : null}
            <button
              type="button"
              className="counter-pill"
              onClick={(event) => {
                event.stopPropagation();
                const mark = event.currentTarget.firstElementChild;
                pop(mark, 1.4);
                if (mark && !done && dua.currentCount + 1 >= dua.targetCount) {
                  sparks(mark, ["var(--spark)", "var(--primary)"], 9, 34);
                }
                api.countDua(dua.id, false);
              }}
              aria-label={
                done
                  ? `Completed. Tap to reset the counter for ${dua.title}`
                  : dua.targetCount <= 1
                    ? `Mark ${dua.title} as read`
                    : `Count recitation of ${dua.title}: ${dua.currentCount} of ${dua.targetCount}`
              }
            >
              <Icon name={done ? "check" : "circle"} size={18} />
              {counterLabel}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

/* ---------------- misc pieces ---------------- */

export function EmptyState({
  icon,
  title,
  sub,
  actionLabel,
  onAction,
}: {
  icon: string;
  title: string;
  sub: string;
  actionLabel?: string | null;
  onAction?: () => void;
}) {
  return (
    <div className="empty">
      <div className="eico">
        <Icon name={icon} size={24} />
      </div>
      <h3>{title}</h3>
      <p>{sub}</p>
      {actionLabel ? (
        <button
          type="button"
          className="btn-outline"
          style={{ width: "auto", padding: "10px 20px" }}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function Tile({
  title,
  icon,
  accent,
  entries,
  variant,
  onClick,
}: {
  title: string;
  icon: string;
  accent: string;
  entries: DuaView[];
  variant?: "wide" | "tall";
  onClick: () => void;
}) {
  const count = entries.length;
  const doneCount = entries.filter(isDone).length;
  const subtitle =
    doneCount > 0 ? `${doneCount} of ${count} read` : count === 1 ? "1 dua" : `${count} duas`;
  return (
    <button
      type="button"
      className={`tile${variant ? ` bento-${variant}` : ""}`}
      data-tilt="9"
      onClick={onClick}
    >
      <span className="ticon" style={{ color: accent }}>
        <Icon name={icon} size={variant ? 24 : 20} />
      </span>
      <span>
        <span className="tt">{title}</span>
        <span className="ts" style={{ display: "block" }}>
          {subtitle}
        </span>
      </span>
      {variant === "wide" ? (
        <span className="chev">
          <Icon name="chevR" size={18} />
        </span>
      ) : null}
    </button>
  );
}

/** Decorative gold rosette behind "رَبَّنَا" on the Rabanna's library banner. */
export function RabbanaArt() {
  const petals = Array.from({ length: 16 }, (_, index) => (
    <path
      key={index}
      d="M54 12 L61 30 L54 42 L47 30 Z"
      fill="none"
      stroke="#EFCE8B"
      strokeOpacity={0.55}
      strokeWidth={1}
      transform={`rotate(${index * 22.5} 54 54)`}
    />
  ));
  return (
    <span className="rabbana-art" aria-hidden="true">
      <svg viewBox="0 0 108 108">{petals}</svg>
      <span className="word">رَبَّنَا</span>
    </span>
  );
}
