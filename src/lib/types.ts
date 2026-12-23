// Shared domain + UI types for Dua & Adhkaar.

export type Category = "MORNING" | "EVENING" | "GENERAL" | "RABBANA";
export type ThemeMode = "LIGHT" | "DARK" | "SYSTEM";
export type Tab = "MORNING" | "EVENING" | "LIBRARY";
export type View = "main" | "reader" | "settings";
export type ReadingMode = "read" | "focus" | "memorize";
/** How the current screen was reached; decides which way it moves in. */
export type Motion = "none" | "left" | "right" | "push" | "pop" | "next" | "prev";

/** Where a screen grows from, so it can be animated into place from the thing that was tapped. */
export interface Origin {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type CollectionKey =
  | "RABBANAS"
  | "PRAYER"
  | "FOOD"
  | "HEALING"
  | "TRAVEL"
  | "NIGHT_SLEEP"
  | "DAILY"
  | "HOME"
  | "PROTECTION"
  | "CLOTHING"
  | "PRAISE"
  | "FAVORITES"
  | "ALL";

/** A remembrance as it is seeded in the Android app. */
export interface Dua {
  id: number;
  title: string;
  category: Category;
  subTag: string;
  arabicText: string;
  transliteration: string;
  translation: string;
  virtueOrSource: string;
  targetCount: number;
  sortOrder: number;
}

/** The editable part of a dua (used by the add / edit sheet). */
export type DuaFields = Pick<
  Dua,
  | "title"
  | "category"
  | "subTag"
  | "arabicText"
  | "transliteration"
  | "translation"
  | "virtueOrSource"
  | "targetCount"
>;

/** A dua with the user's progress layered on top. */
export interface DuaView extends Dua {
  currentCount: number;
  isFavorite: boolean;
  isCustom: boolean;
}

export interface Prefs {
  themeMode: ThemeMode;
  morningEnabled: boolean;
  morningHour: number;
  morningMinute: number;
  morningOffset: number;
  eveningEnabled: boolean;
  eveningHour: number;
  eveningMinute: number;
  eveningOffset: number;
  arabicScale: number;
  showTransliteration: boolean;
  showTranslation: boolean;
  hapticsEnabled: boolean;
  /** Tilt, parallax, page turns and sparks. */
  depthEffects: boolean;
  /** Wide stereo spread and a warm hall echo on Rabbana recitations. */
  spatialAudio: boolean;
}

/** Everything persisted on the device (localStorage in the browser). */
export interface Store {
  counts: Record<string, number>;
  favorites: number[];
  learned: number[];
  custom: Dua[];
  deleted: number[];
  edits: Record<string, DuaFields>;
  history: Record<string, string[]>;
  prefs: Prefs;
  /** Monotonic id source so a removed custom dua's id is never reused. */
  nextId: number;
}

export type ModalState =
  | { kind: "addEdit"; id: number | null }
  | { kind: "delete"; id: number }
  | { kind: "calendar" }
  | { kind: "time"; morning: boolean }
  | null;

export interface UiState {
  tab: Tab;
  view: View;
  collection: CollectionKey | null;
  readerIds: number[];
  readerIndex: number;
  mode: ReadingMode;
  memLevel: number;
  memHints: Record<number, boolean>;
  modal: ModalState;
  motion: Motion;
  origin: Origin | null;
}

export interface StreakDay {
  initial: string;
  date: number;
  done: boolean;
  today: boolean;
}
