import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "@/components/Icon";
import { useApp } from "@/lib/app-context";
import { CATEGORIES, CATEGORY_LABEL, pad2, todayKey } from "@/lib/logic";
import type { Category, DuaFields } from "@/lib/types";

/* Creating a date formatter is slow, so the calendar shares one across all its days. */
const dayName = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const PRESET_COUNTS = [1, 3, 7, 10, 33, 99, 100];

/** Sheet / dialog chrome: backdrop click closes, focus moves inside, Tab is trapped. */
function Modal({
  centered,
  label,
  children,
}: {
  centered?: boolean;
  label: string;
  children: ReactNode;
}) {
  const api = useApp();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (sheet && !sheet.contains(document.activeElement)) sheet.focus();
  }, []);

  function trapFocus(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !sheetRef.current) return;
    const focusables = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className={`modal-backdrop${centered ? " modal-centered-wrap" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) api.closeModal();
      }}
    >
      <div
        className={`modal-sheet${centered ? " modal-dialog" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        ref={sheetRef}
        onKeyDown={trapFocus}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------------- add / edit ---------------- */

function AddEditModal({ existingId }: { existingId: number | null }) {
  const api = useApp();
  const existing = existingId != null ? api.byId(existingId) : undefined;
  const editingId = existing ? existingId : null;
  const { ui } = api;

  const defaultCategory: Category = existing
    ? existing.category
    : ui.tab === "MORNING"
      ? "MORNING"
      : ui.tab === "EVENING"
        ? "EVENING"
        : ui.collection === "RABBANAS"
          ? "RABBANA"
          : "GENERAL";

  const [title, setTitle] = useState(existing?.title ?? "");
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [subTag, setSubTag] = useState(existing?.subTag ?? "");
  const [arabicText, setArabicText] = useState(existing?.arabicText ?? "");
  const [transliteration, setTransliteration] = useState(existing?.transliteration ?? "");
  const [translation, setTranslation] = useState(existing?.translation ?? "");
  const [source, setSource] = useState(existing?.virtueOrSource ?? "");
  const [target, setTarget] = useState(String(existing?.targetCount ?? 1));
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please enter a title for this remembrance.");
      return;
    }
    const fields: DuaFields = {
      title: cleanTitle,
      category,
      subTag: subTag.trim(),
      arabicText: arabicText.trim(),
      transliteration: transliteration.trim(),
      translation: translation.trim(),
      virtueOrSource: source.trim(),
      targetCount: Math.min(999, Math.max(1, parseInt(target, 10) || 1)),
    };
    api.saveDua(fields, editingId);
  }

  return (
    <Modal label={existing ? "Edit Dua" : "Add to Cache"}>
      <h2>{existing ? "Edit Dua" : "Add to Cache"}</h2>
      <p className="msub">Kept on this device.</p>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="f-title">Title</label>
          <input
            id="f-title"
            required
            autoFocus
            maxLength={200}
            placeholder="e.g., Ayatul Kursi"
            value={title}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "f-title-error" : undefined}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError("");
            }}
          />
          {error ? (
            <p className="field-error" id="f-title-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="f-cat">Category</label>
          <select
            id="f-cat"
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABEL[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-sub">Tag (optional)</label>
          <input
            id="f-sub"
            placeholder="Dawn, Protection, Gratitude..."
            maxLength={80}
            value={subTag}
            onChange={(event) => setSubTag(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="f-ar">Arabic Text</label>
          <textarea
            id="f-ar"
            className="rtl"
            lang="ar"
            dir="rtl"
            placeholder="بِسْمِ اللهِ…"
            value={arabicText}
            onChange={(event) => setArabicText(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="f-tr">Transliteration (optional)</label>
          <textarea
            id="f-tr"
            value={transliteration}
            onChange={(event) => setTransliteration(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="f-en">Translation</label>
          <textarea
            id="f-en"
            value={translation}
            onChange={(event) => setTranslation(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="f-src">Source / Virtue Note (optional)</label>
          <input id="f-src" value={source} onChange={(event) => setSource(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="f-count">Repeat</label>
          <div className="chip-row">
            {PRESET_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                className="chip"
                aria-pressed={parseInt(target, 10) === count}
                onClick={() => setTarget(String(count))}
              >
                {count}×
              </button>
            ))}
          </div>
          <input
            id="f-count"
            type="number"
            inputMode="numeric"
            min={1}
            max={999}
            value={target}
            style={{ marginTop: 10 }}
            onChange={(event) => setTarget(event.target.value)}
          />
        </div>
        <div className="modal-actions">
          <button type="button" className="text-btn" onClick={api.closeModal}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {existing ? "Update" : "Save Dua"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- delete confirmation ---------------- */

function DeleteConfirmModal({ id }: { id: number }) {
  const api = useApp();
  const dua = api.byId(id);
  if (!dua) return null;
  return (
    <Modal centered label="Remove from cache?">
      <h2>Remove from cache?</h2>
      <p className="msub" style={{ fontSize: 14, lineHeight: "21px", color: "var(--on-bg)" }}>
        "{dua.title}" will be removed from your local library.
      </p>
      <div className="modal-actions">
        <button type="button" className="text-btn" onClick={api.closeModal}>
          Cancel
        </button>
        <button type="button" className="btn-danger-text" onClick={() => api.deleteDua(id)}>
          Remove
        </button>
      </div>
    </Modal>
  );
}

/* ---------------- reading history calendar ---------------- */

function CalendarModal() {
  const api = useApp();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(() => todayKey());
  const history = api.store.history;

  const now = new Date();
  const monthDate = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const startDay = monthDate.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthTitle = monthDate.toLocaleString("en-US", { month: "long", year: "numeric" });

  const cells: ReactNode[] = ["S", "M", "T", "W", "T", "F", "S"].map((letter, index) => (
    <span className="dow" key={`dow-${index}`}>
      {letter}
    </span>
  ));
  for (let blank = 0; blank < startDay; blank += 1) {
    cells.push(<span className="cal-day" key={`blank-${blank}`} aria-hidden="true" />);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${pad2(month + 1)}-${pad2(day)}`;
    const active = (history[key]?.length ?? 0) > 0;
    const isSelected = key === selected;
    cells.push(
      <button
        key={key}
        type="button"
        className={`cal-day${active ? " active" : ""}${isSelected ? " selected" : ""}`}
        onClick={() => setSelected(key)}
        aria-pressed={isSelected}
        aria-label={
          dayName.format(new Date(year, month, day)) +
          (active ? `: ${history[key].length} completed` : "")
        }
      >
        {day}
      </button>
    );
  }

  const titles = history[selected] ?? [];
  const [selYear, selMonth, selDay] = selected.split("-").map(Number);
  const selectedLabel = new Date(selYear, selMonth - 1, selDay).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <Modal centered label="Reading history">
      <div className="cal-nav">
        <button
          type="button"
          className="text-btn"
          onClick={() => setOffset((value) => value - 1)}
          aria-label="Previous month"
        >
          <Icon name="chevL" size={22} />
        </button>
        <span className="cm">{monthTitle}</span>
        <button
          type="button"
          className="text-btn"
          onClick={() => setOffset((value) => Math.min(0, value + 1))}
          disabled={offset >= 0}
          aria-label="Next month"
        >
          <Icon name="chevR" size={22} />
        </button>
      </div>
      <div className="cal-grid">{cells}</div>
      <div className="cal-foot">
        <div className="cf-t">
          {selectedLabel} · {titles.length ? `${titles.length} completed` : "No duas recorded"}
        </div>
        {titles.length ? (
          <ul>
            {titles.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="modal-actions">
        <button type="button" className="text-btn" onClick={api.closeModal}>
          Done
        </button>
      </div>
    </Modal>
  );
}

/* ---------------- reminder time picker ---------------- */

function TimePickerModal({ morning }: { morning: boolean }) {
  const api = useApp();
  const { prefs } = api;
  const baseHour = morning ? prefs.morningHour : prefs.eveningHour;
  const baseMinute = morning ? prefs.morningMinute : prefs.eveningMinute;

  const [hour12, setHour12] = useState(baseHour % 12 === 0 ? 12 : baseHour % 12);
  const [minute, setMinute] = useState(baseMinute);
  const [meridiem, setMeridiem] = useState<"AM" | "PM">(baseHour >= 12 ? "PM" : "AM");

  const minuteOptions = useMemo(() => {
    const set = new Set<number>([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, baseMinute]);
    return Array.from(set).sort((a, b) => a - b);
  }, [baseMinute]);

  const hourOptions = Array.from({ length: 12 }, (_, index) => index + 1);

  function confirm() {
    let hour24 = hour12 % 12;
    if (meridiem === "PM") hour24 += 12;
    api.applyReminderTime(morning, hour24, minute);
  }

  return (
    <Modal centered label={morning ? "Morning Reminder Time" : "Evening Reminder Time"}>
      <h2>{morning ? "Morning Reminder Time" : "Evening Reminder Time"}</h2>
      <p className="msub">Daily at your chosen local time.</p>
      <div className="time-grid">
        <div className="field">
          <label htmlFor="tp-hour">Hour</label>
          <select
            id="tp-hour"
            value={hour12}
            onChange={(event) => setHour12(Number(event.target.value))}
          >
            {hourOptions.map((hour) => (
              <option key={hour} value={hour}>
                {hour}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="tp-min">Minute</label>
          <select
            id="tp-min"
            value={minute}
            onChange={(event) => setMinute(Number(event.target.value))}
          >
            {minuteOptions.map((value) => (
              <option key={value} value={value}>
                {pad2(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="tp-ap">AM / PM</label>
          <select
            id="tp-ap"
            value={meridiem}
            onChange={(event) => setMeridiem(event.target.value === "PM" ? "PM" : "AM")}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
      </div>
      <div className="modal-actions">
        <button type="button" className="text-btn" onClick={api.closeModal}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={confirm}>
          Set Time
        </button>
      </div>
    </Modal>
  );
}

/* ---------------- host ---------------- */

/** Renders whichever sheet is open (or nothing). */
export function ModalHost() {
  const { ui } = useApp();
  const modal = ui.modal;
  if (!modal) return null;
  if (modal.kind === "addEdit") {
    return <AddEditModal key={`dua-${modal.id ?? "new"}`} existingId={modal.id} />;
  }
  if (modal.kind === "delete") return <DeleteConfirmModal id={modal.id} />;
  if (modal.kind === "calendar") return <CalendarModal />;
  return <TimePickerModal morning={modal.morning} />;
}
