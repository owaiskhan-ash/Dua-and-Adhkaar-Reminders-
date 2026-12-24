// Automatic Fajr / Maghrib reminder times from device coordinates.
// Pure calculation using the well-established `adhan` library — no network, no tracking.
import { CalculationMethod, Coordinates, HighLatitudeRule, PrayerTimes, Qibla } from "adhan";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import type { CalcMethodKey, HighLatitudeRuleKey } from "./types";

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

export const HIGH_LATITUDE_RULES: ReadonlyArray<{ key: HighLatitudeRuleKey; label: string }> = [
  { key: "Recommended", label: "Recommended (automatic)" },
  { key: "MiddleOfTheNight", label: "Middle of the night" },
  { key: "SeventhOfTheNight", label: "Seventh of the night" },
  { key: "TwilightAngle", label: "Twilight angle" },
];

export const HIGH_LATITUDE_RULE_KEYS: readonly string[] = HIGH_LATITUDE_RULES.map((r) => r.key);

const RULE_TO_ADHAN: Record<Exclude<HighLatitudeRuleKey, "Recommended">, string> = {
  MiddleOfTheNight: HighLatitudeRule.MiddleOfTheNight,
  SeventhOfTheNight: HighLatitudeRule.SeventhOfTheNight,
  TwilightAngle: HighLatitudeRule.TwilightAngle,
};

export function methodLabel(key: CalcMethodKey): string {
  return CALC_METHODS.find((m) => m.key === key)?.label ?? key;
}

export interface PrayerMinutes {
  /** Minutes since local midnight (0..1439, safe for daily cron scheduling). */
  fajr: number;
  maghrib: number;
}

export interface DayPrayerTimes extends PrayerMinutes {
  sunrise: number;
  dhuhr: number;
  asr: number;
  isha: number;
  /** True when Isha falls on the following calendar day (high latitudes). */
  ishaNextDay: boolean;
  /** Bearing to the Ka'bah in degrees clockwise from true north. */
  qibla: number;
}

function minutesOfLocalDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function scheduledMinutes(date: Date): number {
  const m = minutesOfLocalDay(date);
  return Number.isFinite(m) ? ((Math.round(m) % 1440) + 1440) % 1440 : NaN;
}

/** Compute all of today's prayer times plus the Qibla bearing, entirely offline. */
export function computeDayPrayerTimes(
  latitude: number,
  longitude: number,
  date: Date,
  method: CalcMethodKey,
  highLatitudeRule: HighLatitudeRuleKey = "Recommended"
): DayPrayerTimes | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const factory =
    CalculationMethod[method as keyof typeof CalculationMethod] ??
    CalculationMethod.MuslimWorldLeague;
  try {
    const coordinates = new Coordinates(latitude, longitude);
    const params = factory();
    params.highLatitudeRule =
      highLatitudeRule === "Recommended"
        ? HighLatitudeRule.recommended(coordinates)
        : (RULE_TO_ADHAN[highLatitudeRule] as typeof params.highLatitudeRule);
    const times = new PrayerTimes(coordinates, date, params);
    const values = {
      fajr: scheduledMinutes(times.fajr),
      sunrise: scheduledMinutes(times.sunrise),
      dhuhr: scheduledMinutes(times.dhuhr),
      asr: scheduledMinutes(times.asr),
      maghrib: scheduledMinutes(times.maghrib),
      isha: scheduledMinutes(times.isha),
    };
    if (Object.values(values).some((m) => !Number.isFinite(m))) return null;
    const qibla = Qibla(coordinates);
    if (!Number.isFinite(qibla)) return null;
    return {
      ...values,
      ishaNextDay: times.isha.getDate() !== date.getDate(),
      qibla: Math.round(qibla),
    };
  } catch {
    return null;
  }
}

/** Compute local Fajr and Maghrib minutes for a date at the given coordinates. */
export function computePrayerMinutes(
  latitude: number,
  longitude: number,
  date: Date,
  method: CalcMethodKey,
  highLatitudeRule: HighLatitudeRuleKey = "Recommended"
): PrayerMinutes | null {
  const day = computeDayPrayerTimes(latitude, longitude, date, method, highLatitudeRule);
  return day ? { fajr: day.fajr, maghrib: day.maghrib } : null;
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
