/* Smoothness check. Records Chromium traces while using the app on a slowed-down CPU and reports,
   per action: frames shown vs dropped, the longest main-thread block, and layout / paint work.
     node scripts/perf.cjs                 (build served on APP_URL, default :4173)
     CPU=6 ONLY=scroll DETAIL=1 node scripts/perf.cjs
     CSS=".dock-glass{backdrop-filter:none!important}" ...   (what does one effect cost?) */
const { chromium } = require("playwright");

const APP = process.env.APP_URL || "http://127.0.0.1:4173/";
const CPU = Number(process.env.CPU || 4);
const ONLY = process.env.ONLY || "";
const CATEGORIES = [
  "devtools.timeline",
  "disabled-by-default-devtools.timeline",
  "toplevel",
  "cc",
  "benchmark",
  "viz",
  "__metadata",
];

function analyse(buffer) {
  const { traceEvents } = JSON.parse(buffer.toString());
  const mains = traceEvents.filter((e) => e.name === "thread_name" && e.args.name === "CrRendererMain");
  let best = null;
  for (const m of mains) {
    const events = traceEvents.filter((e) => e.pid === m.pid && e.tid === m.tid && e.ph === "X");
    if (!best || events.length > best.events.length) best = { pid: m.pid, events };
  }
  const sum = (name) => best.events.filter((e) => e.name === name).reduce((t, e) => t + e.dur / 1000, 0);
  const count = (name) => best.events.filter((e) => e.name === name).length;
  let tasks = best.events.filter((e) => e.name === "RunTask");
  if (!tasks.length) tasks = best.events.filter((e) => /RunTask$/.test(e.name));
  const longest = tasks.reduce((m, e) => Math.max(m, e.dur / 1000), 0);

  // One PipelineReporter per frame the compositor intended to produce.
  const states = { shown: 0, dropped: 0 };
  const seen = new Set();
  const stamps = [];
  for (const e of traceEvents) {
    if (e.name !== "PipelineReporter" || e.ph !== "b" || e.pid !== best.pid) continue;
    const r = e.args && e.args.chrome_frame_reporter;
    if (!r) continue;
    const key = `${r.frame_source}:${r.frame_sequence}`;
    if (/PRESENTED/.test(r.state)) {
      if (!seen.has(key)) {
        seen.add(key);
        states.shown += 1;
        stamps.push(e.ts / 1000);
      }
    } else if (/DROPPED/.test(r.state)) states.dropped += 1;
  }
  // Time to put one finished frame on screen, in whichever process does the drawing.
  const draws = traceEvents.filter((e) => e.name === "DirectRenderer::DrawFrame" && e.dur);
  stamps.sort((a, b) => a - b);
  // Pauses of 100 ms+ between frames are gaps between actions unless the main thread was busy then.
  const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).filter((g) => g < 100);
  return {
    draw: draws.length ? draws.reduce((t, e) => t + e.dur / 1000, 0) / draws.length : 0,
    shown: states.shown,
    dropped: states.dropped,
    longest,
    busy: tasks.reduce((t, e) => t + e.dur / 1000, 0),
    layouts: count("Layout"),
    layout: sum("Layout"),
    paints: count("Paint"),
    paint: sum("Paint"),
    detail: ["FunctionCall", "FireAnimationFrame", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit"]
      .map((name) => `${name} ${count(name)}x ${sum(name).toFixed(0)}ms`)
      .join("  "),
    onTime: gaps.length ? Math.round((100 * gaps.filter((g) => g < 25).length) / gaps.length) : 100,
  };
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN || undefined,
    // CHROME_ARGS adds switches, e.g. to draw through the GPU code path (see README).
    args: ["--no-sandbox", "--disable-dev-shm-usage", ...(process.env.CHROME_ARGS || "").split(" ").filter(Boolean)],
  });
  console.log(`CPU slowed ${CPU}x · 412x915 @2x · ${APP}`);
  console.log("action            frames shown  dropped  on time  draw/frame   longest block   main thread busy   layouts      paints");

  async function run(name, theme, prepare, act, settle = 500) {
    if (ONLY && !name.includes(ONLY)) return;
    const context = await browser.newContext({
      viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript((mode) => {
      if (!sessionStorage.x) {
        localStorage.setItem("dua-app-preview-v1", JSON.stringify({ prefs: { themeMode: mode } }));
        sessionStorage.x = 1;
      }
    }, theme);
    await page.goto(APP, { waitUntil: "load" });
    await page.waitForSelector(".dua-card");
    if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
    await page.evaluate(() => document.fonts.ready);
    const cdp = await context.newCDPSession(page);
    await prepare(page, cdp);
    await page.waitForTimeout(900);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    await browser.startTracing(page, { categories: CATEGORIES });
    await act(page, cdp);
    await page.waitForTimeout(settle);
    const r = analyse(await browser.stopTracing());
    const share = r.shown + r.dropped ? Math.round((100 * r.dropped) / (r.shown + r.dropped)) : 0;
    console.log(
      `${name.padEnd(17)} ${String(r.shown).padStart(12)} ${`${r.dropped} (${share}%)`.padStart(8)} ${`${r.onTime}%`.padStart(8)} ${`${r.draw.toFixed(1)} ms`.padStart(11)} ${`${r.longest.toFixed(0)} ms`.padStart(15)} ${`${r.busy.toFixed(0)} ms`.padStart(18)} ${`${r.layouts} / ${r.layout.toFixed(0)}ms`.padStart(9)} ${`${r.paints} / ${r.paint.toFixed(0)}ms`.padStart(12)}`
    );
    if (process.env.DETAIL) console.log(`    ${r.detail}`);
    await context.close();
  }

  const none = async () => {};
  const library = async (p) => { await p.locator(".bottomnav button").nth(2).click(); await p.waitForSelector(".rabbana-hero"); };
  const openAll = async (p) => { await library(p); await p.locator(".tile", { hasText: "All Duas" }).click(); await p.waitForSelector(".detail-head"); };
  const reader = async (p) => { await p.locator(".dua-title").first().click(); await p.waitForSelector(".ring-btn"); };
  /** A real finger drag: one touch move per frame, released with speed so the list keeps gliding. */
  const swipe = async (cdp, from, to, steps = 20) => {
    const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 206, y }] });
    await touch("touchStart", from);
    for (let i = 1; i <= steps; i += 1) {
      touch("touchMove", from + ((to - from) * i) / steps);
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
    await touch("touchEnd");
  };
  const tap = async (page, selector) => page.evaluate((s) => document.querySelector(s).click(), selector);

  for (const theme of (process.env.THEME || "LIGHT,DARK").split(",")) {
    console.log(`--- ${theme.toLowerCase()} mode`);
    await run("scroll morning", theme, none, async (p, cdp) => { for (const [a, b] of [[760, 260], [760, 260], [260, 760], [260, 760]]) { await swipe(cdp, a, b); await p.waitForTimeout(260); } }, 100);
    await run("scroll all 66", theme, openAll, async (p, cdp) => { for (let i = 0; i < 5; i += 1) { await swipe(cdp, 780, 180, 14); await p.waitForTimeout(260); } }, 100);
    await run("open all 66", theme, library, async (p) => { await p.evaluate(() => [...document.querySelectorAll(".tile")].pop().click()); });
    await run("open a dua", theme, none, async (p) => tap(p, ".dua-title"));
    await run("next dua x4", theme, reader, async (p) => { for (let i = 0; i < 4; i += 1) { await tap(p, ".rb-nav .text-btn:last-child"); await p.waitForTimeout(450); } });
    await run("count x10", theme, async (p) => { await p.locator(".bottomnav button").nth(1).click(); await p.locator(".dua-card", { hasText: "Waking Up in the Night" }).first().locator(".dua-title").click(); await p.waitForSelector(".ring-btn"); }, async (p) => { for (let i = 0; i < 9; i += 1) { await tap(p, ".ring-btn"); await p.waitForTimeout(160); } });
    await run("switch tabs x3", theme, none, async (p) => { for (const n of [2, 3, 1]) { await tap(p, `.bottomnav button:nth-of-type(${n})`); await p.waitForTimeout(450); } });
    await run("open calendar", theme, none, async (p) => tap(p, ".streak"));
    await run("idle 3s", theme, async (p) => p.waitForTimeout(Number(process.env.REST || 0)), async (p) => p.waitForTimeout(3000), 0);
  }
  await browser.close();
})().catch((error) => {
  console.error("PERF CRASHED:", String(error).slice(0, 900));
  process.exitCode = 1;
});
