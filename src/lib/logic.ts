// Pure domain logic: persistence, merging, search, dates, streaks, collections.
// Mirrors the Kotlin app's Room + DataStore behaviour, with a few robustness fixes
// over the original browser preview (see the notes on loadStore / normalizeText).
import { SEED_DUAS } from "@/data/seedDuas";
import { CALC_METHOD_KEYS, HIGH_LATITUDE_RULE_KEYS } from "./prayerTimes";
import type {
  CalcMethodKey,
  Category,
  HighLatitudeRuleKey,
  CollectionKey,
  Dua,
  DuaFields,
  DuaView,
  Prefs,
  Store,
  StreakDay,
  ThemeMode,
} from "./types";

/** Kept identical to the preview so existing progress carries over. */
export const STORAGE_KEY = "dua-app-preview-v1";
/** Complete on-device cache of every dua (seed + edits + custom + progress). */
export const CACHE_KEY = "dua-app-cache-v1";

/** Offsets (in minutes) offered for reminders. */
export const REMINDER_OFFSETS = [-30, -15, 0, 15, 30, 60] as const;

export const CATEGORY_LABEL: Record<Category, string> = {
  MORNING: "Morning",
  EVENING: "Evening",
  GENERAL: "General",
  RABBANA: "Rabbanas",
};

export const CATEGORIES: Category[] = ["MORNING", "EVENING", "GENERAL", "RABBANA"];

export const DEFAULT_PREFS: Prefs = {
  themeMode: "LIGHT",
  morningEnabled: true,
  morningHour: 6,
  morningMinute: 30,
  morningOffset: 0,
  eveningEnabled: true,
  eveningHour: 17,
  eveningMinute: 30,
  eveningOffset: 0,
  arabicScale: 1.0,
  showTransliteration: true,
  showTranslation: true,
  hapticsEnabled: true,
  depthEffects: true,
  spatialAudio: true,
  prayerTimeMode: "manual",
  calcMethod: "MuslimWorldLeague",
  highLatitudeRule: "Recommended",
  latitude: null,
  longitude: null,
  locationLabel: "",
};

const SEED_IDS: ReadonlySet<number> = new Set(SEED_DUAS.map((d) => d.id));
const SEED_MAX_ID = SEED_DUAS.reduce((max, d) => Math.max(max, d.id), 0);
const SEED_MAX_SORT = SEED_DUAS.reduce((max, d) => Math.max(max, d.sortOrder), 0);
const MIN_SCALE = 0.85;
const MAX_SCALE = 1.45;
const MAX_TARGET = 999;

export function isSeedId(id: number): boolean {
  return SEED_IDS.has(id);
}

/* ------------------------------------------------------------------ */
/* Sanitising loaded data                                              */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as string[]).includes(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function asInt(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? clamp(Math.round(value), min, max)
    : fallback;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const out: number[] = [];
  for (const item of value) {
    if (typeof item === "number" && Number.isFinite(item) && !out.includes(item)) out.push(item);
  }
  return out;
}

function offsetFrom(value: unknown): number {
  return typeof value === "number" && (REMINDER_OFFSETS as readonly number[]).includes(value)
    ? value
    : 0;
}

function fieldsOf(dua: Dua): DuaFields {
  const {
    title,
    category,
    subTag,
    arabicText,
    transliteration,
    translation,
    virtueOrSource,
    targetCount,
  } = dua;
  return {
    title,
    category,
    subTag,
    arabicText,
    transliteration,
    translation,
    virtueOrSource,
    targetCount,
  };
}

/** Coerce an arbitrary object into valid Duas fields, falling back per-field. */
function sanitizeFields(value: unknown, base: DuaFields): DuaFields {
  if (!isRecord(value)) return { ...base };
  const title = asString(value.title, base.title).trim();
  return {
    title: title ? title.slice(0, 200) : base.title,
    category: isCategory(value.category) ? value.category : base.category,
    subTag: asString(value.subTag, base.subTag).trim().slice(0, 80),
    arabicText: asString(value.arabicText, base.arabicText),
    transliteration: asString(value.transliteration, base.transliteration),
    translation: asString(value.translation, base.translation),
    virtueOrSource: asString(value.virtueOrSource, base.virtueOrSource),
    targetCount: asInt(value.targetCount, base.targetCount, 1, MAX_TARGET),
  };
}

function defaultBaseFields(): DuaFields {
  return {
    title: "",
    category: "GENERAL",
    subTag: "",
    arabicText: "",
    transliteration: "",
    translation: "",
    virtueOrSource: "",
    targetCount: 1,
  };
}

/** Custom duas need an id + title; everything else is repaired field by field. */
function sanitizeCustomDua(value: unknown): Dua | null {
  if (!isRecord(value)) return null;
  const id = value.id;
  if (typeof id !== "number" || !Number.isInteger(id) || id < 1) return null;
  const title = asString(value.title).trim();
  if (!title) return null;
  const fields = sanitizeFields(value, { ...defaultBaseFields(), title: title.slice(0, 200) });
  return {
    id,
    ...fields,
    sortOrder: asInt(value.sortOrder, id, 0, Number.MAX_SAFE_INTEGER),
  };
}

function defaultStore(): Store {
  return {
    counts: {},
    countsDate: todayKey(),
    favorites: [],
    learned: [],
    custom: [],
    deleted: [],
    edits: {},
    history: {},
    prefs: { ...DEFAULT_PREFS },
    nextId: SEED_MAX_ID + 1,
  };
}

/**
 * Read persisted state defensively. The original preview trusted the parsed JSON,
 * so a legacy/corrupt value such as `5` or `"text"` could throw inside strict mode
 * and blank the whole app. Every field is now validated and repaired.
 */
export function loadStore(): Store {
  const store = defaultStore();
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    raw = null;
  }
  if (!isRecord(raw)) return store;

  // --- preferences ---
  const p = isRecord(raw.prefs) ? raw.prefs : {};
  const theme = p.themeMode;
  store.prefs = {
    themeMode:
      theme === "DARK" || theme === "SYSTEM" || theme === "LIGHT" ? (theme as ThemeMode) : "LIGHT",
    morningEnabled: asBool(p.morningEnabled, DEFAULT_PREFS.morningEnabled),
    morningHour: asInt(p.morningHour, DEFAULT_PREFS.morningHour, 0, 23),
    morningMinute: asInt(p.morningMinute, DEFAULT_PREFS.morningMinute, 0, 59),
    morningOffset: offsetFrom(p.morningOffset),
    eveningEnabled: asBool(p.eveningEnabled, DEFAULT_PREFS.eveningEnabled),
    eveningHour: asInt(p.eveningHour, DEFAULT_PREFS.eveningHour, 0, 23),
    eveningMinute: asInt(p.eveningMinute, DEFAULT_PREFS.eveningMinute, 0, 59),
    eveningOffset: offsetFrom(p.eveningOffset),
    arabicScale:
      typeof p.arabicScale === "number" && Number.isFinite(p.arabicScale)
        ? Math.round(clamp(p.arabicScale, MIN_SCALE, MAX_SCALE) * 100) / 100
        : DEFAULT_PREFS.arabicScale,
    showTransliteration: asBool(p.showTransliteration, DEFAULT_PREFS.showTransliteration),
    showTranslation: asBool(p.showTranslation, DEFAULT_PREFS.showTranslation),
    hapticsEnabled: asBool(p.hapticsEnabled, DEFAULT_PREFS.hapticsEnabled),
    depthEffects: asBool(p.depthEffects, DEFAULT_PREFS.depthEffects),
    spatialAudio: asBool(p.spatialAudio, DEFAULT_PREFS.spatialAudio),
    prayerTimeMode: p.prayerTimeMode === "auto" ? "auto" : "manual",
    calcMethod:
      typeof p.calcMethod === "string" && CALC_METHOD_KEYS.includes(p.calcMethod)
        ? (p.calcMethod as CalcMethodKey)
        : DEFAULT_PREFS.calcMethod,
    highLatitudeRule:
      typeof p.highLatitudeRule === "string" && HIGH_LATITUDE_RULE_KEYS.includes(p.highLatitudeRule)
        ? (p.highLatitudeRule as HighLatitudeRuleKey)
        : DEFAULT_PREFS.highLatitudeRule,
    latitude:
      typeof p.latitude === "number" && Number.isFinite(p.latitude) && Math.abs(p.latitude) <= 90
        ? p.latitude
        : null,
    longitude:
      typeof p.longitude === "number" && Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180
        ? p.longitude
        : null,
    locationLabel: asString(p.locationLabel, "").slice(0, 80),
  };
  if (store.prefs.latitude === null || store.prefs.longitude === null) {
    store.prefs.locationLabel = "";
  }

  // --- counters (stringified ids, positive finite integers only) ---
  const savedDate = typeof raw.countsDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.countsDate)
    ? raw.countsDate
    : null;
  const currentDate = todayKey();
  if (isRecord(raw.counts) && (savedDate === null || savedDate === currentDate)) {
    for (const [key, value] of Object.entries(raw.counts)) {
      if (!/^\d+$/.test(key)) continue;
      if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        store.counts[key] = Math.min(MAX_TARGET, Math.floor(value));
      }
    }
  }
  // A store from a previous day starts with clean daily counters.
  store.countsDate = currentDate;

  store.favorites = asNumberArray(raw.favorites);
  store.learned = asNumberArray(raw.learned);

  // Only seeded duas can be "deleted"; custom ones are removed outright.
  store.deleted = asNumberArray(raw.deleted).filter((id) => SEED_IDS.has(id));

  // --- custom duas (unique, never colliding with a seed id) ---
  if (Array.isArray(raw.custom)) {
    const seen = new Set<number>();
    for (const item of raw.custom) {
      const dua = sanitizeCustomDua(item);
      if (!dua || SEED_IDS.has(dua.id) || seen.has(dua.id)) continue;
      seen.add(dua.id);
      store.custom.push(dua);
    }
  }

  // --- edits to seeded duas ---
  if (isRecord(raw.edits)) {
    for (const [key, value] of Object.entries(raw.edits)) {
      const seed = SEED_DUAS.find((d) => String(d.id) === key);
      if (!seed) continue;
      store.edits[key] = sanitizeFields(value, fieldsOf(seed));
    }
  }

  // --- reading history ---
  if (isRecord(raw.history)) {
    for (const [key, value] of Object.entries(raw.history)) {
      if (!Array.isArray(value)) continue;
      const titles: string[] = [];
      for (const item of value) {
        if (typeof item === "string" && item && !titles.includes(item)) titles.push(item);
      }
      if (titles.length) store.history[key] = titles;
    }
  }

  // --- monotonic id source ---
  let nextId = SEED_MAX_ID + 1;
  if (typeof raw.nextId === "number" && Number.isFinite(raw.nextId)) {
    nextId = Math.max(nextId, Math.floor(raw.nextId));
  }
  for (const dua of store.custom) nextId = Math.max(nextId, dua.id + 1);
  store.nextId = nextId;

  return store;
}

/** Merge seed data + edits + custom duas + progress into the list the UI renders. */
export function buildDuas(store: Store): DuaView[] {
  const out: DuaView[] = [];
  const deleted = new Set(store.deleted);
  for (const seed of SEED_DUAS) {
    if (deleted.has(seed.id)) continue;
    const edit = store.edits[String(seed.id)];
    const merged: Dua = edit
      ? { ...seed, ...edit, id: seed.id, sortOrder: seed.sortOrder }
      : { ...seed };
    out.push({
      ...merged,
      currentCount: store.counts[String(seed.id)] ?? 0,
      isFavorite: store.favorites.includes(seed.id),
      isCustom: false,
    });
  }
  for (const custom of store.custom) {
    out.push({
      ...custom,
      currentCount: store.counts[String(custom.id)] ?? 0,
      isFavorite: store.favorites.includes(custom.id),
      isCustom: true,
    });
  }
  out.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  return out;
}

/** Cache every built dua on the device so the full collection is always available offline. */
export function cacheAllDuas(store: Store): void {
  try {
    const duas = buildDuas(store);
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ version: 1, updatedAt: Date.now(), count: duas.length, duas })
    );
  } catch {
    /* storage full or blocked - the session still works in memory */
  }
}

/** Read the on-device dua cache defensively; null when missing or invalid. */
export function loadCachedDuas(): DuaView[] | null {
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (!isRecord(raw) || !Array.isArray(raw.duas)) return null;
    return raw.duas.filter(
      (d): d is DuaView =>
        isRecord(d) &&
        typeof d.id === "number" &&
        typeof d.title === "string" &&
        typeof d.arabicText === "string"
    );
  } catch {
    return null;
  }
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage full or blocked - the session still works in memory */
  }
  cacheAllDuas(store);
}

export function nextSortOrder(custom: Dua[]): number {
  let max = SEED_MAX_SORT;
  for (const dua of custom) max = Math.max(max, dua.sortOrder);
  return max + 1;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

export function isDone(dua: Pick<DuaView, "currentCount" | "targetCount">): boolean {
  return dua.currentCount >= Math.max(1, dua.targetCount);
}

/** Reminder time in minutes since midnight, with the user's offset applied. */
export function reminderMinutes(prefs: Prefs, morning: boolean): number {
  const raw = morning
    ? prefs.morningHour * 60 + prefs.morningMinute + prefs.morningOffset
    : prefs.eveningHour * 60 + prefs.eveningMinute + prefs.eveningOffset;
  return ((raw % 1440) + 1440) % 1440;
}

export function formatTime(minutes: number): string {
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(total / 60);
  const minute = total % 60;
  const suffix = hour24 < 12 ? "AM" : "PM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute < 10 ? "0" : ""}${minute} ${suffix}`;
}

export function pad2(value: number): string {
  return (value < 10 ? "0" : "") + value;
}

/** Local calendar day key, e.g. "2026-03-05". */
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayKey(now: Date = new Date()): string {
  return dateKey(now);
}

/**
 * If the local date has rolled over while the app was open, clear today's counters
 * while keeping history, streaks, favorites, custom duas and preferences.
 * Returns null when nothing needs to change.
 */
export function rolloverStore(store: Store, now: Date = new Date()): Store | null {
  const today = todayKey(now);
  if (store.countsDate === today) return null;
  return { ...store, counts: {}, countsDate: today };
}

/** Consecutive days (ending today, or yesterday if today is still empty) with activity. */
export function streakDays(history: Record<string, string[]>, now: Date = new Date()): number {
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!history[dateKey(cursor)]?.length) cursor.setDate(cursor.getDate() - 1);
  while (history[dateKey(cursor)]?.length) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** The last seven days, oldest first, for the streak row. */
export function lastSevenDays(
  history: Record<string, string[]>,
  now: Date = new Date()
): StreakDay[] {
  const days: StreakDay[] = [];
  const initials = "SMTWTFS";
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = dateKey(day);
    days.push({
      initial: initials[day.getDay()],
      date: day.getDate(),
      done: (history[key]?.length ?? 0) > 0,
      today: key === dateKey(now),
    });
  }
  return days;
}

export function sourceShort(dua: Dua): string {
  const short = (dua.virtueOrSource || "").split(" — ")[0].split(", ")[0].trim();
  return short || dua.subTag || CATEGORY_LABEL[dua.category];
}

/** "Upon Waking Up (Life After Sleep)" -> "Life After Sleep" inside grouped lists. */
export function listTitle(dua: Dua): string {
  const prefixes: Record<string, string> = {
    "Waking Up": "Upon Waking Up (",
    "Leaving Home": "When Leaving the House (",
  };
  const prefix = prefixes[dua.subTag];
  if (prefix && dua.title.startsWith(prefix) && dua.title.endsWith(")")) {
    const inner = dua.title.slice(prefix.length, -1).trim();
    return inner || dua.title;
  }
  return dua.title;
}

/** Source card body: the reference plus an honest grading note. */
export function sourceText(dua: Dua): string {
  const grading = /ḥasan|ṣaḥīḥ|weak|ḍaʿīf/i.test(dua.virtueOrSource || "");
  return `${dua.virtueOrSource || "No reference provided"}\n${
    grading ? "Grading quoted from the saved reference." : "No grading recorded."
  }`;
}

/** "Morning · Waking Up" (skips the separator when a custom dua has no tag). */
export function categoryPill(dua: Dua): string {
  return [CATEGORY_LABEL[dua.category], dua.subTag.trim()].filter(Boolean).join(" · ");
}

export interface Accent {
  accent: string;
  bg: string;
  fg: string;
}

export function categoryAccent(category: Category): Accent {
  if (category === "MORNING") {
    return {
      accent: "var(--morning-accent)",
      bg: "var(--morning-container)",
      fg: "var(--morning-text)",
    };
  }
  if (category === "EVENING") {
    return {
      accent: "var(--evening-accent)",
      bg: "var(--evening-container)",
      fg: "var(--evening-text)",
    };
  }
  if (category === "RABBANA") {
    return {
      accent: "var(--secondary)",
      bg: "var(--secondary-container)",
      fg: "var(--on-secondary-container)",
    };
  }
  return {
    accent: "var(--primary)",
    bg: "var(--primary-container)",
    fg: "var(--on-primary-container)",
  };
}

export function collectionAccent(key: CollectionKey, dark: boolean): string {
  const map: Record<CollectionKey, string> = {
    RABBANAS: "var(--secondary)",
    PRAYER: dark ? "#7FD4B0" : "#266D52",
    FOOD: dark ? "#E9A970" : "#A85D24",
    HEALING: dark ? "#F0C869" : "#9A6E12",
    TRAVEL: dark ? "#D99B66" : "#8F5322",
    NIGHT_SLEEP: dark ? "#AEB4FF" : "#5B5FC7",
    DAILY: "var(--primary)",
    HOME: dark ? "#F0B872" : "#B5732A",
    PROTECTION: dark ? "#9CC3F5" : "#3F74B8",
    CLOTHING: dark ? "#D9B6F0" : "#8E5BB0",
    PRAISE: dark ? "#EBCB6A" : "#96741A",
    FAVORITES: dark ? "#F4A3AD" : "#B25360",
    ALL: dark ? "#86D3CF" : "#2C7C7A",
  };
  return map[key] ?? "var(--primary)";
}

export interface CollectionDef {
  title: string;
  subtitle: string;
  icon: string;
  match: (dua: DuaView) => boolean;
}

export const COLLECTIONS: Record<CollectionKey, CollectionDef> = {
  RABBANAS: {
    title: "Rabbana's",
    subtitle: "40 Qur’anic Duas",
    icon: "book",
    match: (d) => d.category === "RABBANA",
  },
  PRAYER: {
    title: "Prayer & Masjid",
    subtitle: "Wuḍūʾ, adhān & ṣalāh",
    icon: "book",
    match: (d) => ["Wuḍūʾ & Masjid", "Ṣalāh & Guidance", "After Ṣalāh"].includes(d.subTag),
  },
  FOOD: {
    title: "Food & Fasting",
    subtitle: "Meals & breaking fast",
    icon: "sparkles",
    match: (d) => d.subTag === "Food & Fasting",
  },
  HEALING: {
    title: "Healing & Ease",
    subtitle: "Shifāʾ, comfort & relief",
    icon: "heart",
    match: (d) => ["Healing & Care", "Distress & Ease"].includes(d.subTag),
  },
  TRAVEL: {
    title: "Travel & Market",
    subtitle: "Journeys & etiquette",
    icon: "home",
    match: (d) => d.subTag === "Travel & Etiquette",
  },
  NIGHT_SLEEP: {
    title: "Night & Sleep",
    subtitle: "Rest & night waking",
    icon: "moonstar",
    match: (d) => ["Sleep", "Night"].includes(d.subTag),
  },
  DAILY: {
    title: "Daily",
    subtitle: "Everyday remembrances",
    icon: "twilight",
    match: (d) => d.category === "GENERAL",
  },
  HOME: {
    title: "Home & Family",
    subtitle: "Home, parents & family",
    icon: "home",
    match: (d) => ["Entering Home", "Leaving Home", "Family"].includes(d.subTag),
  },
  PROTECTION: {
    title: "Protection",
    subtitle: "Refuge & safekeeping",
    icon: "shield",
    match: (d) => ["Leaving Home", "Lavatory", "Protection"].includes(d.subTag),
  },
  CLOTHING: {
    title: "Clothing",
    subtitle: "Dressing & gratitude",
    icon: "shirt",
    match: (d) => d.subTag === "Clothing",
  },
  PRAISE: {
    title: "Praise",
    subtitle: "Glorifying Allah",
    icon: "sparkles",
    match: (d) => d.subTag === "Praise",
  },
  FAVORITES: {
    title: "Favorites",
    subtitle: "Your saved duas",
    icon: "heart",
    match: (d) => d.isFavorite,
  },
  ALL: {
    title: "All Duas",
    subtitle: "Full offline library",
    icon: "book-open",
    match: () => true,
  },
};

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

/**
 * Normalise text for forgiving search: case, Latin diacritics (ḥ/ā/ʿ),
 * Arabic harakat, tatweel and alef/ya/ta-marbuta variants are all ignored.
 * The preview compared raw strings, so "hamd" could not find "ḥamdu".
 */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u0640]/g, "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Normalising 66 duas on every keystroke is slow on a phone, so each one is done once. */
const indexCache = new Map<string, string>();

function searchIndex(dua: Dua): string {
  const text = [
    dua.title,
    dua.subTag,
    dua.translation,
    dua.transliteration,
    dua.virtueOrSource,
    dua.arabicText,
    CATEGORY_LABEL[dua.category],
  ].join(" ");
  let index = indexCache.get(text);
  if (index === undefined) {
    index = normalizeText(text);
    indexCache.set(text, index);
  }
  return index;
}

/**
 * Search wins over the open collection (same as the preview); otherwise the
 * collection filter (or everything) applies.
 */
export function filterDuas(
  duas: DuaView[],
  query: string,
  collection: CollectionKey | null
): DuaView[] {
  const needle = normalizeText(query);
  if (needle) return duas.filter((dua) => searchIndex(dua).includes(needle));
  if (collection) return duas.filter(COLLECTIONS[collection].match);
  return duas;
}

/** The prefs used for a freshly opened app, exported for tests/tools. */
export function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}
