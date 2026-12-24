// Real local notifications for the two daily adhkaar reminders.
// Android: exact (when permitted) repeating cron alarms via @capacitor/local-notifications,
//          with boot restore, a notification channel and a "Snooze 10 min" action.
// Web: best-effort browser notifications while the tab is open (no background service worker).
import { Capacitor, type PermissionState } from "@capacitor/core";
import {
  LocalNotifications,
  type LocalNotificationSchema,
} from "@capacitor/local-notifications";
import { computePrayerMinutes } from "./prayerTimes";
import type { Prefs } from "./types";

const CHANNEL_ID = "dua-adhkaar-reminders";
const SNOOZE_ACTION_TYPE = "dua-adhkaar-snooze";
const SNOOZE_ACTION_ID = "snooze-10";
const SNOOZE_MINUTES = 10;

export const NOTIFICATION_IDS = {
  MORNING: 1001,
  EVENING: 1002,
  MORNING_SNOOZE: 1011,
  EVENING_SNOOZE: 1012,
} as const;

export interface ReminderStatus {
  native: boolean;
  supported: boolean;
  permission: PermissionState;
  exactAlarm: PermissionState | null;
}

export interface EffectiveTimes {
  morning: number;
  evening: number;
  autoUnavailable: boolean;
}

/** Effective reminder minutes (since local midnight), applying offsets in both modes. */
export function effectiveReminderMinutes(prefs: Prefs, now: Date = new Date()): EffectiveTimes {
  let morningBase = prefs.morningHour * 60 + prefs.morningMinute;
  let eveningBase = prefs.eveningHour * 60 + prefs.eveningMinute;
  let autoUnavailable = false;

  if (prefs.prayerTimeMode === "auto") {
    const computed =
      prefs.latitude !== null && prefs.longitude !== null
        ? computePrayerMinutes(
            prefs.latitude,
            prefs.longitude,
            now,
            prefs.calcMethod,
            prefs.highLatitudeRule
          )
        : null;
    if (computed) {
      morningBase = computed.fajr;
      eveningBase = computed.maghrib;
    } else {
      // No coordinates yet (or polar day/night): fall back to the manual times.
      autoUnavailable = true;
    }
  }

  const wrap = (minutes: number) => ((Math.round(minutes) % 1440) + 1440) % 1440;
  return {
    morning: wrap(morningBase + prefs.morningOffset),
    evening: wrap(eveningBase + prefs.eveningOffset),
    autoUnavailable,
  };
}

function nextOccurrence(minutes: number, now: Date): Date {
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, minutes, 0, 0);
  if (at.getTime() <= now.getTime()) at.setDate(at.getDate() + 1);
  return at;
}

const MORNING_NOTIFICATION = {
  title: "Morning Adhkaar",
  body: "Begin your morning with calm remembrance and gratitude.",
};
const EVENING_NOTIFICATION = {
  title: "Evening Adhkaar",
  body: "Pause as evening arrives for quiet remembrance and peace.",
};

async function isSupported(): Promise<boolean> {
  try {
    const status = await LocalNotifications.checkPermissions();
    return Boolean(status);
  } catch {
    return false;
  }
}

export async function getReminderStatus(): Promise<ReminderStatus> {
  const native = Capacitor.isNativePlatform();
  let permission: PermissionState = "denied";
  let supported = false;
  try {
    const result = await LocalNotifications.checkPermissions();
    permission = result.display;
    supported = true;
  } catch {
    supported = false;
  }
  let exactAlarm: PermissionState | null = null;
  if (native) {
    try {
      exactAlarm = (await LocalNotifications.checkExactNotificationSetting()).exact_alarm;
    } catch {
      exactAlarm = null;
    }
  }
  return { native, supported, permission, exactAlarm };
}

/** Must be called from a user gesture (button tap) on Android 13+ / browsers. */
export async function requestNotificationPermission(): Promise<ReminderStatus> {
  if (Capacitor.isNativePlatform()) {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: "Morning & Evening Adhkaar",
      description: "Gentle daily reminders for your morning and evening remembrances.",
      importance: 3,
      visibility: 1,
      lights: false,
    });
    await LocalNotifications.registerActionTypes({
      types: [
        {
          id: SNOOZE_ACTION_TYPE,
          actions: [{ id: SNOOZE_ACTION_ID, title: "Snooze 10 min" }],
        },
      ],
    });
  }
  await LocalNotifications.requestPermissions();
  return getReminderStatus();
}

/** Android 12+: send the user to "Alarms & reminders" if exact alarms are blocked. */
export async function openExactAlarmSettings(): Promise<PermissionState | null> {
  if (!Capacitor.isNativePlatform()) return "granted";
  const result = await LocalNotifications.changeExactNotificationSetting();
  return result.exact_alarm;
}

export interface SyncResult {
  scheduled: boolean;
  reason?: "disabled" | "permission" | "unsupported" | "error";
}

/**
 * Replace all pending reminders with the current effective schedule.
 * Safe to call repeatedly: every call cancels the previous pending alarms first.
 */
export async function syncReminders(
  prefs: Prefs,
  now: Date = new Date()
): Promise<SyncResult> {
  if (!prefs.morningEnabled && !prefs.eveningEnabled) {
    try {
      await LocalNotifications.cancelAll();
    } catch {
      /* best effort */
    }
    return { scheduled: false, reason: "disabled" };
  }

  if (!(await isSupported())) return { scheduled: false, reason: "unsupported" };
  const status = await getReminderStatus();
  if (status.permission !== "granted") return { scheduled: false, reason: "permission" };

  const times = effectiveReminderMinutes(prefs, now);
  const native = Capacitor.isNativePlatform();

  const notifications: LocalNotificationSchema[] = [];
  const add = (id: number, minutes: number, content: typeof MORNING_NOTIFICATION) => {
    const base = native
      ? {
          id,
          title: content.title,
          body: content.body,
          channelId: CHANNEL_ID,
          actionTypeId: SNOOZE_ACTION_TYPE,
          autoCancel: true,
          foreground: true,
          isExactNotification: true,
          isExactMandatory: false,
          schedule: {
            on: { hour: Math.floor(minutes / 60), minute: minutes % 60 },
            allowWhileIdle: true,
          },
        }
      : {
          id,
          title: content.title,
          body: content.body,
          schedule: { at: nextOccurrence(minutes, now) },
        };
    notifications.push(base as LocalNotificationSchema);
  };

  if (prefs.morningEnabled) add(NOTIFICATION_IDS.MORNING, times.morning, MORNING_NOTIFICATION);
  if (prefs.eveningEnabled) add(NOTIFICATION_IDS.EVENING, times.evening, EVENING_NOTIFICATION);

  try {
    await LocalNotifications.cancelAll();
    if (native) {
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: "Morning & Evening Adhkaar",
        description: "Gentle daily reminders for your morning and evening remembrances.",
        importance: 3,
        visibility: 1,
        lights: false,
      });
      await LocalNotifications.registerActionTypes({
        types: [
          {
            id: SNOOZE_ACTION_TYPE,
            actions: [{ id: SNOOZE_ACTION_ID, title: "Snooze 10 min" }],
          },
        ],
      });
    }
    await LocalNotifications.schedule({ notifications });
    return { scheduled: true };
  } catch {
    return { scheduled: false, reason: "error" };
  }
}

/** Listen for the "Snooze 10 min" notification button and fire a one-off reminder. */
export function registerSnoozeHandler(onSnoozed?: (label: string) => void): () => void {
  let removed = false;
  let removeHandle: (() => void) | null = null;

  void LocalNotifications.addListener("localNotificationActionPerformed", async (event) => {
    if (event.actionId !== SNOOZE_ACTION_ID) return;
    const id = event.notification.id;
    const isMorning = id === NOTIFICATION_IDS.MORNING;
    const isEvening = id === NOTIFICATION_IDS.EVENING;
    if (!isMorning && !isEvening) return;

    const content = isMorning ? MORNING_NOTIFICATION : EVENING_NOTIFICATION;
    const snoozeId = isMorning ? NOTIFICATION_IDS.MORNING_SNOOZE : NOTIFICATION_IDS.EVENING_SNOOZE;
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: snoozeId,
            title: `${content.title} (snoozed)`,
            body: content.body,
            ...(Capacitor.isNativePlatform() ? { channelId: CHANNEL_ID } : {}),
            schedule: { at: new Date(Date.now() + SNOOZE_MINUTES * 60_000) },
          },
        ],
      });
      onSnoozed?.(`Reminder snoozed for ${SNOOZE_MINUTES} minutes`);
    } catch {
      onSnoozed?.("Could not snooze this reminder");
    }
  })
    .then((handle) => {
      if (removed) void handle.remove();
      else removeHandle = () => void handle.remove();
    })
    .catch(() => undefined);

  return () => {
    removed = true;
    removeHandle?.();
  };
}
