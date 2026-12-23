/* Measures left/right alignment columns, fonts actually used, wrapping, and takes screenshots.
   LABEL=before node scripts/ui-audit.cjs      (server on APP_URL, default :4173) */
const { chromium } = require("playwright");
const fs = require("fs");

const APP = process.env.APP_URL || "http://127.0.0.1:4173/";
const OUT = `/tmp/ui/${process.env.LABEL || "now"}`;
fs.mkdirSync(OUT, { recursive: true });

// Two columns used by every screen (distance from the phone edge, both sides).
const E = 16; // cards, top bar, section headings
const C = 33; // content inside cards and bars
// [label, selector, target column, "box" | "text"]
const SPEC = {
  morning: {
    L: [["logo", ".topbar .logo", E], ["heroText", ".reminder-chip svg", C], ["streakIcon", ".streak-ico", C], ["dayDot1", ".rhythm .day:first-child .day-dot", C], ["groupLabel", ".glabel", E, "text"], ["duaNumber", ".dua-num", C, "text"], ["sourceIcon", ".dua-bottom .src-ico svg", C]],
    R: [["headerPill", ".topbar .bar-group", E], ["calendarIcon", ".streak .cal svg", C], ["dayDot7", ".rhythm .day:last-child .day-dot", C], ["reset", ".reset-all", E, "text"], ["heart", ".fav-btn svg", C], ["arabic", ".dua-arabic", C, "text"], ["counter", ".counter-pill", C, "text"]],
  },
  library: {
    L: [["logo", ".topbar .logo", E], ["searchIcon", ".searchbar > svg", C], ["rabbanaText", ".rh-eyebrow", C, "text"], ["heading", ".lib-head h2", E, "text"], ["featureTitle", ".tiles .tile:nth-child(1) .tt", C, "text"], ["iconPrayer", ".tiles .tile:nth-child(3) .tart", C], ["iconHealing", ".tiles .tile:nth-child(5) .tart", C], ["iconNight", ".tiles .tile:nth-child(7) .tart", C], ["iconHome", ".tiles .tile:nth-child(9) .tart", C], ["iconClothing", ".tiles .tile:nth-child(11) .tart", C], ["iconFavorites", ".tiles .tile:nth-child(13) .tart", C], ["iconAll", ".tiles .tile:nth-child(14) .tart", C]],
    R: [["headerPill", ".topbar .bar-group", E], ["duasOffline", ".lib-head span", E, "text"], ["artMorning", ".tiles .tile:nth-child(1) .tart", C], ["artEvening", ".tiles .tile:nth-child(2) .tart", C], ["chevFavorites", ".tiles .tile:nth-child(13) .chev svg", C], ["chevAll", ".tiles .tile:nth-child(14) .chev svg", C]],
  },
  reader: {
    L: [["backButton", ".topbar > .icon-btn", E], ["modeControl", ".mode-row", E, "visible"], ["arabicBox", ".arabic-box", E], ["sourceCard", ".source-card", E], ["previous", ".rb-nav .text-btn:first-child", C, "text"], ["tapToCount", ".rb-main-row .rt", C, "text"]],
    R: [["headerPill", ".topbar .bar-group", E], ["arabicBox", ".arabic-box", E], ["next", ".rb-nav .text-btn:last-child", C, "text"], ["ring", ".ring-btn", C]],
  },
  settings: {
    L: [["backButton", ".topbar > .icon-btn", E], ["card", ".set-section", E], ["heading", ".set-section h2", C, "text"], ["reminderImg", ".rem-row .emblem", C], ["stepper", ".offset-row", C, "visible"], ["toggleTitle", ".toggle-row .tt2", C, "text"]],
    R: [["card", ".set-section", E], ["reminderSwitch", ".rem-row .switch", C], ["previewBtn", ".preview-btn", C, "text"], ["toggleSwitch", ".toggle-row .switch", C]],
  },
};
const totals = { checked: 0, off: 0, worst: 0 };

async function measure(page, screen) {
  return page.evaluate((spec) => {
    const phone = document.querySelector(".phone");
    const frame = phone.getBoundingClientRect();
    const border = parseFloat(getComputedStyle(phone).borderLeftWidth) || 0;
    const glyphs = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
    const result = {};
    for (const side of ["L", "R"]) {
      result[side] = spec[side].map(([label, selector, target, mode]) => {
        const el = document.querySelector(selector);
        if (!el) return [label, null, target];
        let rect = el.getBoundingClientRect();
        // "visible": a bordered box is judged by its border, a borderless row by its first glyph.
        if (mode === "text") rect = glyphs(el);
        if (mode === "visible" && !parseFloat(getComputedStyle(el).borderLeftWidth)) rect = glyphs(el.firstElementChild);
        const distance = side === "L" ? rect.left - frame.left - border : frame.right - rect.right - border;
        return [label, Math.round(distance), target];
      });
    }
    return result;
  }, SPEC[screen]);
}

function report(screen, data) {
  for (const side of ["L", "R"]) {
    const present = data[side].filter(([, v]) => v !== null);
    const off = present.filter(([, v, t]) => Math.abs(v - t) > 1);
    const worst = Math.max(0, ...present.map(([, v, t]) => Math.abs(v - t)));
    totals.checked += present.length;
    totals.off += off.length;
    totals.worst = Math.max(totals.worst, worst);
    console.log(`  ${screen} ${side === "L" ? "left " : "right"} ${String(off.length).padStart(2)}/${present.length} off column, worst ${String(worst).padStart(2)}px${off.length ? "  -> " + off.map(([k, v, t]) => `${k} ${v}≠${t}`).join(", ") : ""}`);
  }
}

async function platformFonts(page, cdp, selector) {
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  if (!nodeId) return "not found";
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  return fonts.map((f) => `${f.familyName}${f.isCustomFont ? "" : " [SYSTEM FALLBACK]"} ×${f.glyphCount}`).join(", ");
}

const NO_MOTION = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}";

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN || undefined,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({ viewport: { width: 1100, height: 1000 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  const settle = async () => {
    await page.addStyleTag({ content: NO_MOTION });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
  };
  const shot = (name) => page.locator(".phone").screenshot({ path: `${OUT}/${name}.png` });
  const tab = (index) => page.locator(".bottomnav button").nth(index).click();

  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector(".dua-card");
  await page.locator(".dua-card .counter-pill").first().click();
  await settle();
  const cdp = await context.newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");

  console.log("ALIGNMENT (distance from the phone frame edge)");
  report("morning ", await measure(page, "morning"));
  await shot("morning");
  console.log(`  font  card Arabic      : ${await platformFonts(page, cdp, ".dua-arabic")}`);
  console.log(`  font  title with ḥ     : ${await platformFonts(page, cdp, 'article[data-dua-id="3"] .dua-title')}`);

  await tab(2);
  await page.waitForSelector(".rabbana-hero");
  await settle();
  report("library ", await measure(page, "library"));
  await shot("library");
  // Tiles that share a row must agree: icon tops, ring tops and the last line of text.
  const rows = await page.evaluate(() => {
    const top = (el, sel) => Math.round(el.querySelector(sel).getBoundingClientRect().top);
    const tiles = [...document.querySelectorAll(".tiles .tile:not(.wide):not(.feature)")];
    let worst = 0;
    for (let i = 0; i + 1 < tiles.length; i += 2) {
      const [a, b] = [tiles[i], tiles[i + 1]];
      worst = Math.max(
        worst,
        Math.abs(top(a, ".tart") - top(b, ".tart")),
        Math.abs(top(a, ".tring") - top(b, ".tring")),
        Math.abs(top(a, ".tt") - top(b, ".tt"))
      );
    }
    return { pairs: tiles.length / 2, worst };
  });
  console.log(`  tiles: ${rows.pairs} rows of two, icons / rings / titles level to within ${rows.worst}px`);

  await tab(0);
  await page.locator(".dua-card .dua-title").first().click();
  await page.waitForSelector(".reader-bottom");
  await settle();
  report("reader  ", await measure(page, "reader"));
  await shot("reader");
  console.log(`  font  transliteration  : ${await platformFonts(page, cdp, ".translit")}`);
  console.log(`  font  reader title     : ${await platformFonts(page, cdp, ".reader-title")}`);
  await page.locator(".rb-nav .text-btn").last().click();
  await page.locator(".rb-nav .text-btn").last().click();
  await settle();
  console.log(`  font  title "Tawḥīd"   : ${await platformFonts(page, cdp, ".reader-title")}`);
  await page.locator(".rb-nav .text-btn").first().click();
  await page.locator(".rb-nav .text-btn").first().click();
  await page.locator(".mode-row button").nth(1).click();
  await page.locator(".mem-levels button").nth(2).click();
  await settle();
  await shot("memorize");
  await page.keyboard.press("Escape");

  await page.locator('button[aria-label="Open settings"]').click();
  await page.waitForSelector(".set-section");
  await settle();
  report("settings", await measure(page, "settings"));
  await shot("settings");
  await page.locator(".segmented button").nth(1).click();
  await settle();
  await shot("settings-dark");
  await page.locator(".segmented button").nth(0).click();
  await page.locator('button[aria-label="Back"]').click();

  await page.locator(".streak").click();
  await page.waitForSelector(".cal-grid");
  await settle();
  const cell = await page.locator(".cal-day.selected").boundingBox();
  console.log(`  calendar selected day is ${Math.round(cell.width)}×${Math.round(cell.height)} ${Math.abs(cell.width - cell.height) <= 1 ? "(circle)" : "(OVAL)"}`);
  await shot("calendar");
  await page.locator(".modal-actions button").last().click();
  await page.locator('button[aria-label="Add a Dua"]').click();
  await page.waitForSelector("#f-title");
  await settle();
  await shot("add");

  /* narrow Android phone: wrapping + overflow */
  console.log("NARROW PHONE 360×740");
  const narrow = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const m = await narrow.newPage();
  m.on("pageerror", (e) => errors.push(e.message));
  await m.goto(APP, { waitUntil: "load" });
  await m.waitForSelector(".dua-card");
  const lines = (selector) =>
    m.$$eval(selector, (els) =>
      els.map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 6)));
        return { text: el.textContent.trim().slice(0, 28), lines: tops.size };
      })
    );
  const overflow = () =>
    m.evaluate(() => [...document.querySelectorAll("#app *")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && !el.closest("svg") && (r.right > innerWidth + 1 || r.left < -1);
    }).length);
  const show = async (name) => {
    await m.addStyleTag({ content: NO_MOTION });
    await m.evaluate(() => document.fonts.ready);
    await m.waitForTimeout(200);
    await m.screenshot({ path: `${OUT}/${name}.png` });
    console.log(`  ${name}: elements overflowing horizontally = ${await overflow()}, status bar visible = ${await m.locator(".statusbar").isVisible()}`);
  };
  await show("n-morning");
  await m.locator(".bottomnav button").nth(2).click();
  await show("n-library");
  console.log(`  tile titles that wrap: ${(await lines(".tile .tt")).filter((t) => t.lines > 1).map((t) => t.text).join(", ") || "none"}`);
  await m.locator(".rabbana-hero").click();
  await m.locator(".dua-card .dua-title").first().click();
  await show("n-reader");
  console.log(`  reader category pill: ${(await lines(".topbar .pill"))[0].lines} line(s)`);

  console.log(`TOTAL: ${totals.off} of ${totals.checked} edges off their column, worst ${totals.worst}px`);
  console.log(`page errors: ${errors.length ? errors.join(" | ") : "none"}`);
  await browser.close();
})().catch((e) => {
  console.error("AUDIT CRASHED:", String(e).slice(0, 700));
  process.exitCode = 1;
});
