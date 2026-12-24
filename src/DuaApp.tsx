import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Dock } from "@/components/Dock";
import { GlassDefs } from "@/components/GlassIcon";
import { SplashScreen, useSplashGate } from "@/components/SplashScreen";
import { TopBar } from "@/components/ui";
import { AppContext, type AppApi } from "@/lib/app-context";
import { startDepth } from "@/lib/depth";
import { rememberPlace } from "@/lib/place";
import {
  buildDuas,
  COLLECTIONS,
  dateKey,
  formatTime,
  isDone,
  isSeedId,
  loadStore,
  nextSortOrder,
  rolloverStore,
  saveStore,
  systemPrefersDark,
} from "@/lib/logic";
import { registerSnoozeHandler, syncReminders } from "@/lib/notifications";
import { consumeWidgetLaunch, syncWidget } from "@/lib/widget";
import type {
  Category,
  CollectionKey,
  DuaFields,
  DuaView,
  ModalState,
  Prefs,
  ReadingMode,
  Store,
  Tab,
  ThemeMode,
  UiState,
} from "@/lib/types";
import { ModalHost } from "@/modals/Modals";
import LegalScreen from "@/screens/LegalScreen";
import LibraryScreen from "@/screens/LibraryScreen";
import ReaderScreen from "@/screens/ReaderScreen";
import RemembranceScreen from "@/screens/RemembranceScreen";
import SettingsScreen from "@/screens/SettingsScreen";

function initialUi(): UiState {
  return {
    tab: "MORNING",
    view: "main",
    collection: null,
    readerIds: [],
    readerIndex: 0,
    mode: "read",
    memLevel: 0,
    memHints: {},
    modal: null,
    legalPage: null,
    motion: "none",
    origin: null,
  };
}

const TAB_ORDER: Tab[] = ["MORNING", "EVENING", "LIBRARY"];
const CALM_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Dua & Adhkaar: Morning / Evening remembrances, a searchable library, a
 * multi-mode reader, and reminders. All state lives on the device.
 */
export default function DuaApp() {
  const [store, setStore] = useState<Store>(loadStore);
  const [ui, setUi] = useState<UiState>(initialUi);
  const [search, setSearchState] = useState("");
  const [systemDark, setSystemDark] = useState<boolean>(systemPrefersDark);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  const toastTimer = useRef<number | null>(null);
  const toastSeq = useRef(0);
  const advanceTimer = useRef<number | null>(null);
  /** Bumped whenever the reading session changes; stale auto-advances self-cancel. */
  const sessionRef = useRef(0);
  const uiRef = useRef(ui);
  uiRef.current = ui;

  // The splash is only a veil: the app mounts and loads underneath it from the first render.
  const splashVideo = useRef<HTMLVideoElement>(null);
  const splashPhase = useSplashGate(splashVideo);

  const duas = useMemo(() => buildDuas(store), [store]);
  const duaMap = useMemo(() => new Map(duas.map((d) => [d.id, d] as const)), [duas]);
  const prefs = store.prefs;
  const dark = prefs.themeMode === "DARK" || (prefs.themeMode === "SYSTEM" && systemDark);
  const activeReaderId = ui.readerIds[ui.readerIndex];
  const readerDua: DuaView | undefined =
    activeReaderId != null ? duaMap.get(activeReaderId) : undefined;
  const readerTotal = ui.readerIds.length;
  const showReader = ui.view === "reader" && readerDua != null;

  /* 3D effects: "full", "lite" (this device could not keep up) or "off". See lib/depth.ts. */
  const phoneRef = useRef<HTMLDivElement>(null);
  const [calm, setCalm] = useState(() => window.matchMedia?.(CALM_QUERY).matches ?? false);
  const [slow, setSlow] = useState(false);
  const fx = calm || !prefs.depthEffects ? "off" : slow ? "lite" : "full";

  /* ---------------- effects ---------------- */

  useLayoutEffect(() => {
    document.documentElement.dataset.fx = fx;
    if (fx === "off" || !phoneRef.current) return;
    return startDepth(phoneRef.current, fx === "full", () => setSlow(true));
  }, [fx]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(CALM_QUERY);
    const onChange = (event: MediaQueryListEvent) => setCalm(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Self-heal the stored data: whatever loadStore repaired or defaulted is written
  // back once on mount, so legacy/corrupt records are fixed permanently.
  useEffect(() => {
    saveStore(store);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    // Colours the phone's own status bar, so it matches the app rather than the OS theme.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#000000" : "#FAF8F4");
  }, [dark]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Automatic local midnight counter reset (preserves history / streaks).
  useEffect(() => {
    const next = rolloverStore(store, now);
    if (!next) return;
    setStore(next);
    saveStore(next);
    showToast("New day — today's counters have reset");
  }, [now, store.countsDate]);

  // Keep native / browser notifications aligned with the current effective times.
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void syncReminders(prefs, new Date());
    }, 150);
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncReminders(prefsRef.current, new Date());
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [
    store.countsDate,
    prefs.morningEnabled,
    prefs.eveningEnabled,
    prefs.morningHour,
    prefs.morningMinute,
    prefs.morningOffset,
    prefs.eveningHour,
    prefs.eveningMinute,
    prefs.eveningOffset,
    prefs.prayerTimeMode,
    prefs.calcMethod,
    prefs.highLatitudeRule,
    prefs.latitude,
    prefs.longitude,
  ]);

  // "Snooze 10 min" on Android notifications.
  useEffect(() => registerSnoozeHandler((message) => showToast(message)), []);

  // Keep the glass home-screen widget in sync with today's duas, counts and theme.
  useEffect(() => {
    const timer = window.setTimeout(() => void syncWidget(duas, prefs, dark), 350);
    const refresh = () => {
      if (document.visibilityState === "visible") void syncWidget(duas, prefs, dark);
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [duas, prefs, dark]);

  // Tapping the widget opens the matching tab and that dua in the reader.
  const duasRef = useRef(duas);
  duasRef.current = duas;
  useEffect(() => {
    let active = true;
    const check = () => {
      void consumeWidgetLaunch().then((launch) => {
        if (!active || !launch.tab) return;
        setTab(launch.tab);
        if (launch.duaId > 0 && duasRef.current.some((d) => d.id === launch.duaId)) {
          openReader(launch.duaId);
        }
      });
    };
    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    },
    []
  );

  // Escape closes the modal first, then leaves the reader / settings.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const current = uiRef.current;
      if (current.modal) {
        setUi((prev) => ({ ...prev, modal: null }));
      } else if (current.legalPage) {
        setUi((prev) => ({ ...prev, legalPage: null, motion: "pop" }));
      } else if (current.view === "reader") {
        cancelAdvance();
        sessionRef.current += 1;
        setUi((prev) => ({
          ...prev,
          view: "main",
          motion: "pop",
          mode: "read",
          memLevel: 0,
          memHints: {},
        }));
      } else if (current.view === "settings") {
        setUi((prev) => ({ ...prev, view: "main", motion: "pop" }));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ---------------- plumbing ---------------- */

  function cancelAdvance() {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }

  /** Apply a mutation to a deep copy of the store and persist it. */
  function commit(recipe: (draft: Store) => void) {
    setStore((prev) => {
      const draft = JSON.parse(JSON.stringify(prev)) as Store;
      recipe(draft);
      saveStore(draft);
      return draft;
    });
  }

  function showToast(message: string) {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, message });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 2600);
  }

  function byId(id: number): DuaView | undefined {
    return duaMap.get(id);
  }

  /* ---------------- navigation ---------------- */

  function setSearch(query: string) {
    setSearchState(query);
  }

  function setTab(tab: Tab) {
    cancelAdvance();
    sessionRef.current += 1;
    setUi((prev) => ({
      ...prev,
      tab,
      motion:
        tab === prev.tab
          ? prev.motion
          : TAB_ORDER.indexOf(tab) > TAB_ORDER.indexOf(prev.tab)
            ? "right"
            : "left",
      view: "main",
      collection: tab === "LIBRARY" ? prev.collection : null,
      mode: "read",
      memLevel: 0,
      memHints: {},
    }));
  }

  function openCollection(key: CollectionKey) {
    rememberPlace();
    setSearchState("");
    setUi((prev) => ({
      ...prev,
      motion: "push",
      tab: "LIBRARY",
      collection: key,
      view: "main",
      mode: "read",
      memLevel: 0,
      memHints: {},
    }));
  }

  function closeCollection() {
    setUi((prev) => ({ ...prev, collection: null, motion: "pop" }));
  }

  function openSettings() {
    rememberPlace();
    setUi((prev) => ({ ...prev, view: "settings", legalPage: null, motion: "push" }));
  }

  function closeSettings() {
    setUi((prev) => ({ ...prev, view: "main", motion: "pop", legalPage: null }));
  }

  function openLegal(page: "privacy" | "terms") {
    setUi((prev) => ({ ...prev, legalPage: page, motion: "push" }));
  }

  function closeLegal() {
    setUi((prev) => ({ ...prev, legalPage: null, view: "settings", motion: "pop" }));
  }

  function openModal(modal: ModalState) {
    setUi((prev) => ({ ...prev, modal }));
  }

  function closeModal() {
    setUi((prev) => ({ ...prev, modal: null }));
  }

  /* ---------------- reader ---------------- */

  function openReader(
    id: number,
    queue?: number[],
    from?: DOMRect | { x: number; y: number; width: number; height: number }
  ) {
    const ids = queue && queue.length ? queue.slice() : [id];
    const index = Math.max(0, ids.indexOf(id));
    cancelAdvance();
    sessionRef.current += 1;
    rememberPlace();
    setUi((prev) => ({
      ...prev,
      motion: "push",
      origin: from ? { x: from.x, y: from.y, width: from.width, height: from.height } : null,
      view: "reader",
      readerIds: ids,
      readerIndex: index,
      mode: "read",
      memLevel: 0,
      memHints: {},
    }));
  }

  function closeReader() {
    cancelAdvance();
    sessionRef.current += 1;
    setUi((prev) => ({
      ...prev,
      view: "main",
      motion: "pop",
      mode: "read",
      memLevel: 0,
      memHints: {},
    }));
  }

  function readerPrev() {
    cancelAdvance();
    sessionRef.current += 1;
    setUi((prev) => ({
      ...prev,
      motion: "prev",
      readerIndex: Math.max(0, prev.readerIndex - 1),
      mode: "read",
      memLevel: 0,
      memHints: {},
    }));
  }

  function readerNext() {
    cancelAdvance();
    sessionRef.current += 1;
    const current = uiRef.current;
    if (current.readerIndex + 1 < current.readerIds.length) {
      setUi((prev) => ({
        ...prev,
        motion: "next",
        readerIndex: prev.readerIndex + 1,
        mode: "read",
        memLevel: 0,
        memHints: {},
      }));
    } else {
      setUi((prev) => ({
        ...prev,
        view: "main",
        motion: "pop",
        mode: "read",
        memLevel: 0,
        memHints: {},
      }));
      showToast("MashaAllah · session complete");
    }
  }

  function setMode(mode: ReadingMode) {
    rememberPlace();
    setUi((prev) => ({ ...prev, mode, motion: "push", memLevel: 0, memHints: {} }));
  }

  function backToReading() {
    setUi((prev) => ({ ...prev, mode: "read", motion: "pop" }));
  }

  function memHint(index: number) {
    setUi((prev) => ({ ...prev, memHints: { ...prev.memHints, [index]: !prev.memHints[index] } }));
  }

  function memSetLevel(level: number) {
    setUi((prev) => ({ ...prev, memLevel: level, memHints: {} }));
  }

  function toggleLearned() {
    const current = uiRef.current;
    const id = current.readerIds[current.readerIndex];
    if (id == null) return;
    commit((draft) => {
      const index = draft.learned.indexOf(id);
      if (index >= 0) draft.learned.splice(index, 1);
      else draft.learned.push(id);
    });
  }

  /* ---------------- progress ---------------- */

  function countDua(id: number, fromReader: boolean) {
    const dua = duaMap.get(id);
    if (!dua) return;
    // Tapping an already-completed counter resets it (same toggle as the preview).
    if (isDone(dua)) {
      resetDua(id);
      return;
    }
    const target = Math.max(1, dua.targetCount);
    const nextCount = Math.min(target, (store.counts[String(id)] ?? 0) + 1);
    const nowDone = nextCount >= target;

    if (
      prefs.hapticsEnabled &&
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      try {
        navigator.vibrate(8);
      } catch {
        /* haptics are best-effort */
      }
    }

    commit((draft) => {
      draft.counts[String(id)] = nextCount;
      if (nowDone) {
        const key = dateKey(new Date());
        const titles = draft.history[key] ?? (draft.history[key] = []);
        if (!titles.includes(dua.title)) titles.push(dua.title);
      }
    });

    if (!fromReader || !nowDone) return;

    const current = uiRef.current;
    if (current.view !== "reader" || current.readerIds[current.readerIndex] !== id) return;

    cancelAdvance();
    const token = sessionRef.current;
    const index = current.readerIndex;
    const total = current.readerIds.length;

    // Let the completed ring show for a beat, then move on automatically.
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      const live = uiRef.current;
      // Skip if the user has navigated, reset or left the reader in the meantime.
      if (sessionRef.current !== token || live.view !== "reader" || live.readerIndex !== index) {
        return;
      }
      if (index + 1 < total) {
        setUi((prev) => ({
          ...prev,
          motion: "next",
          readerIndex: index + 1,
          mode: "read",
          memLevel: 0,
          memHints: {},
        }));
      } else {
        setUi((prev) => ({
          ...prev,
          view: "main",
          motion: "pop",
          mode: "read",
          memLevel: 0,
          memHints: {},
        }));
        showToast("MashaAllah · session complete");
      }
    }, 600);
  }

  function resetDua(id: number) {
    cancelAdvance();
    sessionRef.current += 1;
    if (!duaMap.has(id)) return;
    commit((draft) => {
      draft.counts[String(id)] = 0;
    });
  }

  function toggleFavorite(id: number) {
    commit((draft) => {
      const index = draft.favorites.indexOf(id);
      if (index >= 0) draft.favorites.splice(index, 1);
      else draft.favorites.push(id);
    });
  }

  function resetCategory(category: Category) {
    cancelAdvance();
    sessionRef.current += 1;
    commit((draft) => {
      for (const dua of duas) {
        if (dua.category === category) draft.counts[String(dua.id)] = 0;
      }
    });
    showToast("Today’s counters reset");
  }

  function resetAll() {
    cancelAdvance();
    sessionRef.current += 1;
    commit((draft) => {
      for (const dua of duas) draft.counts[String(dua.id)] = 0;
    });
    showToast("Today’s counters reset");
  }

  function restoreCollection() {
    const had = store.deleted.length > 0;
    commit((draft) => {
      draft.deleted = [];
    });
    showToast(
      had ? "Authentic Duas collection restored" : "Authentic collection is already in your library"
    );
  }

  /* ---------------- preferences ---------------- */

  function setTheme(mode: ThemeMode) {
    commit((draft) => {
      draft.prefs.themeMode = mode;
    });
  }

  function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    commit((draft) => {
      draft.prefs = { ...draft.prefs, [key]: value };
    });
  }

  function applyReminderTime(morning: boolean, hour24: number, minute: number) {
    commit((draft) => {
      // Picking a manual time explicitly switches out of automatic location mode.
      draft.prefs.prayerTimeMode = "manual";
      if (morning) {
        draft.prefs.morningHour = hour24;
        draft.prefs.morningMinute = minute;
        draft.prefs.morningEnabled = true;
      } else {
        draft.prefs.eveningHour = hour24;
        draft.prefs.eveningMinute = minute;
        draft.prefs.eveningEnabled = true;
      }
    });
    setUi((prev) => ({ ...prev, modal: null }));
    showToast(
      `${morning ? "Morning" : "Evening"} reminder set · ${formatTime(hour24 * 60 + minute)}`
    );
  }

  /* ---------------- dua CRUD ---------------- */

  function saveDua(fields: DuaFields, id: number | null) {
    const editing = id != null && duaMap.has(id);
    if (editing) {
      commit((draft) => {
        if (isSeedId(id)) {
          draft.edits[String(id)] = { ...fields };
        } else {
          draft.custom = draft.custom.map((dua) =>
            dua.id === id ? { ...dua, ...fields, id: dua.id, sortOrder: dua.sortOrder } : dua
          );
        }
      });
    } else {
      commit((draft) => {
        // FIX: new ids come from a persisted counter, so deleting a custom dua
        // and adding another can never resurrect its old counters/favorites.
        const newId = Math.max(1, Math.floor(draft.nextId));
        draft.nextId = newId + 1;
        draft.custom.push({ id: newId, sortOrder: nextSortOrder(draft.custom), ...fields });
      });
    }
    setUi((prev) => ({ ...prev, modal: null }));
    showToast(editing ? "Dua updated" : "Saved to your library");
  }

  function deleteDua(id: number) {
    const wasSeed = isSeedId(id);
    cancelAdvance();
    sessionRef.current += 1;

    commit((draft) => {
      if (wasSeed) {
        if (!draft.deleted.includes(id)) draft.deleted.push(id);
      } else {
        draft.custom = draft.custom.filter((dua) => dua.id !== id);
      }
      delete draft.edits[String(id)];
      delete draft.counts[String(id)];
      draft.favorites = draft.favorites.filter((value) => value !== id);
      draft.learned = draft.learned.filter((value) => value !== id);
    });

    setUi((prev) => {
      if (prev.view !== "reader") return { ...prev, modal: null };
      const remaining = prev.readerIds.filter((value) => value !== id);
      if (!remaining.length) {
        return {
          ...prev,
          modal: null,
          motion: "pop",
          view: "main",
          readerIds: [],
          readerIndex: 0,
          mode: "read",
          memLevel: 0,
          memHints: {},
        };
      }
      return {
        ...prev,
        modal: null,
        motion: "next",
        readerIds: remaining,
        readerIndex: Math.min(prev.readerIndex, remaining.length - 1),
        mode: "read",
        memLevel: 0,
        memHints: {},
      };
    });

    showToast("Removed from your library");
  }

  /* ---------------- context value ---------------- */

  const api: AppApi = {
    store,
    duas,
    prefs,
    ui,
    dark,
    search,
    readerDua,
    readerTotal,
    readerIndex: ui.readerIndex,
    byId,
    setSearch,
    setTab,
    openCollection,
    closeCollection,
    openSettings,
    closeSettings,
    openLegal,
    closeLegal,
    openReader,
    closeReader,
    readerPrev,
    readerNext,
    setMode,
    backToReading,
    memHint,
    memSetLevel,
    toggleLearned,
    countDua,
    resetDua,
    toggleFavorite,
    resetCategory,
    resetAll,
    restoreCollection,
    setTheme,
    setPref,
    applyReminderTime,
    openModal,
    closeModal,
    saveDua,
    deleteDua,
    showToast,
  };

  /* ---------------- render ---------------- */

  const hours = now.getHours() % 12 || 12;
  const clock = `${hours}:${now.getMinutes() < 10 ? "0" : ""}${now.getMinutes()}`;

  const caption =
    ui.legalPage
      ? ui.legalPage === "privacy"
        ? "Privacy policy"
        : "Terms and conditions"
      : ui.view === "settings"
        ? "Settings"
      : showReader
        ? ui.mode === "memorize"
          ? "Reader · Memorize"
          : "Reader"
        : ui.tab === "LIBRARY"
          ? search.trim()
            ? "Library · Search"
            : ui.collection
              ? `Library · ${COLLECTIONS[ui.collection].title}`
              : "Library"
          : ui.tab === "MORNING"
            ? "Morning"
            : "Evening";

  // The light behind the glass follows what is being read, or the tab.
  const readerMood = readerDua?.category === "MORNING" || readerDua?.category === "EVENING" ? readerDua.category : "LIBRARY";
  const mood: Tab = showReader ? readerMood : ui.tab;

  let screen;
  if (showReader) {
    screen = <ReaderScreen key="reader" />;
  } else if (ui.legalPage) {
    screen = <LegalScreen key={`legal-${ui.legalPage}`} page={ui.legalPage} />;
  } else if (ui.view === "settings") {
    screen = <SettingsScreen key="settings" />;
  } else {
    // The bars stay put between tabs; only the content in the middle moves.
    screen = (
      <div className="screen" key="main">
        <TopBar />
        {ui.tab === "LIBRARY" ? (
          <LibraryScreen key="library" />
        ) : (
          <RemembranceScreen key={`remembrance-${ui.tab}`} />
        )}
        <Dock />
      </div>
    );
  }

  return (
    <AppContext.Provider value={api}>
      <main className="stage">
        <GlassDefs />
        <div className="phone" ref={phoneRef} data-modal={ui.modal ? "" : undefined}>
          <div className="statusbar" aria-hidden="true">
            <span className="status-time">{clock}</span>
            <span className="status-icons">
              <span className="bars">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="battery">
                <i />
              </span>
            </span>
          </div>
          <div id="app" data-motion={ui.motion}>
            <div className="ambient" data-mood={mood} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            {screen}
          </div>
          <div id="modal-root">
            <ModalHost />
          </div>
          <div className={toast ? "toast show" : "toast"} role="status" aria-live="polite">
            {toast?.message ?? ""}
          </div>
          <div className="fx-layer" aria-hidden="true" />
          {splashPhase !== "gone" && (
            <SplashScreen leaving={splashPhase === "leaving"} videoRef={splashVideo} />
          )}
        </div>
        <p className="stage-caption">
          Preview of the Android app · <strong>{caption}</strong> · same screens and data
        </p>
      </main>
    </AppContext.Provider>
  );
}
