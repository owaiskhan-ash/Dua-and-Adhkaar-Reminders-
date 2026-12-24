// The single place screens read state and call actions from.
import { createContext, useContext } from "react";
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
} from "./types";

export interface AppApi {
  store: Store;
  duas: DuaView[];
  prefs: Prefs;
  ui: UiState;
  dark: boolean;
  search: string;
  readerDua: DuaView | undefined;
  readerTotal: number;
  readerIndex: number;
  byId(id: number): DuaView | undefined;

  /* navigation + library */
  setSearch(query: string): void;
  setTab(tab: Tab): void;
  openCollection(key: CollectionKey): void;
  closeCollection(): void;
  openSettings(): void;
  closeSettings(): void;
  openLegal(page: "privacy" | "terms"): void;
  closeLegal(): void;

  /* reader */
  openReader(
    id: number,
    queue?: number[],
    from?: DOMRect | { x: number; y: number; width: number; height: number }
  ): void;
  closeReader(): void;
  readerPrev(): void;
  readerNext(): void;
  setMode(mode: ReadingMode): void;
  backToReading(): void;
  /** Look under one cover, or put it back. */
  memHint(index: number): void;
  /** 0 = nothing covered … 3 = every word. Also forgets which words were looked at. */
  memSetLevel(level: number): void;
  toggleLearned(): void;

  /* progress */
  countDua(id: number, fromReader: boolean): void;
  resetDua(id: number): void;
  toggleFavorite(id: number): void;
  resetCategory(category: Category): void;
  resetAll(): void;
  restoreCollection(): void;

  /* preferences */
  setTheme(mode: ThemeMode): void;
  setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void;
  applyReminderTime(morning: boolean, hour24: number, minute: number): void;

  /* modal + dua CRUD */
  openModal(modal: ModalState): void;
  closeModal(): void;
  saveDua(fields: DuaFields, id: number | null): void;
  deleteDua(id: number): void;

  /* feedback */
  showToast(message: string): void;
}

export const AppContext = createContext<AppApi | null>(null);

export function useApp(): AppApi {
  const api = useContext(AppContext);
  if (!api) throw new Error("useApp must be used inside <DuaApp>");
  return api;
}
