// Bridge to the native Android glass home-screen widget.
// The widget receives a compact, on-device snapshot of the morning/evening adhkaar
// and shows the set that matches the current time (Fajr -> Maghrib vs Maghrib -> Fajr).
import { Capacitor, registerPlugin } from "@capacitor/core";
import { effectiveReminderMinutes } from "./notifications";
import { sourceShort } from "./logic";
import type { DuaView, Prefs } from "./types";

interface DuaWidgetNative {
  update(payload: WidgetPayload): Promise<void>;
  consumeLaunch(): Promise<WidgetLaunch>;
}

const DuaWidget = registerPlugin<DuaWidgetNative>("DuaWidget");

export interface WidgetDua {
  id: number;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  done: boolean;
}

export interface WidgetPayload {
  v: number;
  /** Minutes since local midnight when the morning set begins. */
  morningStart: number;
  /** Minutes since local midnight when the evening set begins. */
  eveningStart: number;
  dark: boolean;
  morning: WidgetDua[];
  evening: WidgetDua[];
}

export interface WidgetLaunch {
  tab: "" | "MORNING" | "EVENING";
  duaId: number;
}

function trimAtBoundary(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const boundary = Math.max(
    slice.lastIndexOf("،"),
    slice.lastIndexOf("."),
    slice.lastIndexOf("؛")
  );
  return boundary > max * 0.5 ? slice.slice(0, boundary) : slice.trimEnd();
}

/** Build the snapshot stored by the native widget provider. */
export function buildWidgetPayload(
  duas: DuaView[],
  prefs: Prefs,
  dark: boolean,
  now: Date = new Date()
): WidgetPayload {
  const times = effectiveReminderMinutes(prefs, now);
  const toWidget = (list: DuaView[]): WidgetDua[] =>
    list.map((dua) => ({
      id: dua.id,
      title: dua.title,
      arabic: trimAtBoundary(dua.arabicText, 190),
      transliteration: trimAtBoundary(dua.transliteration, 140),
      translation: trimAtBoundary(dua.translation, 170),
      source: sourceShort(dua),
      done: dua.currentCount >= Math.max(1, dua.targetCount),
    }));
  return {
    v: 1,
    morningStart: times.morning,
    eveningStart: times.evening,
    dark,
    morning: toWidget(duas.filter((d) => d.category === "MORNING")),
    evening: toWidget(duas.filter((d) => d.category === "EVENING")),
  };
}

/** Push the latest snapshot to the home-screen widget (no-op on web). */
export async function syncWidget(
  duas: DuaView[],
  prefs: Prefs,
  dark: boolean,
  now: Date = new Date()
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await DuaWidget.update(buildWidgetPayload(duas, prefs, dark, now));
  } catch {
    // Widget availability varies (e.g. some launchers disable widgets); never break the app.
  }
}

/** Read and clear a pending widget tap intent. */
export async function consumeWidgetLaunch(): Promise<WidgetLaunch> {
  if (!Capacitor.isNativePlatform()) return { tab: "", duaId: 0 };
  try {
    const result = await DuaWidget.consumeLaunch();
    return {
      tab: result?.tab === "MORNING" || result?.tab === "EVENING" ? result.tab : "",
      duaId: typeof result?.duaId === "number" ? result.duaId : 0,
    };
  } catch {
    return { tab: "", duaId: 0 };
  }
}
