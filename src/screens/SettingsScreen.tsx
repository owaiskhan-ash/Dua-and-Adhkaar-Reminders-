import { useEffect, useState, type CSSProperties } from "react";
import logo from "@/assets/logo.png";
import { Emblem } from "@/components/Emblem";
import { Icon } from "@/components/Icon";
import { Scroll, SimpleTopBar } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { formatTime, reminderMinutes, REMINDER_OFFSETS } from "@/lib/logic";
import {
  effectiveReminderMinutes,
  getReminderStatus,
  openExactAlarmSettings,
  requestNotificationPermission,
  type ReminderStatus,
} from "@/lib/notifications";
import {
  CALC_METHODS,
  HIGH_LATITUDE_RULES,
  computeDayPrayerTimes,
  hijriDateLabel,
  methodLabel,
  requestCurrentLocation,
} from "@/lib/prayerTimes";
import type { HighLatitudeRuleKey, Prefs, ThemeMode } from "@/lib/types";

const THEME_OPTIONS: Array<[ThemeMode, string, string]> = [
  ["LIGHT", "sun", "Light"],
  ["DARK", "moon", "Dark"],
  ["SYSTEM", "brightness", "System"],
];

const OFFSET_STEPS: readonly number[] = REMINDER_OFFSETS;
const APP_VERSION = "4.3.0";
const WEBSITE = "https://daa.justsimpleapps.online/";

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    />
  );
}

function ToggleRow({
  title,
  sub,
  checked,
  onChange,
}: {
  title: string;
  sub: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="toggle-row">
      <span>
        <span className="tt2" style={{ display: "block" }}>
          {title}
        </span>
        <span className="ts2" style={{ display: "block" }}>
          {sub}
        </span>
      </span>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function ReminderRow({
  morning,
  status,
  preview,
}: {
  morning: boolean;
  status: ReminderStatus;
  preview: (morning: boolean) => void;
}) {
  const api = useApp();
  const { prefs } = api;
  const enabled = morning ? prefs.morningEnabled : prefs.eveningEnabled;
  const auto = prefs.prayerTimeMode === "auto" && prefs.latitude !== null && prefs.longitude !== null;
  const effective = effectiveReminderMinutes(prefs);
  const minutes = auto
    ? morning
      ? effective.morning
      : effective.evening
    : reminderMinutes(prefs, morning);
  const offsetKey = morning ? "morningOffset" : "eveningOffset";
  const off = morning ? prefs.morningOffset : prefs.eveningOffset;
  const stepIndex = Math.max(0, OFFSET_STEPS.indexOf(off));
  const label = morning ? "Morning" : "Evening";

  return (
    <>
      <div className={`rem-row${morning ? "" : " evening"}`}>
        <Emblem morning={morning} />
        <button
          type="button"
          className="grow"
          onClick={() => api.openModal({ kind: "time", morning })}
          style={{ textAlign: "left" }}
          aria-label={`${morning ? "Fajr / morning" : "Maghrib / evening"} reminder time`}
        >
          <span className="rt2" style={{ display: "block" }}>
            {morning ? "Fajr / morning" : "Maghrib / evening"}
          </span>
          <span className="rs2" style={{ display: "block" }}>
            {enabled
              ? `Daily at ${formatTime(minutes)}${auto ? " · calculated" : ""} · Tap to change`
              : "Paused · Tap to set time"}
          </span>
        </button>
        <Switch
          checked={enabled}
          onChange={() =>
            api.setPref(morning ? "morningEnabled" : "eveningEnabled", !enabled)
          }
          label={`${label} reminder`}
        />
      </div>
      <div className="rem-tools">
        <div className="offset-row" role="group" aria-label={`${label} reminder offset`}>
          <button
            type="button"
            className="text-btn"
            onClick={() => api.setPref(offsetKey, OFFSET_STEPS[Math.max(0, stepIndex - 1)])}
            disabled={stepIndex === 0}
            aria-label={`${label} reminder earlier`}
          >
            −
          </button>
          <span>
            {off > 0 ? "+" : ""}
            {off} min · {formatTime(minutes)}
          </span>
          <button
            type="button"
            className="text-btn"
            onClick={() =>
              api.setPref(offsetKey, OFFSET_STEPS[Math.min(OFFSET_STEPS.length - 1, stepIndex + 1)])
            }
            disabled={stepIndex === OFFSET_STEPS.length - 1}
            aria-label={`${label} reminder later`}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="preview-btn"
          aria-label={`Preview ${label.toLowerCase()} notification`}
          onClick={() => preview(morning)}
          disabled={!enabled || status.permission !== "granted"}
        >
          <Icon name="bell" size={16} />
          Preview
        </button>
      </div>
    </>
  );
}

function PrayerTimesCard({ prefs, hijri }: { prefs: Prefs; hijri: string | null }) {
  const day =
    prefs.latitude !== null && prefs.longitude !== null
      ? computeDayPrayerTimes(
          prefs.latitude,
          prefs.longitude,
          new Date(),
          prefs.calcMethod,
          prefs.highLatitudeRule
        )
      : null;
  if (!day) {
    return (
      <p className="set-desc" style={{ marginTop: 10 }}>
        Prayer times are unavailable for this location or date; manual times are used instead.
      </p>
    );
  }
  const rows: Array<[string, string]> = [
    ["Fajr", formatTime(day.fajr)],
    ["Sunrise", formatTime(day.sunrise)],
    ["Dhuhr", formatTime(day.dhuhr)],
    ["Asr", formatTime(day.asr)],
    ["Maghrib", formatTime(day.maghrib)],
    ["Isha", formatTime(day.isha) + (day.ishaNextDay ? " +1" : "")],
  ];
  return (
    <div className="prayer-card">
      <div className="prayer-card-head">
        <b>Today's prayer times</b>
        <span>{hijri ?? "Calculated offline"}</span>
      </div>
      <div className="prayer-grid">
        {rows.map(([name, time]) => (
          <div key={name} className="prayer-cell">
            <span>{name}</span>
            <b>{time}</b>
          </div>
        ))}
      </div>
      <div className="prayer-card-foot">
        Qibla {day.qibla}° from true north · {methodLabel(prefs.calcMethod)}
      </div>
    </div>
  );
}

/** Settings: theme, real reminders, automatic/manual prayer times, reading, storage, about & legal. */
export default function SettingsScreen() {
  const api = useApp();
  const { prefs, dark, duas } = api;
  const completed = duas.filter((d) => d.currentCount >= Math.max(1, d.targetCount)).length;
  const [status, setStatus] = useState<ReminderStatus>({
    native: false,
    supported: false,
    permission: "denied",
    exactAlarm: null,
  });
  const [locationMessage, setLocationMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void getReminderStatus().then((next) => {
        if (active) setStatus(next);
      });
    };
    refresh();
    // Returning from Android's notification / exact-alarm settings must refresh status.
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const times = effectiveReminderMinutes(prefs);
  const hijri = hijriDateLabel(new Date());
  const located = prefs.latitude !== null && prefs.longitude !== null;

  async function enableNotifications() {
    setBusy(true);
    try {
      const next = await requestNotificationPermission();
      setStatus(next);
      if (next.permission === "granted") {
        api.showToast(
          next.native ? "Notifications enabled" : "Browser notifications enabled while this tab is open"
        );
      } else {
        api.showToast("Notification permission was not granted");
      }
    } catch {
      api.showToast("Could not request notification permission");
    } finally {
      setBusy(false);
    }
  }

  async function enableExact() {
    try {
      const next = await openExactAlarmSettings();
      setStatus((prev) => ({ ...prev, exactAlarm: next }));
    } catch {
      api.showToast("Could not open alarm settings");
    }
  }

  async function locate() {
    setBusy(true);
    setLocationMessage("Finding your location…");
    try {
      const pos = await requestCurrentLocation();
      api.setPref("latitude", pos.latitude);
      api.setPref("longitude", pos.longitude);
      api.setPref("locationLabel", pos.label);
      api.setPref("prayerTimeMode", "auto");
      setLocationMessage(`Using location ${pos.label}`);
      api.showToast("Prayer times updated for your location");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Location unavailable — use manual times instead.";
      setLocationMessage(message);
      api.showToast(message);
    } finally {
      setBusy(false);
    }
  }

  async function preview(morning: boolean) {
    const title = morning ? "Morning Adhkaar" : "Evening Adhkaar";
    const body = morning
      ? "Begin your morning with calm remembrance and gratitude."
      : "Pause as evening arrives for quiet remembrance and peace.";
    if (status.permission !== "granted") {
      api.showToast(`${title} · ${body}`);
      return;
    }
    try {
      const { LocalNotifications } = await import("@capacitor/local-notifications");
      const { Capacitor } = await import("@capacitor/core");
      await LocalNotifications.schedule({
        notifications: [
          {
            id: morning ? 1091 : 1092,
            title,
            body,
            ...(Capacitor.isNativePlatform() ? { channelId: "dua-adhkaar-reminders" } : {}),
            schedule: { at: new Date(Date.now() + 800) },
          },
        ],
      });
    } catch {
      api.showToast(`${title} · ${body}`);
    }
  }

  return (
    <div className="screen">
      <SimpleTopBar title="Settings" onBack={api.closeSettings} />
      <Scroll resetKey="settings">
        <div className="content-pad" style={{ paddingTop: 12 }}>
          <div className="set-brand">
            <img className="brand-mark" src={logo} alt="" />
            <span className="brand-meta">
              <b>Dua &amp; Adhkaar</b>
              <span>Morning &amp; evening adhkaar · offline</span>
            </span>
          </div>

          <section className="set-section">
            <h2>Appearance</h2>
            <p className="set-desc">Dark is true black for OLED. System follows your phone.</p>
            <div className="segmented" role="radiogroup" aria-label="Theme">
              {THEME_OPTIONS.map(([value, icon, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={prefs.themeMode === value}
                  onClick={() => api.setTheme(value)}
                >
                  <Icon name={icon} size={16} />
                  {label}
                </button>
              ))}
            </div>
            <div className="set-divider" />
            <ToggleRow
              title="3D Effects"
              sub="Tilt, parallax and light."
              checked={prefs.depthEffects}
              onChange={() => api.setPref("depthEffects", !prefs.depthEffects)}
            />
          </section>

          <section className="set-section">
            <h2>Audio</h2>
            <p className="set-desc">For the 40 Rabbana recitations.</p>
            <ToggleRow
              title="Stereo & Soft Hall"
              sub="Wide stereo with a warm hall echo (best with headphones)"
              checked={prefs.spatialAudio}
              onChange={() => api.setPref("spatialAudio", !prefs.spatialAudio)}
            />
          </section>

          <section className="set-section">
            <h2>Daily Reminders</h2>
            <p className="set-desc">
              {status.native
                ? "Notifications arrive on your phone even when the app is closed. Snooze for 10 minutes from the notification."
                : "Browser notifications arrive while this tab stays open. For reminders when the app is closed, use the Android app."}
            </p>

            {!status.supported ? (
              <p className="set-desc">Notifications are not supported in this browser.</p>
            ) : status.permission !== "granted" ? (
              <button
                type="button"
                className="btn-outline"
                onClick={() => void enableNotifications()}
                disabled={busy}
              >
                Enable notifications
              </button>
            ) : (
              <p className="set-desc" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Notifications enabled
                {status.native && status.exactAlarm === "granted" ? " · exact timing on" : ""}
              </p>
            )}

            {status.native && status.permission === "granted" && status.exactAlarm !== "granted" ? (
              <>
                <p className="set-desc">
                  Allow exact alarms in Android settings so reminders arrive at the exact minute.
                </p>
                <button type="button" className="btn-ghost" onClick={() => void enableExact()}>
                  Allow exact alarm timing
                </button>
              </>
            ) : null}

            <div className="set-divider" />
            <div className="tt2" style={{ marginBottom: 4 }}>
              Prayer Time Source
            </div>
            <div className="segmented" role="radiogroup" aria-label="Prayer time source">
              <button
                type="button"
                role="radio"
                aria-checked={prefs.prayerTimeMode === "manual"}
                onClick={() => api.setPref("prayerTimeMode", "manual")}
              >
                Manual
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={prefs.prayerTimeMode === "auto"}
                onClick={() => {
                  if (located) {
                    api.setPref("prayerTimeMode", "auto");
                  } else {
                    void locate();
                  }
                }}
              >
                Automatic (location)
              </button>
            </div>

            {prefs.prayerTimeMode === "auto" ? (
              <div style={{ marginTop: 12 }}>
                <p className="set-desc">
                  Fajr &amp; Maghrib are calculated on this device from approximate location — never uploaded.
                  {hijri ? ` Today: ${hijri}.` : ""}
                </p>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => void locate()}
                  disabled={busy}
                >
                  {located ? "Update my location" : "Use my location"}
                </button>
                {located ? (
                  <>
                    <p className="set-desc">{prefs.locationLabel || "Current location"}</p>
                    <label
                      htmlFor="calc-method"
                      className="tt2"
                      style={{ display: "block", marginBottom: 4, marginTop: 10 }}
                    >
                      Calculation method
                    </label>
                    <select
                      id="calc-method"
                      value={prefs.calcMethod}
                      onChange={(event) =>
                        api.setPref("calcMethod", event.target.value as typeof prefs.calcMethod)
                      }
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 12,
                        border: "1px solid var(--outline-variant)",
                        background: "var(--surface)",
                        color: "var(--ink)",
                        fontSize: 14,
                      }}
                    >
                      {CALC_METHODS.map((method) => (
                        <option key={method.key} value={method.key}>
                          {method.label}
                        </option>
                      ))}
                    </select>
                    <label
                      htmlFor="high-latitude-rule"
                      className="tt2"
                      style={{ display: "block", marginBottom: 4, marginTop: 10 }}
                    >
                      High-latitude rule
                    </label>
                    <select
                      id="high-latitude-rule"
                      value={prefs.highLatitudeRule}
                      onChange={(event) =>
                        api.setPref("highLatitudeRule", event.target.value as HighLatitudeRuleKey)
                      }
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 12,
                        border: "1px solid var(--outline-variant)",
                        background: "var(--surface)",
                        color: "var(--ink)",
                        fontSize: 14,
                      }}
                    >
                      {HIGH_LATITUDE_RULES.map((rule) => (
                        <option key={rule.key} value={rule.key}>
                          {rule.label}
                        </option>
                      ))}
                    </select>
                    <p className="set-desc" style={{ marginTop: 8 }}>
                      For latitudes above ~48°, this bounds Fajr and Isha when the sun barely sets.
                    </p>
                    <PrayerTimesCard prefs={prefs} hijri={hijri} />
                    {times.autoUnavailable ? (
                      <p className="set-desc" style={{ marginTop: 8 }}>
                        Calculation unavailable for today — using manual reminder times instead.
                      </p>
                    ) : null}
                  </>
                ) : null}
                {locationMessage ? <p className="set-desc">{locationMessage}</p> : null}
              </div>
            ) : (
              <p className="set-desc" style={{ marginTop: 10 }}>
                Set Fajr and Maghrib times yourself. Times change through the year, so adjust them as
                needed — or switch to Automatic.
              </p>
            )}

            <div className="set-divider" />
            <ReminderRow morning status={status} preview={(m) => void preview(m)} />
            <div className="set-divider" />
            <ReminderRow morning={false} status={status} preview={(m) => void preview(m)} />
          </section>

          <section className="set-section">
            <h2>Reading Experience</h2>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
              Arabic Text Size ({Math.round(prefs.arabicScale * 100)}%)
            </div>
            <input
              type="range"
              style={{ "--fraction": (prefs.arabicScale - 0.85) / 0.6 } as CSSProperties}
              min={0.85}
              max={1.45}
              step={0.05}
              value={prefs.arabicScale}
              onChange={(event) => api.setPref("arabicScale", Number(event.target.value))}
              aria-label="Arabic text size"
            />
            <div
              className="arabic-preview"
              lang="ar"
              dir="rtl"
              style={{
                fontSize: Math.round(25 * prefs.arabicScale),
                lineHeight: `${Math.round(46 * prefs.arabicScale)}px`,
              }}
            >
              سُبْحَانَ اللهِ الْعَظِيمِ وَبِحَمْدِهِ.
            </div>
            <ToggleRow
              title="Show Transliteration"
              sub="Display pronunciation guide beneath Arabic text"
              checked={prefs.showTransliteration}
              onChange={() => api.setPref("showTransliteration", !prefs.showTransliteration)}
            />
            <div className="set-divider" />
            <ToggleRow
              title="Show Translation"
              sub="Display meaning beneath each remembrance"
              checked={prefs.showTranslation}
              onChange={() => api.setPref("showTranslation", !prefs.showTranslation)}
            />
            <div className="set-divider" />
            <ToggleRow
              title="Gentle Haptics"
              sub="Soft pulse on each tasbih counter tap"
              checked={prefs.hapticsEnabled}
              onChange={() => api.setPref("hapticsEnabled", !prefs.hapticsEnabled)}
            />
          </section>

          <section className="set-section">
            <h2>Mobile Cache &amp; Storage</h2>
            <p className="set-desc">Nothing leaves this device.</p>
            <div className="cache-pills">
              <div className="cache-pill">
                <div className="v">{duas.length}</div>
                <div className="l">Cached Duas</div>
              </div>
              <div className="cache-pill">
                <div className="v">{completed}</div>
                <div className="l">Completed Today</div>
              </div>
            </div>
            <button type="button" className="btn-outline" onClick={api.resetAll}>
              Reset Today's Counters
            </button>
            <button type="button" className="btn-ghost" onClick={api.restoreCollection}>
              Re-add Authentic Duas Collection
            </button>
          </section>

          <section className="set-section">
            <h2>About &amp; Legal</h2>
            <p className="set-desc">
              Dua &amp; Adhkaar · Version {APP_VERSION}. Morning and evening adhkaar, 40 Rabbana
              recitations, a glass home-screen widget and a searchable library of {duas.length} duas —
              all stored on this device. Add the widget from your launcher's widget picker; it shows
              the morning or evening adhkaar for the current time and updates automatically.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "stretch" }}>
              <button type="button" className="btn-outline" onClick={() => api.openLegal("privacy")}>
                Privacy policy
              </button>
              <button type="button" className="btn-outline" onClick={() => api.openLegal("terms")}>
                Terms and conditions
              </button>
              <a
                className="btn-ghost"
                href={WEBSITE}
                target="_blank"
                rel="noreferrer"
                style={{ textAlign: "center", textDecoration: "none" }}
              >
                Visit website
              </a>
            </div>
          </section>

          <p
            style={{
              textAlign: "center",
              fontSize: 11,
              color: "var(--on-variant)",
              paddingBottom: 8,
            }}
          >
            Theme: {dark ? "Dark" : "Light"} · Stays on this device
          </p>
        </div>
      </Scroll>
    </div>
  );
}
