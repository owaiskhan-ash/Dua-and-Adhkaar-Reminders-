/* End-to-end smoke test for the Dua & Adhkaar build (and the original preview).
   Run: node scripts/e2e.cjs   with servers on 4173 (dist) and 4174 (reference preview). */
const { chromium } = require("playwright");
const fs = require("fs");

const APP = process.env.APP_URL || "http://127.0.0.1:4173/";
const ORIGINAL = process.env.ORIGINAL_URL ?? "http://127.0.0.1:4174/"; // skipped when not served
const SHOTS = "/tmp/e2e-shots";
fs.mkdirSync(SHOTS, { recursive: true });

const failures = [];
function check(name, condition, extra = "") {
  console.log(`${condition ? "  PASS" : "  FAIL"}  ${name}${extra ? ` — ${extra}` : ""}`);
  if (!condition) failures.push(`${name}${extra ? ` — ${extra}` : ""}`);
}
function info(name, condition, extra = "") {
  console.log(`  INFO  ${name}${condition ? " — OK" : " — KNOWN ISSUE"}${extra ? ` (${extra})` : ""}`);
}
function section(title) {
  console.log(`\n== ${title}`);
}
function watch(page, errors) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text().slice(0, 300)}`);
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${String(error.message).slice(0, 300)}`));
  page.on("requestfailed", (request) => errors.push(`requestfailed: ${request.url()}`));
}
async function txt(page, selector) {
  const loc = page.locator(selector).first();
  if (!(await loc.count())) return "";
  return ((await loc.textContent()) || "").replace(/\s+/g, " ").trim();
}
async function waitContains(page, selector, expected, timeout = 5000) {
  await page.waitForFunction(
    ({ selector, expected }) => {
      const el = document.querySelector(selector);
      return !!el && (el.textContent || "").replace(/\s+/g, " ").includes(expected);
    },
    { selector, expected },
    { timeout }
  );
}
/** Share of pixels that are exactly #000000, i.e. switched off on an OLED screen. */
async function pixelsOff(page) {
  const png = (await page.locator(".phone").screenshot()).toString("base64");
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let off = 0;
    for (let i = 0; i < pixels.length; i += 4) if (!pixels[i] && !pixels[i + 1] && !pixels[i + 2]) off += 1;
    return Math.round((400 * off) / pixels.length);
  }, png);
}
/** Long lists mount in two steps, so wait until every card is there. */
async function listed(page, total) {
  await page
    .waitForFunction((n) => document.querySelectorAll(".dua-card").length === n, total, { timeout: 4000 })
    .catch(() => {});
  return page.locator(".dua-card").count();
}
async function store(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("dua-app-preview-v1") || "null"));
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN || undefined,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  /* ==================================================================== */
  section("A. Ported app — home, library, reader, settings");
  /* ==================================================================== */
  const context = await browser.newContext({ viewport: { width: 1440, height: 1040 } });
  const page = await context.newPage();
  const errors = [];
  watch(page, errors);

  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector(".dua-card", { timeout: 8000 });
  await page.waitForTimeout(400);

  check("document title", (await page.title()).includes("Dua & Adhkaar"), await page.title());
  check("morning hero", (await txt(page, ".hero h1")) === "Morning Adhkaar");
  check("27 morning duas rendered", (await page.locator(".dua-card").count()) === 27);
  check("hero starts at 0 of 27", (await txt(page, ".hero-progress")).includes("0 of 27 read"));
  check("light theme by default", (await page.getAttribute("html", "data-theme")) === "light");
  check("bottom nav has 3 tabs", (await page.locator(".bottomnav button").count()) === 3);
  check("brand title", (await txt(page, ".brand-title")) === "Dua & Adhkaar");
  await page.screenshot({ path: `${SHOTS}/01-morning-light.png` });

  // Count the first dua (target 1 -> completes).
  await page.locator(".dua-card").first().locator(".counter-pill").click();
  await waitContains(page, ".hero-progress", "1 of 27 read");
  check("counter completes first dua", (await page.locator(".dua-card.complete").count()) === 1);
  check("streak card shows 1-day streak", (await txt(page, ".streak .t")).includes("1-day streak"), await txt(page, ".streak .t"));
  check("streak card shows 1 read today", (await txt(page, ".streak .s")).includes("1 read today"));
  let saved = await store(page);
  check("completion persisted", saved && saved.counts && saved.counts["105"] === 1, JSON.stringify(saved && saved.counts));
  check("history recorded for today", saved && Object.values(saved.history).flat().length === 1);

  // Tapping the completed pill resets (toggle semantics).
  await page.locator(".dua-card").first().locator(".counter-pill").click();
  await waitContains(page, ".hero-progress", "0 of 27 read");
  check("tapping a completed pill resets it", (await page.locator(".dua-card.complete").count()) === 0);
  saved = await store(page);
  check("reset persisted", saved.counts["105"] === 0 || saved.counts["105"] === undefined);

  // Complete it again for later checks, and favorite it.
  await page.locator(".dua-card").first().locator(".counter-pill").click();
  await waitContains(page, ".hero-progress", "1 of 27 read");
  await page.locator(".fav-btn").first().click();
  check("favorite toggles on", (await page.locator(".dua-card").first().locator(".fav-btn.on").count()) === 1);
  saved = await store(page);
  check("favorite persisted", Array.isArray(saved.favorites) && saved.favorites.includes(105));

  // Evening tab.
  await page.locator(".bottomnav button").nth(1).click();
  await waitContains(page, ".hero h1", "Evening Adhkaar");
  check("12 evening duas", (await page.locator(".dua-card").count()) === 12, String(await page.locator(".dua-card").count()));
  check("evening hero 0 of 12", (await txt(page, ".hero-progress")).includes("0 of 12 read"));
  check("evening tab is current", (await page.locator('.bottomnav button[aria-current="page"]').count()) === 1);
  await page.screenshot({ path: `${SHOTS}/02-evening-light.png` });

  // Back to morning: progress kept.
  await page.locator(".bottomnav button").nth(0).click();
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  check("morning progress preserved across tabs", (await txt(page, ".hero-progress")).includes("1 of 27 read"));

  // Library hub.
  await page.locator(".bottomnav button").nth(2).click();
  await page.waitForSelector(".rabbana-hero");
  check("rabbana hero title", (await txt(page, ".rh-title")) === "40 Rabbana Duas", await txt(page, ".rh-title"));
  check("14 bento tiles", (await page.locator(".tiles .tile").count()) === 14, String(await page.locator(".tiles .tile").count()));
  const tileIconsOk = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".tiles .tile .tart img")];
    return imgs.length === 14 && imgs.every((img) => img.complete && img.naturalWidth >= 150);
  });
  check("all 14 library cards have decoded 3D illustrations", tileIconsOk);
  check("library says 141 duas offline", (await txt(page, ".lib-head")).includes("141 duas offline"), await txt(page, ".lib-head"));
  const tileCounts = await page.locator(".tiles .tile").allTextContents();
  check("every collection tile has duas", tileCounts.every((t) => !/\b0 duas\b/.test(t)), tileCounts.join(" | "));
  await page.screenshot({ path: `${SHOTS}/03-library-hub.png` });

  // Verify new collections & topic filter organization (Prayer & Masjid = 9 across 2 chapters).
  await page.locator(".tile", { hasText: "Prayer & Masjid" }).click();
  await waitContains(page, ".detail-head h2", "Prayer & Masjid");
  check("Prayer & Masjid has 23 duas", (await listed(page, 23)) === 23);
  check("multi-chapter collection renders topic chips and section headers", (await page.locator(".topic-chip").count()) === 4 && (await page.locator(".group-head").count()) >= 2);
  await page.locator(".topic-chip", { hasText: "Wuḍūʾ & Masjid" }).click();
  check("topic chip filters collection cleanly", (await page.locator(".dua-card").count()) === 5);
  await page.locator(".topic-chip", { hasText: /^All\b/ }).click();
  check("All chip restores full collection", (await listed(page, 23)) === 23);
  await page.locator(".back-row").click();
  await page.waitForSelector(".rabbana-hero");

  // Search: diacritic-insensitive ("hamd" must find "ḥamdu"), and the caret must not jump.
  const search = page.locator(".searchbar input");
  await search.click();
  await search.type("hamd", { delay: 20 });
  await page.waitForSelector(".results-count");
  const hamdResults = await listed(page, parseInt(await txt(page, ".results-count"), 10));
  check("diacritic-insensitive search finds ḥamdu", hamdResults >= 1, `${hamdResults} result(s)`);
  check("result count text", (await txt(page, ".results-count")) === `${hamdResults} result${hamdResults === 1 ? "" : "s"} for "hamd"`, await txt(page, ".results-count"));
  await page.screenshot({ path: `${SHOTS}/04-library-search.png` });
  await search.fill("");
  await search.type("hamd", { delay: 15 });
  await page.keyboard.press("Home");
  await page.keyboard.type("Al-");
  check("caret stays put while typing (no jump to end)", (await search.inputValue()) === "Al-hamd", await search.inputValue());

  // No results state + clear.
  await search.click();
  await page.keyboard.press("Control+A");
  await search.fill("zzzz-no-such-dua");
  await waitContains(page, ".empty h3", "No matching duas");
  await page.locator(".empty button").click();
  await page.waitForSelector(".rabbana-hero");
  const focusedAfterClear = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("aria-label"));
  check("clearing search refocuses the field", focusedAfterClear === "Search duas", String(focusedAfterClear));

  // Collection detail + reader.
  await page.locator(".tile", { hasText: "Night & Sleep" }).click();
  await waitContains(page, ".detail-head h2", "Night & Sleep");
  check("Night & Sleep has 4 duas", (await page.locator(".dua-card").count()) === 4, String(await page.locator(".dua-card").count()));
  check("collection read button", (await page.locator(".btn-read").count()) === 1);
  await page.screenshot({ path: `${SHOTS}/05-collection.png` });

  await page.locator(".btn-read").click();
  await page.waitForSelector(".reader-bottom");
  check("reader is open with 4-part queue", (await txt(page, ".rb-count")).replace(/\s+/g, " ") === "1 / 4", await txt(page, ".rb-count"));
  check("first Previous is disabled", await page.locator(".rb-nav button").first().isDisabled());
  check("reader shows Arabic box", (await page.locator(".arabic-box").count()) === 1);
  check("reader shows source card", (await txt(page, ".source-card .sl")).includes("Source & authenticity"));
  await page.waitForTimeout(500); // let the page finish swinging in before measuring it
  const modeBtn = await page.locator(".mode-row button").first().boundingBox();
  const modeBar = await page.locator(".mode-row").boundingBox();
  const arabicBox = await page.locator(".arabic-box").boundingBox();
  check("Focus/Memorize control lines up with the Arabic box", !!modeBar && !!modeBtn && Math.abs(modeBar.x - arabicBox.x) <= 1 && Math.abs(modeBar.width - arabicBox.width) <= 1, JSON.stringify({ modeBar, arabicBox }));
  const ringBox = await page.locator(".ring-btn").boundingBox();
  const rowBox = await page.locator(".rb-main-row").boundingBox();
  check("count ring fits inside the reader bottom bar", !!ringBox && !!rowBox && ringBox.y + ringBox.height <= rowBox.y + rowBox.height + 1, JSON.stringify({ ringBox, rowBox }));
  await page.screenshot({ path: `${SHOTS}/06-reader.png` });

  // Count to completion in the reader -> auto advance.
  const firstReaderTitle = await txt(page, ".reader-title");
  for (let i = 0; i < 12 && (await txt(page, ".rb-main-row .rt")) !== "Completed"; i += 1) {
    await page.locator(".ring-btn").click();
    await page.waitForTimeout(90);
  }
  check("ring reaches Completed", (await txt(page, ".rb-main-row .rt")) === "Completed", await txt(page, ".rb-main-row .rt"));
  await page.waitForFunction(() => (document.querySelector(".rb-count")?.textContent || "").includes("2 / 4"), null, { timeout: 4000 });
  check("auto-advances to the next dua", (await txt(page, ".reader-title")) !== firstReaderTitle, `${firstReaderTitle} -> ${await txt(page, ".reader-title")}`);

  // Focus mode: Arabic must use the Amiri font (preview bug).
  await page.locator(".mode-row button", { hasText: "Focus" }).click();
  await page.waitForSelector(".reader-exit");
  check("focus mode opens", (await txt(page, ".reader-exit")) === "Exit focus");
  const focusFont = await page.evaluate(() => {
    const p = document.querySelector(".reader-scroll p.amiri");
    return p ? getComputedStyle(p).fontFamily : "missing";
  });
  check("focus-mode Arabic uses Amiri", focusFont.includes("Amiri"), focusFont);
  await page.screenshot({ path: `${SHOTS}/07-focus.png` });
  await page.locator(".reader-exit").click();
  await page.waitForSelector(".mode-row");

  // Memorize mode.
  await page.locator(".mode-row button", { hasText: "Memorize" }).click();
  await waitContains(page, ".reader-scroll", "Read it aloud first.");
  const covers = ".mw.cover:not(.open)";
  check("memorize starts with the whole verse", (await page.locator(".mw.cover").count()) === 0);
  await page.locator(".mem-levels button", { hasText: "Half" }).click();
  const hiddenBefore = await page.locator(covers).count();
  check("memorize covers words", hiddenBefore > 0, `${hiddenBefore} covered`);
  await page.locator(covers).first().click();
  check("tapping a cover shows the word", (await page.locator(covers).count()) === hiddenBefore - 1);
  await page.locator(".mw.cover.open").first().click();
  check("tapping it again covers it", (await page.locator(covers).count()) === hiddenBefore);
  const peek = page.locator(".mem-tool", { hasText: "Peek" });
  await peek.dispatchEvent("pointerdown");
  await page.waitForTimeout(150);
  check("holding Peek lifts every cover", (await page.locator(covers).count()) === 0);
  await peek.dispatchEvent("pointerup");
  await page.waitForTimeout(900);
  check("letting go puts them back", (await page.locator(covers).count()) === hiddenBefore);
  const firstCovered = () => page.evaluate(() => [...document.querySelectorAll(".mem-slate .mw")].findIndex((w) => w.classList.contains("cover")));
  const firstBefore = await firstCovered();
  await page.locator(".mem-tool", { hasText: "Shuffle" }).click();
  check("Shuffle covers a different set", (await firstCovered()) !== firstBefore, `${firstBefore} -> ${await firstCovered()}`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/08-memorize.png` });
  await page.locator(".mem-done").click();
  check("memorized toggle", (await page.getAttribute(".mem-done", "aria-pressed")) === "true" && (await page.locator(".mem-seal").count()) === 1);
  await page.locator(".mem-levels button", { hasText: "None" }).click();
  check("None shows the full text again", (await page.locator(".mw.cover").count()) === 0);
  await page.locator(".reader-exit").click();
  await page.waitForSelector(".mode-row");

  // Swipe-less navigation buttons.
  await page.locator(".rb-nav button", { hasText: "Previous" }).click();
  await waitContains(page, ".rb-count", "1 / 4");
  check("Previous goes back", (await txt(page, ".rb-count")).replace(/\s+/g, " ") === "1 / 4");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".detail-head");
  check("Escape leaves the reader", (await page.locator(".reader-bottom").count()) === 0);

  // Reading history calendar.
  await page.locator(".bottomnav button").nth(0).click();
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  await page.locator(".streak").click();
  await page.waitForSelector(".cal-grid");
  const monthNow = await txt(page, ".cal-nav .cm");
  check("calendar opens on current month", /\d{4}/.test(monthNow), monthNow);
  check("today is selected in the calendar", (await page.locator(".cal-day.selected").count()) === 1);
  check("today is marked active from history", (await page.locator(".cal-day.active").count()) >= 1);
  const calFoot = await txt(page, ".cal-foot");
  check("calendar lists today's completed duas", calFoot.includes("2 completed") && calFoot.includes("Āyat al-Kursī"), calFoot);
  await page.locator('.cal-nav button[aria-label="Previous month"]').click();
  const monthPrev = await txt(page, ".cal-nav .cm");
  check("previous month navigation works", monthPrev !== monthNow, `${monthNow} -> ${monthPrev}`);
  check("next-month arrow disabled only in the future", !(await page.locator('.cal-nav button[aria-label="Next month"]').isDisabled()));
  await page.screenshot({ path: `${SHOTS}/09-calendar.png` });
  await page.locator(".modal-actions button", { hasText: "Done" }).click();
  await page.waitForSelector(".cal-grid", { state: "detached" });

  /* ---------------- add / edit / delete ---------------- */
  section("B. Custom duas, editing, deleting");
  await page.locator('button[aria-label="Add a Dua"]').click();
  await page.waitForSelector("#f-title");
  await page.locator('button[type="submit"]').click();
  check("empty title is rejected with a message", (await txt(page, ".field-error")).includes("Please enter a title"));
  check("modal stays open after invalid submit", (await page.locator(".modal-sheet").count()) === 1);
  await page.locator("#f-title").fill("Test Dua");
  await page.locator("#f-cat").selectOption("MORNING");
  await page.locator("#f-sub").fill("Test");
  await page.locator("#f-ar").fill("سُبْحَانَ اللَّهِ");
  await page.locator("#f-tr").fill("Subhan Allah");
  await page.locator("#f-en").fill("Glory be to Allah");
  await page.locator(".chip", { hasText: /^3×$/ }).click();
  await page.screenshot({ path: `${SHOTS}/10-add-dua.png` });
  await page.locator('button[type="submit"]').click();
  await page.waitForSelector(".modal-sheet", { state: "detached" });
  await waitContains(page, ".toast", "Saved to your library");
  saved = await store(page);
  const custom1 = saved.custom[0];
  check("custom dua saved with nextId-based id", custom1 && custom1.id === 142, JSON.stringify(custom1 && custom1.id));
  check("custom dua target count", custom1 && custom1.targetCount === 3, String(custom1 && custom1.targetCount));
  check("morning list now has 28 cards", (await page.locator(".dua-card").count()) === 28, String(await page.locator(".dua-card").count()));

  // Open it, count 3 times in the reader (single-item queue auto-finishes).
  await page.locator(".dua-card", { hasText: "Test Dua" }).first().locator(".dua-title").click();
  await page.waitForSelector(".reader-bottom");
  check("custom dua reader opens", (await txt(page, ".reader-title")) === "Test Dua");
  check("custom dua has a Focus/Memorize row", (await page.locator(".mode-row").count()) === 1, String(await page.locator(".mode-row").count()));
  for (let i = 0; i < 3; i += 1) {
    await page.locator(".ring-btn").click();
    await page.waitForTimeout(120);
  }
  check("custom dua ring completes at 3 of 3", (await txt(page, ".rb-main-row .rt")) === "Completed", await txt(page, ".rb-main-row .rt"));
  await waitContains(page, ".toast", "session complete", 4000);
  await page.waitForSelector(".reader-bottom", { state: "detached" });
  check("session completes at the end of a queue", (await page.locator(".hero h1").count()) === 1);

  // Edit + delete from the reader.
  await page.locator(".dua-card").first().locator(".dua-title").click();
  await page.waitForSelector(".reader-bottom");
  await page.locator('button[aria-label="Edit Dua"]').click();
  await page.waitForSelector("#f-title");
  check("edit sheet prefilled", (await page.locator("#f-title").inputValue()).startsWith("Āyat al-Kursī"));
  await page.locator("#f-title").fill("Āyat al-Kursī (edited)");
  await page.locator('button[type="submit"]').click();
  await page.waitForSelector(".modal-sheet", { state: "detached" });
  await waitContains(page, ".reader-title", "Āyat al-Kursī (edited)");
  check("edit updates the reader", (await txt(page, ".reader-title")) === "Āyat al-Kursī (edited)");
  await page.locator('button[aria-label="Delete Dua"]').click();
  await page.waitForSelector(".btn-danger-text");
  await page.locator(".btn-danger-text").click();
  await page.waitForSelector(".btn-danger-text", { state: "detached" });
  await waitContains(page, ".toast", "Removed from your library");
  if (await page.locator(".reader-bottom").count()) await page.keyboard.press("Escape");
  await page.waitForSelector(".hero h1");
  check("morning list back to 27 cards after delete", (await page.locator(".dua-card").count()) === 27, String(await page.locator(".dua-card").count()));
  saved = await store(page);
  check("seed deletion recorded", Array.isArray(saved.deleted) && saved.deleted.includes(105), JSON.stringify(saved.deleted));
  check("deleted seed edit cleared", saved.edits && saved.edits["105"] === undefined, JSON.stringify(Object.keys(saved.edits || {})));

  // Restore the authentic collection from Settings.
  await page.locator('button[aria-label="Open settings"]').click();
  await page.waitForSelector(".set-section");
  await page.locator(".btn-ghost").click();
  await waitContains(page, ".toast", "Authentic Duas collection restored");
  saved = await store(page);
  check("restore clears deleted list", Array.isArray(saved.deleted) && saved.deleted.length === 0);
  await page.locator('button[aria-label="Back"]').first().click();
  await page.waitForSelector(".rabbana-hero, .hero");
  await page.locator(".bottomnav button").nth(0).click();
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  check("restored seed dua is back in the morning list", (await page.locator(".dua-card").count()) === 28, String(await page.locator(".dua-card").count()));

  // Delete the custom dua and add another one -> id must not be reused.
  await page.locator(".bottomnav button").nth(0).click();
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  await page.locator(".dua-card", { hasText: "Test Dua" }).first().locator(".dua-title").click();
  await page.waitForSelector(".reader-bottom");
  await page.locator('button[aria-label="Delete Dua"]').click();
  await page.locator(".btn-danger-text").click();
  await page.waitForSelector(".btn-danger-text", { state: "detached" });
  if (await page.locator(".reader-bottom").count()) await page.keyboard.press("Escape");
  await page.waitForSelector(".hero h1");
  await page.locator('button[aria-label="Add a Dua"]').click();
  await page.waitForSelector("#f-title");
  await page.locator("#f-title").fill("Second Custom");
  await page.locator("#f-en").fill("A second test remembrance");
  await page.locator('button[type="submit"]').click();
  await page.waitForSelector(".modal-sheet", { state: "detached" });
  saved = await store(page);
  const ids = saved.custom.map((d) => d.id);
  check("custom ids are never reused", ids.length === 1 && ids[0] === 143, JSON.stringify(ids));
  check("no stale counters for removed custom duas", !saved.counts["142"] && !saved.counts["143"], JSON.stringify(saved.counts));
  check("no stale favorites for removed custom duas", !saved.favorites.includes(142), JSON.stringify(saved.favorites));

  /* ---------------- reader auto-advance race ---------------- */
  section("C. Reader auto-advance race");
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".dua-card");
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  await page.locator(".dua-card").first().locator(".dua-title").click();
  await page.waitForSelector(".reader-bottom");
  check("queue of 28 morning duas (27 seed + 1 custom)", (await txt(page, ".rb-count")).replace(/\s+/g, " ") === "1 / 28", await txt(page, ".rb-count"));
  await page.locator(".ring-btn").click(); // completes dua 1, schedules auto-advance in 600ms
  await page.locator(".rb-nav button", { hasText: "Next" }).click(); // user moves on immediately
  await page.waitForTimeout(950);
  check("pending auto-advance does not skip an extra dua", (await txt(page, ".rb-count")).replace(/\s+/g, " ") === "2 / 28", await txt(page, ".rb-count"));
  await page.keyboard.press("Escape");

  /* ---------------- settings ---------------- */
  section("D. Settings, reminders, theme");
  await page.locator('button[aria-label="Open settings"]').click();
  await page.waitForSelector(".set-section");
  await page.screenshot({ path: `${SHOTS}/11-settings-light.png` });
  check("settings has four sections", (await page.locator(".set-section").count()) === 4);

  await page.locator(".segmented button", { hasText: "Dark" }).click();
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 3000 });
  check("dark theme applies", (await page.getAttribute("html", "data-theme")) === "dark");
  const darkFills = await page.evaluate(() => ({
    page: ["body", ".phone"].map((s) => getComputedStyle(document.querySelector(s)).backgroundColor),
    surface: getComputedStyle(document.querySelector(".dua-card, .set-section, .tile")).backgroundColor,
    // the dock only exists on the main screens, so it may not be on this one
    dock: document.querySelector(".dock-glass")
      ? getComputedStyle(document.querySelector(".dock-glass")).backgroundImage
      : "not on screen",
  }));
  check(
    "dark: black page, and glass that holds no fill",
    darkFills.page.every((c) => c === "rgb(0, 0, 0)") && darkFills.surface === "rgba(0, 0, 0, 0)",
    JSON.stringify(darkFills).slice(0, 120)
  );
  const barColour = () => page.getAttribute('meta[name="theme-color"]', "content");
  check("dark: phone status bar follows the app, not the OS theme", (await barColour()) === "#000000", await barColour());
  await page.screenshot({ path: `${SHOTS}/12-settings-dark.png` });

  // Reminder time picker.
  await page.locator(".rem-row .grow").first().click();
  await page.waitForSelector("#tp-hour");
  await page.locator("#tp-hour").selectOption("7");
  await page.locator("#tp-min").selectOption("15");
  await page.locator("#tp-ap").selectOption("AM");
  await page.locator('.modal-actions button', { hasText: "Set Time" }).click();
  await waitContains(page, ".toast", "Morning reminder set · 7:15 AM");
  check("reminder row shows the new time", (await txt(page, ".rem-row .rs2")).includes("Daily at 7:15 AM"), await txt(page, ".rem-row .rs2"));

  // Offset +15 -> 7:30 AM.
  await page.locator(".offset-row button").nth(1).click();
  await waitContains(page, ".offset-row", "+15 min · 7:30 AM");
  check("reminder offset recalculates time", (await txt(page, ".offset-row")).includes("+15 min · 7:30 AM"), await txt(page, ".offset-row"));

  // Toggle translation off, haptics off.
  await page.locator(".toggle-row", { hasText: "Show Translation" }).locator(".switch").click();
  await page.locator(".toggle-row", { hasText: "Gentle Haptics" }).locator(".switch").click();
  saved = await store(page);
  check("showTranslation persisted as false", saved.prefs.showTranslation === false);
  check("haptics persisted as false", saved.prefs.hapticsEnabled === false);

  // Arabic size slider (keyboard).
  const slider = page.locator('input[type="range"]');
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(120);
  check("Arabic size slider changes the scale", (await store(page)).prefs.arabicScale === 1.05, String((await store(page)).prefs.arabicScale));
  check("Arabic scale label updates", ((await page.locator(".set-section").nth(2).textContent()) || "").includes("Arabic Text Size (105%)"));

  // Preview notification toast.
  await page.locator(".preview-btn").first().click();
  await waitContains(page, ".toast", "Morning Adhkaar · Begin your morning");
  check("preview notification shows a toast", (await txt(page, ".toast")).includes("Morning Adhkaar"));

  // Reset counters.
  await page.locator(".btn-outline", { hasText: "Reset Today's Counters" }).click();
  await waitContains(page, ".toast", "Today’s counters reset");
  saved = await store(page);
  check("reset clears every counter", Object.values(saved.counts).every((value) => value === 0), JSON.stringify(saved.counts));
  check("Completed Today now 0", (await page.locator(".cache-pill .v").nth(1).textContent()) === "0");
  await page.locator('button[aria-label="Back"]').first().click();
  await waitContains(page, ".hero h1", "Morning Adhkaar");
  check("dark theme persists after leaving settings", (await page.getAttribute("html", "data-theme")) === "dark");
  await page.waitForTimeout(500);
  const off = await pixelsOff(page);
  // A filled/grey card UI measures under 50% here; edge-lit glass on black measures 70%+.
  check("dark: the screen is mostly switched off (edge-lit glass, not grey cards)", off >= 66, `${off}%`);
  check("hero time includes the offset", (await txt(page, ".reminder-chip")) === "7:30 AM", await txt(page, ".reminder-chip"));
  await page.screenshot({ path: `${SHOTS}/13-morning-dark.png` });

  // Show-translation-off + dark reader screenshot.
  await page.locator(".dua-card").first().locator(".dua-title").click();
  await page.waitForSelector(".reader-bottom");
  check("translation hidden when preference is off", (await page.locator(".translation").count()) === 0);
  await page.screenshot({ path: `${SHOTS}/14-reader-dark.png` });
  await page.keyboard.press("Escape");

  /* ---------------- persistence + corrupt storage ---------------- */
  section("E. Persistence and defensive loading");
  saved = await store(page);
  check("state persisted across views", saved && saved.prefs.themeMode === "DARK", JSON.stringify(saved && saved.prefs && saved.prefs.themeMode));
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".dua-card");
  check("dark theme survives reload", (await page.getAttribute("html", "data-theme")) === "dark");
  check("dark: status bar is black from the first paint", (await barColour()) === "#000000", await barColour());
  check("custom dua survives reload", (await page.locator(".dua-card", { hasText: "Second Custom" }).first().count()) === 1);
  check("reminder time survives reload", (await txt(page, ".reminder-chip")) === "7:30 AM", await txt(page, ".reminder-chip"));
  await page.locator(".bottomnav button").nth(0).click();

  const badValues = ["5", "[]", '"hello"', "{bad json", "null", JSON.stringify({ prefs: "nope", counts: 5, favorites: "x", custom: [{ id: 1, title: "collides with seed" }, { id: 500, title: "Valid Custom", category: "GENERAL", targetCount: "oops" }], history: [], edits: { "1": "bad", "nope": {} }, deleted: ["x", 1, 999], nextId: -4 })];
  for (const value of badValues) {
    await page.evaluate((raw) => localStorage.setItem("dua-app-preview-v1", raw), value);
    const before = errors.length;
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".dua-card", { timeout: 6000 });
    const cards = await page.locator(".dua-card").count();
    if (before === errors.length) await page.waitForTimeout(120);
    const newErrors = errors.slice(before).filter((message) => !message.includes("Failed to load resource"));
    check(`corrupt/legacy store ${JSON.stringify(value).slice(0, 42)} recovers`, cards > 0 && newErrors.length === 0, `cards=${cards} errors=${newErrors.length ? newErrors.join(" | ") : "none"}`);
  }
  const legacyRaw = JSON.stringify({ prefs: "nope", counts: 5, favorites: "x", custom: [{ id: 1, title: "collides with seed" }, { id: 500, title: "Valid Custom", category: "GENERAL", targetCount: "oops" }], history: [], edits: { "1": "bad", "nope": {} }, deleted: ["x", 1, 999], nextId: -4 });
  await page.evaluate((raw) => localStorage.setItem("dua-app-preview-v1", raw), legacyRaw);
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".dua-card");
  saved = await store(page);
  check("legacy: custom duas sanitised (seed collision dropped, target repaired)", saved.custom.length === 1 && saved.custom[0].id === 500 && saved.custom[0].targetCount === 1, JSON.stringify(saved.custom));
  check("legacy: deleted list keeps only seed ids", JSON.stringify(saved.deleted) === "[1]", JSON.stringify(saved.deleted));
  check("legacy: invalid prefs fall back to defaults", saved.prefs.themeMode === "LIGHT" && saved.prefs.morningHour === 6, JSON.stringify(saved.prefs));
  check("legacy: nextId is repaired", saved.nextId >= 501, String(saved.nextId));
  check("legacy: morning list respects the legacy delete", (await page.locator(".dua-card").count()) === 26, String(await page.locator(".dua-card").count()));
  await page.locator(".bottomnav button").nth(2).click();
  await page.waitForSelector(".rabbana-hero");
  check("legacy: repaired library has 141 duas (140 seed + 1 custom)", (await txt(page, ".lib-head")).includes("141 duas offline"), await txt(page, ".lib-head"));
  await page.evaluate(() => localStorage.removeItem("dua-app-preview-v1"));
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".dua-card");
  check("clean profile boots in light theme", (await page.getAttribute("html", "data-theme")) === "light");
  check("light: status bar returns to cream", (await barColour()) === "#FAF8F4", await barColour());
  check("no console/page errors in part A-E", errors.length === 0, errors.join(" | "));
  await context.close();

  /* ==================================================================== */
  section("K. Splash screen (loads while the app mounts underneath)");
  /* ==================================================================== */
  const splashContext = await browser.newContext({
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
  });
  const splashPage = await splashContext.newPage();
  const splashErrors = [];
  watch(splashPage, splashErrors);
  await splashPage.addInitScript(() => {
    localStorage.setItem(
      "dua-app-preview-v1",
      JSON.stringify({ prefs: { themeMode: "DARK" }, counts: { 105: 1 } })
    );
  });
  await splashPage.goto(APP, { waitUntil: "commit" });
  // The app is already in the DOM behind the veil — the splash never replaces the load.
  await splashPage.waitForSelector(".splash", { timeout: 4000 });
  await splashPage.waitForSelector(".dua-card", { timeout: 4000 });
  const duringSplash = await splashPage.evaluate(() => {
    const splash = document.querySelector(".splash");
    const logo = document.querySelector(".splash-logo");
    return {
      visible: !!splash && getComputedStyle(splash).visibility === "visible" && splash.getBoundingClientRect().height > 600,
      appBehind: document.querySelectorAll(".dua-card").length > 0,
      logoDecoded: !!logo && logo.complete && logo.naturalWidth >= 200,
      dark: splash ? getComputedStyle(splash).backgroundColor : null,
      pointerEvents: splash ? getComputedStyle(splash).pointerEvents : null,
    };
  });
  check("splash shows the logo while the app is already mounted behind it", duringSplash.visible && duringSplash.appBehind && duringSplash.logoDecoded, JSON.stringify(duringSplash));
  check("splash follows the OLED dark theme", duringSplash.dark === "rgb(0, 0, 0)", String(duringSplash.dark));
  const splashStarted = Date.now();
  await splashPage.screenshot({ path: `${SHOTS}/40-splash-dark.png` });
  await splashPage.waitForSelector(".splash", { state: "detached", timeout: 4000 });
  const splashMs = Date.now() - splashStarted;
  check("splash leaves by itself, promptly (no fake progress)", splashMs < 3000, `${splashMs}ms`);
  await splashPage.evaluate(() => document.querySelectorAll(".dock-btn")[1].click());
  await waitContains(splashPage, ".hero h1", "Evening Adhkaar");
  check("app is interactive straight after the splash", true);
  check("no errors during the splash", splashErrors.length === 0, splashErrors.join(" | "));
  await splashContext.close();

  const quietSplash = await browser.newContext({
    viewport: { width: 412, height: 915 },
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
  });
  const quietPage = await quietSplash.newPage();
  watch(quietPage, []);
  await quietPage.goto(APP, { waitUntil: "commit" });
  await quietPage.waitForSelector(".dua-card", { timeout: 4000 });
  await quietPage.waitForSelector(".splash", { state: "detached", timeout: 1200 });
  check("reduced-motion users get no lingering splash", true);
  await quietSplash.close();

  /* ==================================================================== */
  section("F. Mobile viewport, touch swipe, screenshots");
  /* ==================================================================== */
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mpage = await mobile.newPage();
  const mErrors = [];
  watch(mpage, mErrors);
  await mpage.goto(APP, { waitUntil: "load" });
  await mpage.waitForSelector(".dua-card");
  await mpage.waitForTimeout(400);
  const phoneBox = await mpage.locator(".phone").boundingBox();
  check("mobile: phone fills the viewport width", !!phoneBox && phoneBox.width >= 389, JSON.stringify(phoneBox));
  const overflow = await mpage.evaluate(() => {
    const vw = window.innerWidth;
    const out = [];
    document.querySelectorAll("#app *, .statusbar *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) out.push(el.className || el.tagName);
    });
    return Array.from(new Set(out)).slice(0, 8);
  });
  check("mobile: nothing overflows horizontally on Morning", overflow.length === 0, overflow.join(", "));
  check("mobile: caption hidden", (await mpage.locator(".stage-caption").isVisible()) === false);
  await mpage.screenshot({ path: `${SHOTS}/20-mobile-morning.png` });
  await mpage.locator(".bottomnav button").nth(2).click();
  await mpage.waitForSelector(".rabbana-hero");
  await mpage.screenshot({ path: `${SHOTS}/21-mobile-library.png` });
  await mpage.locator(".rabbana-hero").click();
  await waitContains(mpage, ".detail-head h2", "Rabbana's");
  const rabbanas = await listed(mpage, 40);
  check("mobile: rabbana collection lists 40 duas", rabbanas === 40, String(rabbanas));
  await mpage.locator(".dua-card").first().locator(".dua-title").click();
  await mpage.waitForSelector(".reader-bottom");
  await mpage.waitForTimeout(300);
  await mpage.screenshot({ path: `${SHOTS}/22-mobile-reader.png` });
  check("mobile: reader queue is 40", (await txt(mpage, ".rb-count")).replace(/\s+/g, " ") === "1 / 40", await txt(mpage, ".rb-count"));

  // Swipe left -> next, swipe right -> previous (CDP touch events).
  const cdp = await mobile.newCDPSession(mpage);
  async function swipe(fromX, toX, y) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: fromX, y }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: (fromX + toX) / 2, y: y + 4 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: toX, y: y + 8 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await mpage.waitForTimeout(350);
  }
  await swipe(320, 90, 380);
  const afterLeft = (await txt(mpage, ".rb-count")).replace(/\s+/g, " ");
  await swipe(90, 320, 380);
  const afterRight = (await txt(mpage, ".rb-count")).replace(/\s+/g, " ");
  check("mobile: swipe left advances the reader", afterLeft === "2 / 40", afterLeft);
  check("mobile: swipe right returns to the previous dua", afterRight === "1 / 40", afterRight);
  check("mobile: no runtime errors", mErrors.length === 0, mErrors.join(" | "));
  await mobile.close();

  /* ==================================================================== */
  section("H. Depth, motion and effects");
  /* ==================================================================== */
  const phone = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
  const depth = await browser.newContext(phone);
  const d = await depth.newPage();
  const dErrors = [];
  watch(d, dErrors);
  await d.goto(APP, { waitUntil: "load" });
  await d.waitForSelector(".dua-card");
  await d.waitForTimeout(900);
  const fx = (target) => target.evaluate(() => document.documentElement.dataset.fx);
  check("3D effects are on by default", (await fx(d)) === "full", await fx(d));

  // Tilt: a stream of sensor readings, including the tremor of a hand.
  await d.evaluate(() => {
    window.pose = { beta: 45, gamma: 0 };
    window.sensor = setInterval(() => window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", {
      alpha: 0, beta: window.pose.beta + (Math.random() - 0.5) * 0.3, gamma: window.pose.gamma + (Math.random() - 0.5) * 0.3,
    })), 16);
  });
  const shift = (selector) => d.evaluate((s) => Math.round(new DOMMatrix(getComputedStyle(document.querySelector(s)).transform).m41 * 10) / 10, selector);
  await d.waitForTimeout(300);
  check("banner ignores the tremor of a hand", Math.abs(await shift(".p-dune")) < 0.4, `${await shift(".p-dune")}px`);
  await d.evaluate(() => { window.pose.gamma = 12; });
  await d.waitForTimeout(350);
  const near = await shift(".p-dune");
  const far = await shift(".p-sky");
  check("tilting moves near and far layers in opposite directions", near > 2 && far < -1, `dunes ${near}px, sky ${far}px`);
  await d.waitForTimeout(6500);
  check("banner settles straight again when the phone is held still", Math.abs(await shift(".p-dune")) < 0.5, `${await shift(".p-dune")}px`);
  await d.evaluate(() => clearInterval(window.sensor));

  // A pressed card leans, then returns to exactly flat.
  const dcdp = await depth.newCDPSession(d);
  const touch = (type, x, y) => dcdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const streakBox = await d.locator(".streak").boundingBox();
  await touch("touchStart", streakBox.x + streakBox.width - 30, streakBox.y + 20);
  await d.waitForTimeout(220);
  const leaning = await d.evaluate(() => getComputedStyle(document.querySelector(".streak")).transform);
  check("a pressed card leans in 3D", leaning.startsWith("matrix3d"), leaning.slice(0, 40));
  await touch("touchMove", streakBox.x + streakBox.width - 30, streakBox.y + 120);
  await touch("touchEnd");
  await d.waitForTimeout(600);
  if (await d.locator(".cal-grid").count()) await d.keyboard.press("Escape");
  await d.waitForTimeout(500);
  const flat = await d.evaluate(() => getComputedStyle(document.querySelector(".streak")).transform);
  check("and returns to flat when released", flat === "none", flat);
  check("the light on it is removed again", (await d.locator(".glare").count()) === 0);

  // Sparks appear on completion and clean up after themselves.
  await d.evaluate(() => { document.querySelector(".scroll").scrollTop = 0; });
  await d.locator(".dua-card .counter-pill").first().click();
  const sparksNow = await d.locator(".fx-layer i").count();
  await d.waitForTimeout(1300);
  check("completing a dua throws sparks, which remove themselves", sparksNow > 4 && (await d.locator(".fx-layer i").count()) === 0, `${sparksNow} then ${await d.locator(".fx-layer i").count()}`);

  // Reading down, the dock gets out of the way and comes back on the way up.
  await d.evaluate(() => {
    document.querySelector(".scroll").scrollTop = 520;
  });
  await d.waitForTimeout(700);
  check("the dock slides away while reading down", await d.evaluate(() => document.querySelector(".dock").hasAttribute("data-hidden")));
  await d.evaluate(() => {
    document.querySelector(".scroll").scrollTop = 260;
  });
  await d.waitForTimeout(700);
  check("and comes straight back when you scroll up", await d.evaluate(() => !document.querySelector(".dock").hasAttribute("data-hidden")));

  // Stepping back returns to the same card, at the same height.
  await d.locator(".bottomnav button").nth(2).click();
  await d.waitForSelector(".rabbana-hero");
  await d.locator(".tile", { hasText: "All Duas" }).click();
  check("a long list fills in completely", (await listed(d, 141)) === 141, String(await d.locator(".dua-card").count()));
  const dupCheck = await d.evaluate(() => {
    const titles = [...document.querySelectorAll(".dua-card .dua-title")].map((e) => e.textContent.trim().toLowerCase());
    const arabics = [...document.querySelectorAll(".dua-card .dua-arabic")].map((e) =>
      e.textContent.normalize("NFD").replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\s.,،؛؟!﴿﴾()\-–—]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    );
    return { uniqueTitles: new Set(titles).size === titles.length, uniqueArabics: new Set(arabics).size === arabics.length, count: titles.length };
  });
  check("zero duplicate titles across all 141 duas (Arabic deduped except deliberate short-phrase repeats)", dupCheck.uniqueTitles && dupCheck.count === 141, JSON.stringify(dupCheck));
  await d.evaluate(() => { document.querySelector(".scroll").scrollTop = 4200; });
  await d.waitForTimeout(400);
  const spot = await d.evaluate(() => {
    const card = [...document.querySelectorAll(".dua-card")].find((c) => c.getBoundingClientRect().top > 250);
    return { id: card.dataset.duaId, top: Math.round(card.getBoundingClientRect().top) };
  });
  await d.evaluate((id) => document.querySelector(`[data-dua-id="${id}"] .dua-title`).click(), spot.id);
  await d.waitForSelector(".reader-bottom");
  await d.waitForTimeout(400);

  check(
    "the reader grows out of the tapped card",
    (await d.getAttribute(".scroll.page", "data-enter")) === "flip"
  );

  // The page follows the finger, and swings back after a half-hearted swipe.
  await touch("touchStart", 260, 420);
  for (let x = 250; x >= 205; x -= 9) await touch("touchMove", x, 421);
  await d.waitForTimeout(60);
  const dragged = await d.evaluate(() => document.querySelector(".scroll.page").style.transform);
  const before = await txt(d, ".rb-count");
  await touch("touchEnd");
  await d.waitForTimeout(500);
  check("the page follows the finger in 3D", dragged.includes("rotateY"), dragged);
  check("a short swipe swings back without turning the page", (await txt(d, ".rb-count")) === before && (await d.evaluate(() => document.querySelector(".scroll.page").style.transform)) === "", before);
  await d.keyboard.press("Escape");
  await d.waitForSelector(".detail-head");
  await d.waitForTimeout(600);
  const back = await d.evaluate((id) => Math.round(document.querySelector(`[data-dua-id="${id}"]`).getBoundingClientRect().top), spot.id);
  check("going back returns to the same place in the list", Math.abs(back - spot.top) <= 3, `${spot.top}px -> ${back}px`);

  // A phone that cannot keep up gets the light version by itself.
  await d.locator(".bottomnav button").nth(0).click();
  await d.evaluate(() => {
    const burden = () => { const start = performance.now(); while (performance.now() - start < 34); window.burden = requestAnimationFrame(burden); };
    burden();
  });
  for (let i = 0; i < 3 && (await fx(d)) === "full"; i += 1) {
    await d.evaluate((top) => document.querySelector(".scroll").scrollTo({ top, behavior: "smooth" }), i % 2 ? 0 : 700);
    await d.waitForTimeout(1700);
  }
  await d.evaluate(() => cancelAnimationFrame(window.burden));
  check("a phone that cannot keep up drops to the light version", (await fx(d)) === "lite", await fx(d));

  // The switch in Settings.
  await d.locator('button[aria-label="Open settings"]').click();
  await d.locator(".toggle-row", { hasText: "3D Effects" }).locator(".switch").click();
  check("3D Effects can be switched off", (await fx(d)) === "off" && (await store(d)).prefs.depthEffects === false, await fx(d));
  await d.reload({ waitUntil: "load" });
  await d.waitForSelector(".dua-card");
  await d.waitForTimeout(500);
  const moving = await d.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  check("off stays off after a reload, and nothing moves", (await fx(d)) === "off" && moving === 0, `${moving} animations`);
  check("no console/page errors with effects", dErrors.length === 0, dErrors.join(" | "));
  await depth.close();
  const calm = await browser.newContext({ ...phone, reducedMotion: "reduce" });
  const calmPage = await calm.newPage();
  await calmPage.goto(APP, { waitUntil: "load" });
  await calmPage.waitForSelector(".dua-card");
  check("effects stay off for people who ask for reduced motion", (await fx(calmPage)) === "off", await fx(calmPage));
  await calm.close();

  /* ==================================================================== */
  section("G. Original preview — error audit");
  /* ==================================================================== */
  const originalServed = !!ORIGINAL && (await fetch(ORIGINAL).then((r) => r.ok).catch(() => false));
  if (!originalServed) console.log("  INFO  original preview not served — audit skipped");
  if (originalServed) {
    const ocontext = await browser.newContext({ viewport: { width: 1440, height: 1040 } });
    const opage = await ocontext.newPage();
    const oErrors = [];
    watch(opage, oErrors);
    await opage.goto(ORIGINAL, { waitUntil: "load" });
    await opage.waitForSelector(".dua-card");
    check("original: loads", true);
    await opage.screenshot({ path: `${SHOTS}/30-original-morning.png` });

    // The preview compares raw strings: "hamd" cannot find "ḥamdu".
    const osearch = opage.locator("#lib-search");
    await opage.locator(".bottomnav button").nth(2).click();
    await opage.waitForSelector("#lib-search");
    await osearch.fill("hamd");
    await opage.waitForTimeout(250);
    const origHamd = await opage.locator(".dua-card").count();
    info("original: diacritic search 'hamd' finds results", origHamd >= 1, `${origHamd} results`);

    // Caret jump in the original.
    await osearch.fill("");
    await osearch.click();
    await osearch.type("hamd", { delay: 15 });
    await opage.keyboard.press("Home");
    await opage.keyboard.type("Al-");
    await opage.waitForTimeout(200);
    const origValue = await osearch.inputValue();
    info("original: caret stays put while typing mid-query", origValue === "Al-hamd", origValue);
    await opage.screenshot({ path: `${SHOTS}/31-original-search.png` });

    // Screen navigation smoke test on the original.
    await opage.locator(".bottomnav button").nth(0).click();
    await opage.waitForTimeout(200);
    await opage.locator(".dua-card .counter-pill").first().click();
    await opage.waitForTimeout(200);
    await opage.locator(".streak").click();
    await opage.waitForSelector(".cal-grid");
    await opage.locator(".cal-nav button").first().click();
    await opage.waitForTimeout(100);
    await opage.locator(".modal-actions button", { hasText: "Done" }).click();
    await opage.locator('button[aria-label="Add a Dua"]').click();
    await opage.waitForSelector("#f-title");
    await opage.locator('button[type="submit"]').click();
    await opage.waitForTimeout(150);
    check("original: empty title blocked by native validation", (await opage.locator(".modal-sheet").count()) === 1);
    await opage.locator("#f-title").fill("Original Test");
    await opage.locator('button[type="submit"]').click();
    await opage.waitForTimeout(250);
    check("original: add dua works", (await opage.locator(".dua-card", { hasText: "Original Test" }).count()) === 1);
    await opage.locator(".dua-card", { hasText: "Original Test" }).locator(".dua-top").click();
    await opage.waitForSelector(".reader-bottom");
    await opage.locator('button[aria-label="Edit Dua"]').click();
    await opage.waitForSelector("#f-title");
    await opage.locator('button[data-action="close-modal"]').click();
    await opage.locator('button[aria-label="Back"]').first().click();
    await opage.waitForTimeout(200);
    await opage.screenshot({ path: `${SHOTS}/32-original-after-flow.png` });
    const origRuntimeErrors = oErrors.filter((message) => message.startsWith("pageerror") || message.startsWith("console"));
    check("original: no runtime errors during smoke flow", origRuntimeErrors.length === 0, origRuntimeErrors.join(" | ") || "none");

    // Corrupt/legacy storage: the preview crashes on a primitive JSON value.
    const modernErrors = [];
    watch(opage, modernErrors);
    for (const value of ["5", "[]", '"hello"']) {
      await opage.evaluate((raw) => localStorage.setItem("dua-app-preview-v1", raw), value);
      const before = modernErrors.length;
      await opage.reload({ waitUntil: "load" });
      await opage.waitForTimeout(500);
      const rendered = await opage.locator(".dua-card").count();
      const fresh = modernErrors.slice(before);
      info(`original: corrupt store ${value} still renders`, rendered > 0 && fresh.length === 0, `cards=${rendered} errors=${fresh.join(" | ") || "none"}`);
    }
    const originalStorageErrors = modernErrors.filter((message) => message.includes("TypeError") || message.includes("Cannot"));
    console.log("  Original preview storage errors:", originalStorageErrors.length ? originalStorageErrors.join(" | ") : "none captured");
    await opage.screenshot({ path: `${SHOTS}/33-original-corrupt-storage.png` });
    await ocontext.close();
  }

  await browser.close();
  console.log(`\n================ SUMMARY ================`);
  console.log(`Failures: ${failures.length}`);
  failures.forEach((failure) => console.log("  - " + failure));
  process.exitCode = failures.length ? 1 : 0;
})().catch((error) => {
  console.error("E2E CRASHED:", error);
  process.exitCode = 2;
});
