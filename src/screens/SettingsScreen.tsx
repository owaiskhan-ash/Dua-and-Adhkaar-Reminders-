import type { CSSProperties } from "react";
import logo from "@/assets/logo.png";
import { Emblem } from "@/components/Emblem";
import { Icon } from "@/components/Icon";
import { Scroll, SimpleTopBar } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { formatTime, reminderMinutes, REMINDER_OFFSETS } from "@/lib/logic";
import type { ThemeMode } from "@/lib/types";

const THEME_OPTIONS: Array<[ThemeMode, string, string]> = [
  ["LIGHT", "sun", "Light"],
  ["DARK", "moon", "Dark"],
  ["SYSTEM", "brightness", "System"],
];

const OFFSET_STEPS: readonly number[] = REMINDER_OFFSETS;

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

function ReminderRow({ morning }: { morning: boolean }) {
  const api = useApp();
  const { prefs } = api;
  const enabled = morning ? prefs.morningEnabled : prefs.eveningEnabled;
  const baseMinutes = morning
    ? prefs.morningHour * 60 + prefs.morningMinute
    : prefs.eveningHour * 60 + prefs.eveningMinute;
  const effective = reminderMinutes(prefs, morning);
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
            {enabled ? `Daily at ${formatTime(baseMinutes)} · Tap to change` : "Paused · Tap to set time"}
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
            {off} min · {formatTime(effective)}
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
          onClick={() =>
            api.showToast(
              morning
                ? "Morning Adhkaar · Begin your morning with calm remembrance and gratitude."
                : "Evening Adhkaar · Pause as evening arrives for quiet remembrance and peace."
            )
          }
        >
          <Icon name="bell" size={16} />
          Preview
        </button>
      </div>
    </>
  );
}

/** Settings: theme, reminders, reading experience, and on-device storage. */
export default function SettingsScreen() {
  const api = useApp();
  const { prefs, dark, duas } = api;
  const completed = duas.filter((d) => d.currentCount >= Math.max(1, d.targetCount)).length;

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
              sub="Wide stereo with a very gentle hall echo while listening"
              checked={prefs.spatialAudio}
              onChange={() => api.setPref("spatialAudio", !prefs.spatialAudio)}
            />
          </section>

          <section className="set-section">
            <h2>Daily Reminders</h2>
            <p className="set-desc">
              Enter local prayer times manually. Adjust them as times change. Snooze from the
              notification for 10 minutes.
            </p>
            <ReminderRow morning />
            <div className="set-divider" />
            <ReminderRow morning={false} />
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
            <p className="set-desc">
              Nothing leaves this device.
            </p>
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
