// Automatic Fajr / Maghrib reminder times from device coordinates.
// Pure calculation using the well-established `adhan` library — no network, no tracking.
import { CalculationMethod, Coordinates, PrayerTimes } from "adhan";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import type { CalcMethodKey } from "./types";

export const CALC_METHODS: ReadonlyArray<{ key: CalcMethodKey; label: string }> = [
  { key: "MuslimWorldLeague", label: "Muslim World League (18° / 17°)" },
  { key: "Karachi", label: "Karachi (18° / 18°)" },
  { key: "Egyptian", label: "Egyptian General Authority (19.5° / 17.5°)" },
  { key: "UmmAlQura", label: "Umm al-Qurā (18.5° / 90 min)" },
  { key: "MoonsightingCommittee", label: "Moonsighting Committee (18° / 18°)" },
  { key: "NorthAmerica", label: "ISNA / North America (15° / 15°)" },
  { key: "Dubai", label: "Dubai (18.2° / 18.2°)" },
  { key: "Kuwait", label: "Kuwait (18° / 17.5°)" },
  { key: "Qatar", label: "Qatar (18° / 90 min)" },
  { key: "Singapore", label: "Singapore (18° / 18°)" },
  { key: "Tehran", label: "Tehran (14° / 14°)" },
  { key: "Turkey", label: "Diyanet / Turkey (18° / 17°)" },
];

export const CALC_METHOD_KEYS: readonly string[] = CALC_METHODS.map((m) => m.key);

export function methodLabel(key: CalcMethodKey): string {
  return CALC_METHODS.find((m) => m.key === key)?.label ?? key;
}

export interface PrayerMinutes {
  /** Minutes since local midnight. */
  fajr: number;
  maghrib: number;
}

function minutesOfLocalDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Compute local Fajr and Maghrib minutes for a date at the given coordinates. */
export function computePrayerMinutes(
  latitude: number,
  longitude: number,
  date: Date,
  method: CalcMethodKey
): PrayerMinutes | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const factory =
    CalculationMethod[method as keyof typeof CalculationMethod] ??
    CalculationMethod.MuslimWorldLeague;
  try {
    const times = new PrayerTimes(
      new Coordinates(latitude, longitude),
      date,
      factory()
    );
    const fajr = minutesOfLocalDay(times.fajr);
    const maghrib = minutesOfLocalDay(times.maghrib);
    if (!Number.isFinite(fajr) || !Number.isFinite(maghrib)) return null;
    return { fajr, maghrib };
  } catch {
    return null;
  }
}

/** Hijri date for display; gracefully degrades on WebViews without islamic-umalqura. */
export function hijriDateLabel(date: Date): string | null {
  try {
    return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

export interface ResolvedLocation {
  latitude: number;
  longitude: number;
  label: string;
}

/** Coarse location is sufficient: prayer times change by under a minute per ~20 km. */
export async function requestCurrentLocation(): Promise<ResolvedLocation> {
  let latitude: number;
  let longitude: number;

  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.requestPermissions({ permissions: ["coarseLocation"] });
    if (perm.coarseLocation !== "granted" && perm.location !== "granted") {
      throw new Error("Location permission was not granted.");
    }
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 600_000,
    });
    latitude = pos.coords.latitude;
    longitude = pos.coords.longitude;
  } else {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      throw new Error("This browser does not support location.");
    }
    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 600_000,
      });
    });
    latitude = pos.coords.latitude;
    longitude = pos.coords.longitude;
  }

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error("Could not read a valid location.");
  }

  return {
    latitude: Math.round(latitude * 10000) / 10000,
    longitude: Math.round(longitude * 10000) / 10000,
    label: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
  };
}
