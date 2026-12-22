/* Dua & Adhkaar — interactive browser preview of the Android app.
   Screens mirror: MainActivity (tabs/topbar), RemembranceListScreens,
   LibraryScreen, DuaReaderScreen + ReadingModes, SettingsScreen,
   TodayScreen collections live in Library here (bottom bar has 3 tabs
   exactly like MainActivity.kt). Data: data.js (generated from seed Kotlin). */
(function () {
  "use strict";

  /* ---------------- icons (Material-style outlines, inline SVG) ---------------- */
  function icon(name, size) {
    var paths = {
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      "book-open": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
      "heart-fill": '<path fill="currentColor" stroke="none" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
      chevR: '<path d="m9 18 6-6-6-6"/>',
      chevL: '<path d="m15 18-6-6 6-6"/>',
      arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
      arrowR: '<path d="M5 12h14M12 5l7 7-7 7"/>',
      calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
      home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
      sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
      leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-4 3-8 8-9 3-.6 6-1 8-1 0 2-.4 5-1 8-1 5-5 8-8 9z"/><path d="M4 21c4-6 8-10 12-12"/>',
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      edit: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
      trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6"/>',
      circle: '<circle cx="12" cy="12" r="9"/>',
      twilight: '<path d="M17 18a5 5 0 0 0-10 0"/><path d="M12 6v3M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/><path d="M19 18a5 5 0 0 0-10 0"/>',
      moonstar: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/><path d="M17 3l.6 1.7L19.3 5.3l-1.7.6L17 7.6l-.6-1.7-1.7-.6 1.7-.6z"/>',
      shirt: '<path d="M20.4 3.6 16 2a4 4 0 0 1-8 0L3.6 3.6a2 2 0 0 0-1.3 2.5L4 11l3-1v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V10l3 1 1.7-4.9a2 2 0 0 0-1.3-2.5z"/>',
      brightness: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
      play: '<path fill="currentColor" stroke="none" d="M7 4.5v15l13-7.5z"/>',
      folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'
    };
    var p = paths[name] || paths.circle;
    return '<svg class="ic" ' + (size ? 'style="width:' + size + 'px;height:' + size + 'px" ' : '') +
      'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------------- persisted store ---------------- */
  var KEY = "dua-app-preview-v1";
  var defaults = {
    counts: {}, favorites: [], learned: [], custom: [], deleted: [], edits: {}, history: {},
    prefs: {
      themeMode: "LIGHT", morningEnabled: true, morningHour: 6, morningMinute: 30, morningOffset: 0,
      eveningEnabled: true, eveningHour: 17, eveningMinute: 30, eveningOffset: 0,
      arabicScale: 1.0, showTransliteration: true, showTranslation: true, hapticsEnabled: true
    }
  };
  var store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(JSON.stringify(defaults)); }
  catch (e) { store = JSON.parse(JSON.stringify(defaults)); }
  store.prefs = Object.assign({}, defaults.prefs, store.prefs || {});
  ["counts", "favorites", "learned", "custom", "deleted", "edits", "history"].forEach(function (k) {
    if (store[k] == null) store[k] = defaults[k];
  });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  var dues = [];
  function refreshDuas() {
    var seed = (window.APP_DUAS || []).filter(function (d) { return store.deleted.indexOf(d.id) < 0; }).map(function (d) {
      var merged = Object.assign({}, d, store.edits[d.id] || {});
      merged.currentCount = store.counts[merged.id] || 0;
      merged.isFavorite = store.favorites.indexOf(merged.id) >= 0;
      return merged;
    });
    var custom = store.custom.map(function (d) {
      var c = Object.assign({}, d);
      c.currentCount = store.counts[c.id] || 0;
      c.isFavorite = store.favorites.indexOf(c.id) >= 0;
      return c;
    });
    dues = seed.concat(custom).sort(function (a, b) { return a.sortOrder - b.sortOrder || a.id - b.id; });
  }
  refreshDuas();
  function byId(id) { return dues.find(function (d) { return d.id === id; }); }
  function isDone(d) { return d.currentCount >= Math.max(1, d.targetCount); }
  function prefs() { return store.prefs; }
  function morningMins() { var p = prefs(); return ((p.morningHour * 60 + p.morningMinute + p.morningOffset) % 1440 + 1440) % 1440; }
  function eveningMins() { var p = prefs(); return ((p.eveningHour * 60 + p.eveningMinute + p.eveningOffset) % 1440 + 1440) % 1440; }
  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h < 12 ? "AM" : "PM", dh = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return dh + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  function effectiveDark() {
    var t = prefs().themeMode;
    if (t === "DARK") return true;
    if (t === "LIGHT") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function dateKey(d) {
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  }
  function todayKey() { return dateKey(new Date()); }
  function sourceShort(d) {
    var s = (d.virtueOrSource || "").split(" — ")[0].split(", ")[0].trim();
    return s || d.subTag || catLabel(d.category);
  }
  function catLabel(c) { return { MORNING: "Morning", EVENING: "Evening", GENERAL: "General", RABBANA: "Rabbanas" }[c] || c; }
  function listTitle(d) {
    var prefix = { "Waking Up": "Upon Waking Up (", "Leaving Home": "When Leaving the House (" }[d.subTag];
    if (prefix && d.title.indexOf(prefix) === 0 && d.title.charAt(d.title.length - 1) === ")") {
      var inner = d.title.slice(prefix.length, -1).trim();
      return inner || d.title;
    }
    return d.title;
  }
  function catAccent(cat) {
    if (cat === "MORNING") return { accent: "var(--morning-accent)", bg: "var(--morning-container)", fg: "var(--morning-text)" };
    if (cat === "EVENING") return { accent: "var(--evening-accent)", bg: "var(--evening-container)", fg: "var(--evening-text)" };
    if (cat === "RABBANA") return { accent: "var(--secondary)", bg: "var(--secondary-container)", fg: "var(--on-secondary-container)" };
    return { accent: "var(--primary)", bg: "var(--primary-container)", fg: "var(--on-primary-container)" };
  }
  function recordHistory(title) {
    var k = todayKey();
    store.history[k] = store.history[k] || [];
    if (store.history[k].indexOf(title) < 0) store.history[k].push(title);
  }
  function streakDays() {
    var s = 0, d = new Date();
    if (!store.history[dateKey(d)]) d.setDate(d.getDate() - 1);
    while (store.history[dateKey(d)] && store.history[dateKey(d)].length) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }

  /* ---------------- UI state ---------------- */
  var ui = {
    tab: "MORNING", // MORNING | EVENING | LIBRARY  (MainActivity bottom bar)
    view: "main",   // main | reader | settings
    search: "", collection: null,
    readerIds: [], readerIndex: 0, mode: "read", memLevel: 0, memHints: {},
    calOffset: 0, calSelected: todayKey(), preserveScroll: false, focusSearch: false
  };

  var COLLECTIONS = {
    RABBANAS: { title: "Rabbana's", subtitle: "40 Qur’anic Duas", icon: "book", match: function (d) { return d.category === "RABBANA"; } },
    NIGHT_SLEEP: { title: "Night & Sleep", subtitle: "Rest & night waking", icon: "moonstar", match: function (d) { return ["Sleep", "Night"].indexOf(d.subTag) >= 0; } },
    DAILY: { title: "Daily", subtitle: "Everyday remembrances", icon: "twilight", match: function (d) { return d.category === "GENERAL"; } },
    HOME: { title: "Home", subtitle: "Entering & leaving", icon: "home", match: function (d) { return ["Entering Home", "Leaving Home"].indexOf(d.subTag) >= 0; } },
    PROTECTION: { title: "Protection", subtitle: "Refuge & safekeeping", icon: "shield", match: function (d) { return ["Leaving Home", "Lavatory", "Protection"].indexOf(d.subTag) >= 0; } },
    CLOTHING: { title: "Clothing", subtitle: "Dressing & gratitude", icon: "shirt", match: function (d) { return d.subTag === "Clothing"; } },
    PRAISE: { title: "Praise", subtitle: "Glorifying Allah", icon: "sparkles", match: function (d) { return d.subTag === "Praise"; } },
    FAVORITES: { title: "Favorites", subtitle: "Your saved duas", icon: "heart", match: function (d) { return d.isFavorite; } },
    ALL: { title: "All Duas", subtitle: "Full offline library", icon: "book-open", match: function () { return true; } }
  };
  function collectionAccent(key) {
    var dark = effectiveDark();
    var map = {
      NIGHT_SLEEP: dark ? "#CAB8EF" : "#716098", CLOTHING: dark ? "#CAB8EF" : "#716098",
      HOME: "var(--secondary)", PRAISE: "var(--secondary)", DAILY: "var(--primary)", ALL: "var(--primary)",
 patronage: "", PROTECTION: "var(--tertiary)", FAVORITES: dark ? "#F4A3AD" : "#B25360"
    };
    return map[key] || "var(--primary)";
  }

  /* ---------------- shared fragments ---------------- */
  function duaCard(d, num, grouped) {
    var done = isDone(d), p = prefs();
    var arabicSize = Math.round(22 * p.arabicScale), arabicLH = Math.round(38 * p.arabicScale);
    var counterLabel = done ? "Read" : d.targetCount <= 1 ? "Mark read" : d.currentCount + " / " + d.targetCount;
    return '<article class="dua-card' + (done ? " complete" : "") + '" data-action="open-reader" data-id="' + d.id + '">' +
      '<div class="dua-top"><span class="dua-num">' + (num < 10 ? "0" : "") + num + '</span>' +
      '<span class="dua-title">' + esc(grouped ? listTitle(d) : d.title) + '</span>' +
      '<button class="fav-btn' + (d.isFavorite ? " on" : "") + '" data-action="fav" data-id="' + d.id + '" aria-label="Toggle favorite">' + icon(d.isFavorite ? "heart-fill" : "heart") + '</button></div>' +
      (d.arabicText ? '<p class="dua-arabic" style="font-size:' + arabicSize + 'px;line-height:' + arabicLH + 'px">' + esc(d.arabicText) + '</p>' : "") +
      '<div class="dua-bottom"><span class="src-ico">' + icon("book-open", 15) + '</span><span class="dua-src">' + esc(sourceShort(d)) + '</span>' +
      (d.currentCount > 0 && !done ? '<button class="mini-reset" data-action="reset" data-id="' + d.id + '" aria-label="Reset counter">' + icon("refresh", 18) + '</button>' : "") +
      '<button class="counter-pill" data-action="count" data-id="' + d.id + '" aria-label="' + (done ? "Reset counter" : "Count recitation") + '">' + icon(done ? "check" : "circle", 18) + esc(counterLabel) + '</button></div></article>';
  }
  function groupedList(list) {
    var html = "", anyStarted = list.some(function (d) { return d.currentCount > 0; });
    list.forEach(function (d, i) {
      if (i === 0 || d.subTag !== list[i - 1].subTag) {
        html += '<div class="group-head"><span class="glabel">' + esc((d.subTag || catLabel(d.category)).toUpperCase()) + '</span><span class="gline"></span>' +
          (i === 0 && anyStarted ? '<button class="reset-all" data-action="reset-cat" data-cat="' + d.category + '">' + icon("refresh", 16) + 'Reset</button>' : "") + '</div>';
      }
      html += duaCard(d, i + 1, true);
    });
    return html;
  }
  function flatList(list) {
    return list.map(function (d, i) { return duaCard(d, i + 1, false); }).join("");
  }
  function emptyState(iconName, title, sub, actionLabel, action) {
    return '<div class="empty"><div class="eico">' + icon(iconName, 24) + '</div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p>' +
      (actionLabel ? '<button class="btn-outline" style="width:auto;padding:10px 20px" data-action="' + action + '">' + esc(actionLabel) + '</button>' : "") + '</div>';
  }
  function heroBanner(isMorning) {
    var list = dues.filter(function (d) { return d.category === (isMorning ? "MORNING" : "EVENING"); });
    var doneN = list.filter(isDone).length, p = prefs();
    var mins = isMorning ? morningMins() : eveningMins();
    var enabled = isMorning ? p.morningEnabled : p.eveningEnabled;
    var pct = list.length ? Math.round(doneN / list.length * 100) : 0;
    return '<section class="hero ' + (isMorning ? "morning" : "evening") + '">' +
      '<img class="banner" src="assets/img/' + (isMorning ? "img_morning_banner" : "img_evening_banner") + '.jpg" alt="">' +
      '<div class="hero-in">' +
      '<button class="reminder-chip" data-action="open-settings">' + icon(enabled ? "bell" : "clock", 16) + esc(enabled ? fmtTime(mins) : "Reminder off") + '</button>' +
      '<h1>' + (isMorning ? "Morning Adhkaar" : "Evening Adhkaar") + '</h1>' +
      '<div class="hero-progress"><span class="track"><span class="fill" style="display:block;width:' + pct + '%"></span></span><span>' + doneN + ' of ' + list.length + ' read</span></div>' +
      '</div></section>';
  }
  function streakCard() {
    var streak = streakDays(), readToday = dues.filter(isDone).length;
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var k = dateKey(d), hist = store.history[k] || [];
      days.push({ initial: "SMTWTFS"[d.getDay()], num: d.getDate(), done: hist.length > 0, today: k === todayKey() });
    }
    var active = days.filter(function (x) { return x.done; }).length;
    var dots = days.map(function (x) {
      return '<span class="day"><span class="di">' + x.initial + '</span><span class="day-dot' + (x.done ? " done" : "") + (x.today ? " today" : "") + '">' + (x.done ? icon("check", 16) : x.num) + '</span></span>';
    }).join("");
    return '<button class="card streak" data-action="open-calendar"><span class="streak-head">' +
      '<span class="streak-ico">' + icon("leaf", 18) + '</span>' +
      '<span><span class="t">' + (streak > 0 ? streak + "-day streak" : "Daily rhythm") + '</span><span class="s" style="display:block">' + readToday + ' read today · ' + active + ' of 7 days active</span></span>' +
      '<span class="grow"></span><span class="cal">' + icon("calendar", 19) + '</span></span>' +
      '<span class="rhythm">' + dots + '</span></button>';
  }
  function topBar() {
    return '<header class="topbar"><img class="logo" src="assets/img/ic_launcher_art.jpg" alt="Dua And Adhkaar logo">' +
      '<span class="brand-title">Dua &amp; Adhkaar</span>' +
      '<button class="icon-btn" data-action="add-dua" aria-label="Add a Dua">' + icon("plus", 24) + '</button>' +
      '<button class="icon-btn" data-action="open-settings" aria-label="Open settings">' + icon("gear", 23) + '</button></header>';
  }
  function bottomNav() {
    function btn(tab, ic, label) {
      return '<button data-action="tab" data-tab="' + tab + '"' + (ui.tab === tab ? ' aria-current="page"' : "") + '><span class="nav-ico">' + icon(ic, 22) + '</span>' + label + '</button>';
    }
    return '<nav class="bottomnav" aria-label="Main navigation">' + btn("MORNING", "sun", "Morning") + btn("EVENING", "moon", "Evening") + btn("LIBRARY", "book", "Library") + '</nav>';
  }
  function simpleTopBar(title, backAction) {
    return '<header class="topbar"><button class="icon-btn" data-action="' + backAction + '" aria-label="Back">' + icon("arrowL", 24) + '</button><span class="topbar-title left">' + esc(title) + '</span></header>';
  }

  /* ---------------- screens: main tabs ---------------- */
  function renderRemembrance(isMorning) {
    var cat = isMorning ? "MORNING" : "EVENING";
    var list = dues.filter(function (d) { return d.category === cat; });
    var body = heroBanner(isMorning) + streakCard() +
      (list.length ? groupedList(list) : emptyState("book-open", isMorning ? "No morning duas yet" : "No evening duas yet", "Tap Add Dua to cache your first remembrance offline.", "Add Dua", "add-dua"));
    return topBar() + '<div class="scroll" id="main-scroll"><div class="content-pad">' + body + '</div></div>' + bottomNav();
  }
  function filteredLibrary() {
    var q = ui.search.trim().toLowerCase();
    return dues.filter(function (d) {
      if (q) {
        return d.title.toLowerCase().indexOf(q) >= 0 || d.subTag.toLowerCase().indexOf(q) >= 0 ||
          d.translation.toLowerCase().indexOf(q) >= 0 || d.transliteration.toLowerCase().indexOf(q) >= 0 ||
          d.virtueOrSource.toLowerCase().indexOf(q) >= 0 || d.arabicText.indexOf(ui.search.trim()) >= 0;
      }
      if (ui.collection) return COLLECTIONS[ui.collection].match(d);
      return true;
    });
  }
  function rabbanaArt() {
    var petals = "";
    for (var i = 0; i < 16; i++) {
      petals += '<path d="M54 12 L61 30 L54 42 L47 30 Z" fill="none" stroke="#EFCE8B" stroke-opacity=".55" stroke-width="1" transform="rotate(' + (i * 22.5) + ' 54 54)"/>';
    }
    return '<span class="rabbana-art"><svg viewBox="0 0 108 108" aria-hidden="true">' + petals + '</svg><span class="word">رَبَّنَا</span></span>';
  }
  function renderLibrary() {
    var searchBar = '<div class="searchbar">' + icon("search", 20) +
      '<input id="lib-search" data-input="search" type="text" placeholder="Search duas, meanings, or ayahs…" value="' + esc(ui.search) + '" autocomplete="off">' +
      (ui.search ? '<button class="search-clear" data-action="clear-search" aria-label="Clear search">' + icon("x", 18) + '</button>' : "") + '</div>';
    var inner = "";
    if (ui.search.trim()) {
      var res = filteredLibrary();
      inner = '<p class="results-count">' + res.length + ' result' + (res.length === 1 ? "" : "s") + ' for "' + esc(ui.search.trim()) + '"</p>' +
        (res.length ? flatList(res) : emptyState("search", "No matching duas", "Try searching by title, theme, Arabic phrase, or Surah reference.", "Clear search", "clear-search"));
    } else if (ui.collection) {
      var col = COLLECTIONS[ui.collection], list = filteredLibrary();
      var doneN = list.filter(isDone).length;
      var isFavColl = ui.collection === "FAVORITES";
      inner = '<button class="back-row" data-action="close-collection">' + icon("arrowL", 20) + 'Collections</button>' +
        '<div class="detail-head"><span><h2>' + esc(col.title) + '</h2><span class="sub" style="display:block">' + (list.length ? doneN + ' of ' + list.length + ' read today' : '0 duas') + '</span></span>' +
        (list.length ? '<button class="btn-read" data-action="read-collection">' + icon("play", 18) + 'Read</button>' : "") + '</div>' +
        (list.length ? flatList(list) : emptyState(isFavColl ? "heart" : "book-open", isFavColl ? "No favorites saved yet" : "No duas in this collection", isFavColl ? "Tap the heart icon on any dua to keep it close here." : "Add your own remembrance to store it offline on this device.", isFavColl ? null : "Add Dua", "add-dua"));
    } else {
      var rabbana = dues.filter(function (d) { return d.category === "RABBANA"; });
      var rabDone = rabbana.filter(isDone).length;
      var morning = dues.filter(function (d) { return d.category === "MORNING"; });
      var evening = dues.filter(function (d) { return d.category === "EVENING"; });
      function tile(key, title, iconName, accent, count, doneN, action, id, variant) {
        var sub = doneN > 0 ? doneN + " of " + count + " read" : count === 1 ? "1 dua" : count + " duas";
        var cls = "tile" + (variant ? " bento-" + variant : "");
        var chev = variant === "wide" ? '<span class="chev">' + icon("chevR", 18) + '</span>' : "";
        return '<button class="' + cls + '" data-action="' + action + '"' + (id ? ' data-id="' + id + '"' : "") + '><span class="ticon" style="background:color-mix(in srgb,' + accent + ' 11%, transparent);color:' + accent + '">' + icon(iconName, variant ? 24 : 20) + '</span><span><span class="tt">' + esc(title) + '</span><span class="ts" style="display:block">' + sub + '</span></span>' + chev + '</button>';
      }
      function collTile(key, variant) {
        var entries = dues.filter(COLLECTIONS[key].match);
        return tile(key, COLLECTIONS[key].title, COLLECTIONS[key].icon, collectionAccent(key), entries.length, entries.filter(isDone).length, "open-collection", key, variant);
      }
      inner = '<button class="rabbana-hero" data-action="open-collection" data-id="RABBANAS"><span class="rh-in">' +
        '<span class="rh-eyebrow">FROM THE QUR’AN</span><span class="rh-title">' + rabbana.length + ' Rabbana Duas</span>' +
        '<span class="rh-sub">' + (rabDone > 0 ? rabDone + ' of ' + rabbana.length + ' read' : 'Explore collection') + icon("arrowR", 17) + '</span></span>' + rabbanaArt() + '</button>' +
        '<div class="lib-head"><h2>Collections</h2><span>' + dues.length + ' duas offline</span></div>' +
        '<div class="tiles">' +
        tile("morning", "Morning", "sun", "var(--secondary)", morning.length, morning.filter(isDone).length, "tab", "MORNING", "wide") +
        tile("evening", "Evening", "moon", "var(--tertiary)", evening.length, evening.filter(isDone).length, "tab", "EVENING", "tall") +
        collTile("NIGHT_SLEEP") + collTile("DAILY") + collTile("HOME") + collTile("PROTECTION") +
        collTile("CLOTHING", "wide") + collTile("PRAISE") + collTile("FAVORITES") + collTile("ALL", "wide") +
        '</div>';
    }
    return topBar() + searchBar + '<div class="scroll" id="main-scroll"><div class="content-pad">' + inner + '</div></div>' + bottomNav();
  }

  /* ---------------- reader ---------------- */
  function currentReaderDua() { return byId(ui.readerIds[ui.readerIndex]); }
  function ringSVG(d) {
    var acc = catAccent(d.category), target = Math.max(1, d.targetCount), done = isDone(d);
    var frac = Math.min(1, d.currentCount / target), C = 2 * Math.PI * 37;
    var center = done
      ? '<span style="color:' + acc.fg + '">' + icon("check", 30) + '</span>'
      : '<span><span class="rc">' + d.currentCount + '</span><span class="ro" style="display:block">of ' + target + '</span></span>';
    return '<button class="ring-btn" data-action="reader-count" aria-label="Tap to count" style="' + (done ? 'background:' + acc.bg : "") + '">' +
      '<svg class="ring" viewBox="0 0 82 82"><circle cx="41" cy="41" r="37" fill="none" stroke="var(--outline-variant)" stroke-width="6"/>' +
      '<circle cx="41" cy="41" r="37" fill="none" stroke="' + (done ? acc.fg : acc.accent) + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - frac)) + '" style="transition:stroke-dashoffset .45s cubic-bezier(.2,.8,.2,1)"/></svg>' + center + '</button>';
  }
  function renderReader() {
    var d = currentReaderDua();
    if (!d) { ui.view = "main"; return renderMain(); }
    var acc = catAccent(d.category), p = prefs();
    var total = ui.readerIds.length, idx = ui.readerIndex;
    var grading = /ḥasan|ṣaḥīḥ|weak|ḍaʿīf/i.test(d.virtueOrSource || "");
    var sourceText = (d.virtueOrSource || "No reference provided") + "\n" + (grading ? "Grading quoted from the saved reference." : "No grading recorded.");

    if (ui.mode === "focus" || ui.mode === "memorize") {
      var focus = ui.mode === "focus";
      var words = d.arabicText.trim().split(/\s+/).filter(Boolean);
      var arabicHtml;
      if (focus || ui.memLevel === 0) {
        arabicHtml = '<p style="font-size:' + Math.round(29 * p.arabicScale) + 'px;line-height:' + Math.round(52 * p.arabicScale) + 'px">' + esc(d.arabicText) + '</p>';
      } else {
        arabicHtml = '<div class="mem-words">' + words.map(function (w, i) {
          var hidden = ui.memLevel === 3 || i % (ui.memLevel === 1 ? 4 : 2) === 0;
          if (hidden && !ui.memHints[i]) return '<button class="hidden-word" data-action="mem-hint" data-i="' + i + '">•••</button>';
          return '<span class="w" style="font-size:' + Math.round(29 * p.arabicScale) + 'px;line-height:' + Math.round(52 * p.arabicScale) + 'px">' + esc(w) + '</span>';
        }).join("") + '</div>';
      }
      var learned = store.learned.indexOf(d.id) >= 0;
      var body = '<div class="reader-scroll" style="padding-top:8px">' +
        '<button class="text-btn reader-exit" data-action="mode-read">' + (focus ? "Exit focus" : "Back to reading") + '</button>' +
        '<h2 class="reader-title" style="font-size:20px;line-height:27px;margin-top:18px">' + esc(d.title) + '</h2>' +
        arabicHtml;
      if (focus) {
        if (p.showTransliteration && d.transliteration) body += '<p class="translit" style="font-style:normal">' + esc(d.transliteration) + '</p>';
        if (p.showTranslation && d.translation) body += '<p class="translation" style="margin-top:14px">' + esc(d.translation) + '</p>';
      } else {
        body += '<p style="font-size:12px;color:var(--on-variant);margin-top:26px">' + (ui.memLevel === 0 ? "Read aloud, then hide a few words." : "Tap a blank to reveal a word.") + '</p>' +
          '<div class="mem-actions"><button class="text-btn" data-action="mem-reveal-all">Reveal all</button>' +
          '<button class="text-btn" data-action="mem-cycle">' + ["Hide words", "Hide more", "Hide all", "Read again"][ui.memLevel] + '</button></div>' +
          '<button class="btn-primary btn-block" data-action="mem-learned">' + (learned ? "Memorized · Undo" : "Mark as memorized") + '</button>';
      }
      return simpleTopBar(d.title, "mode-read") + '<div class="scroll" id="main-scroll">' + body + '</div>';
    }

    var emblem = "";
    if (d.category === "MORNING" || d.category === "EVENING") {
      emblem = '<img class="reader-emblem" src="assets/img/' + (d.category === "MORNING" ? "img_morning_icon" : "img_evening_icon") + '.jpg" alt="">';
    }
    var content = '<div class="reader-scroll">' +
      '<div class="mode-row"><button class="text-btn" data-action="mode" data-mode="focus">Focus</button><button class="text-btn" data-action="mode" data-mode="memorize">Memorize</button></div>' +
      emblem +
      '<h2 class="reader-title">' + esc(d.title) + '</h2>' +
      (d.arabicText ? '<div class="arabic-box"><p style="font-size:' + Math.round(30 * p.arabicScale) + 'px;line-height:' + Math.round(54 * p.arabicScale) + 'px">' + esc(d.arabicText) + '</p></div>' : "") +
      (p.showTransliteration && d.transliteration ? '<p class="translit">' + esc(d.transliteration) + '</p>' : "") +
      (p.showTranslation && d.translation ? '<div class="hr-short"></div><p class="translation">' + esc(d.translation) + '</p>' : "") +
      '<div class="card source-card"><div class="sl" style="color:' + acc.accent + '">Source &amp; authenticity</div><div class="sb">' + esc(sourceText) + '</div></div></div>';

    var top = '<header class="topbar"><button class="icon-btn" data-action="close-reader" aria-label="Back">' + icon("arrowL", 24) + '</button>' +
      '<span class="pill" style="background:' + acc.bg + ';color:' + acc.fg + '">' + esc(catLabel(d.category) + " · " + d.subTag) + '</span>' +
      '<span style="flex:1"></span>' +
      '<button class="icon-btn" data-action="fav" data-id="' + d.id + '" aria-label="Favorite" style="color:' + (d.isFavorite ? acc.accent : "var(--on-variant)") + '">' + icon(d.isFavorite ? "heart-fill" : "heart", 24) + '</button>' +
      '<button class="icon-btn" data-action="edit-dua" data-id="' + d.id + '" aria-label="Edit Dua">' + icon("edit", 22) + '</button>' +
      '<button class="icon-btn" data-action="delete-dua" data-id="' + d.id + '" aria-label="Delete Dua">' + icon("trash", 22) + '</button></header>';

    var bottom = '<div class="reader-bottom">' +
      '<div class="rb-nav"><button class="text-btn" data-action="reader-prev"' + (idx === 0 ? " disabled" : "") + '>Previous</button>' +
      '<span class="rb-count">' + (idx + 1) + ' / ' + total + '</span>' +
      '<button class="text-btn" data-action="reader-next">' + (idx + 1 === total ? "Finish" : "Next") + '</button></div>' +
      '<div class="rb-main-row"><span><span class="rt" style="display:block;color:' + (isDone(d) ? acc.accent : "var(--on-bg)") + '">' + (isDone(d) ? "Completed" : "Tap to count") + '</span>' +
      '<span class="rs" style="display:block">Target: ' + d.targetCount + '× · Swipe to browse</span></span>' +
      '<span class="rb-actions"><button class="icon-btn" data-action="reset" data-id="' + d.id + '" aria-label="Reset counter"' + (d.currentCount === 0 ? ' disabled style="opacity:.35"' : "") + '>' + icon("refresh", 24) + '</button>' + ringSVG(d) + '</span></div></div>';

    return top + '<div class="scroll" id="main-scroll">' + content + '</div>' + bottom;
  }

  /* ---------------- settings ---------------- */
  function switchHtml(checked, action) {
    return '<button class="switch" role="switch" aria-checked="' + (checked ? "true" : "false") + '" data-action="' + action + '" aria-label="Toggle"></button>';
  }
  function toggleRow(title, sub, checked, action) {
    return '<div class="toggle-row"><span><span class="tt2" style="display:block">' + esc(title) + '</span><span class="ts2" style="display:block">' + esc(sub) + '</span></span>' + switchHtml(checked, action) + '</div>';
  }
  function offsetControl(isMorning) {
    var p = prefs(), vals = [-30, -15, 0, 15, 30, 60];
    var off = isMorning ? p.morningOffset : p.eveningOffset;
    var idx = Math.max(0, vals.indexOf(off));
    var mins = isMorning ? morningMins() : eveningMins();
    return '<div class="offset-row"><button class="text-btn" data-action="offset" data-morning="' + (isMorning ? 1 : 0) + '" data-dir="-1"' + (idx === 0 ? " disabled" : "") + '>−</button>' +
      '<span>' + (off > 0 ? "+" : "") + off + ' min · ' + fmtTime(mins) + '</span>' +
      '<button class="text-btn" data-action="offset" data-morning="' + (isMorning ? 1 : 0) + '" data-dir="1"' + (idx === vals.length - 1 ? " disabled" : "") + '>+</button></div>';
  }
  function reminderRow(isMorning) {
    var p = prefs();
    var enabled = isMorning ? p.morningEnabled : p.eveningEnabled;
    var mins = isMorning ? p.morningHour * 60 + p.morningMinute : p.eveningHour * 60 + p.eveningMinute;
    return '<div class="rem-row' + (isMorning ? "" : " evening") + '"><img src="assets/img/' + (isMorning ? "img_morning_icon" : "img_evening_icon") + '.jpg" alt="">' +
      '<button class="grow" data-action="pick-time" data-morning="' + (isMorning ? 1 : 0) + '" style="text-align:left"><span class="rt2" style="display:block">' + (isMorning ? "Fajr / morning" : "Maghrib / evening") + '</span>' +
      '<span class="rs2" style="display:block">' + (enabled ? "Daily at " + fmtTime(mins) + " · Tap to change" : "Paused · Tap to set time") + '</span></button>' +
      switchHtml(enabled, isMorning ? "toggle-morning-reminder" : "toggle-evening-reminder") + '</div>' +
      '<div class="preview-row"><button class="preview-btn" data-action="preview-notif" data-morning="' + (isMorning ? 1 : 0) + '">' + icon("bell", 16) + 'Preview Notification</button></div>' +
      offsetControl(isMorning);
  }
  function renderSettings() {
    var p = prefs(), dark = effectiveDark();
    var seg = [["LIGHT", "sun", "Light"], ["DARK", "moon", "Dark"], ["SYSTEM", "brightness", "System"]].map(function (s) {
      return '<button role="radio" aria-checked="' + (p.themeMode === s[0] ? "true" : "false") + '" data-action="theme" data-mode="' + s[0] + '">' + icon(s[1], 16) + s[2] + '</button>';
    }).join("");
    var body =
      '<section class="set-section"><h2>Appearance</h2><p class="set-desc">Choose Light, Dark, or System to follow your device.</p><div class="segmented" role="radiogroup" aria-label="Theme">' + seg + '</div></section>' +
      '<section class="set-section"><h2>Daily Reminders</h2><p class="set-desc">Enter local prayer times manually. Adjust them as times change. Snooze from the notification for 10 minutes.</p>' +
      reminderRow(true) + '<div class="set-divider"></div>' + reminderRow(false) + '</section>' +
      '<section class="set-section"><h2>Reading Experience</h2>' +
      '<div style="font-size:14px;font-weight:600;margin-bottom:4px">Arabic Text Size (' + Math.round(p.arabicScale * 100) + '%)</div>' +
      '<input type="range" min="0.85" max="1.45" step="0.05" value="' + p.arabicScale + '" data-input="arabic-scale" aria-label="Arabic text size">' +
      '<div class="arabic-preview" style="font-size:' + Math.round(24 * p.arabicScale) + 'px;line-height:' + Math.round(42 * p.arabicScale) + 'px">سُبْحَانَ اللهِ الْعَظِيمِ وَبِحَمْدِهِ.</div>' +
      toggleRow("Show Transliteration", "Display pronunciation guide beneath Arabic text", p.showTransliteration, "toggle-translit") + '<div class="set-divider"></div>' +
      toggleRow("Show Translation", "Display meaning beneath each remembrance", p.showTranslation, "toggle-translation") + '<div class="set-divider"></div>' +
      toggleRow("Gentle Haptics", "Soft pulse on each tasbih counter tap", p.hapticsEnabled, "toggle-haptics") + '</section>' +
      '<section class="set-section"><h2>Mobile Cache &amp; Storage</h2><p class="set-desc">All Duas, progress counters, favorites, and preferences are stored locally in your device cache for instant offline reading.</p>' +
      '<div class="cache-pills"><div class="cache-pill"><div class="v">' + dues.length + '</div><div class="l">Cached Duas</div></div>' +
      '<div class="cache-pill"><div class="v">' + dues.filter(isDone).length + '</div><div class="l">Completed Today</div></div></div>' +
      '<button class="btn-outline" data-action="reset-all">Reset Today\'s Counters</button>' +
      '<button class="btn-ghost" data-action="restore-collection">Re-add Authentic Duas Collection</button></section>' +
      '<p style="text-align:center;font-size:11px;color:var(--on-variant);padding-bottom:8px">Preview theme is ' + (dark ? "Dark" : "Light") + ' · Browser preview of the Android Settings screen</p>';
    return simpleTopBar("Settings", "close-settings") + '<div class="scroll" id="main-scroll"><div class="content-pad" style="padding-top:12px">' + body + '</div></div>';
  }

  /* ---------------- rendering root ---------------- */
  var appEl = document.getElementById("app");
  var modalRoot = document.getElementById("modal-root");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function caption() {
    var names = { MORNING: "Morning", EVENING: "Evening", LIBRARY: ui.search.trim() ? "Library · Search" : ui.collection ? "Library · " + COLLECTIONS[ui.collection].title : "Library" };
    var el = document.getElementById("caption-screen");
    if (!el) return;
    el.textContent = ui.view === "settings" ? "Settings" : ui.view === "reader" ? (ui.mode === "memorize" ? "Reader · Memorize" : ui.mode === "focus" ? "Reader · Focus" : "Reader") : names[ui.tab];
  }
  function renderMain() {
    if (ui.tab === "LIBRARY") return renderLibrary();
    return renderRemembrance(ui.tab === "MORNING");
  }
  function render() {
    var scroller = document.getElementById("main-scroll");
    var st = ui.preserveScroll && scroller ? scroller.scrollTop : 0;
    var activeSearch = document.activeElement && document.activeElement.id === "lib-search";
    document.documentElement.setAttribute("data-theme", effectiveDark() ? "dark" : "light");
    appEl.innerHTML = ui.view === "settings" ? renderSettings() : ui.view === "reader" ? renderReader() : renderMain();
    caption();
    var sc2 = document.getElementById("main-scroll");
    if (sc2 && ui.preserveScroll) sc2.scrollTop = st;
    ui.preserveScroll = false;
    if (activeSearch || ui.focusSearch) {
      var inp = document.getElementById("lib-search");
      if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
      ui.focusSearch = false;
    }
  }
  function rerenderKeepScroll() { ui.preserveScroll = true; render(); }

  /* ---------------- modals ---------------- */
  function openModal(html, centered) {
    modalRoot.innerHTML = '<div class="modal-backdrop' + (centered ? " modal-centered-wrap" : "") + '" data-action="backdrop"><div class="modal-sheet' + (centered ? " modal-dialog" : "") + '" role="dialog" aria-modal="true">' + html + '</div></div>';
  }
  function closeModal() { modalRoot.innerHTML = ""; }
  function openAddEdit(existingId) {
    var ex = existingId ? byId(existingId) : null;
    var defCat = ex ? ex.category : ui.tab === "MORNING" ? "MORNING" : ui.tab === "EVENING" ? "EVENING" : ui.collection === "RABBANAS" ? "RABBANA" : "GENERAL";
    var cats = [["MORNING", "Morning"], ["EVENING", "Evening"], ["GENERAL", "General"], ["RABBANA", "Rabbanas"]];
    var catOptions = cats.map(function (c) { return '<option value="' + c[0] + '"' + (defCat === c[0] ? " selected" : "") + '>' + c[1] + '</option>'; }).join("");
    var presets = [1, 3, 7, 10, 33, 99, 100];
    var presetChips = presets.map(function (n) {
      var cur = ex ? ex.targetCount : 1;
      return '<button type="button" class="chip" data-action="preset-count" data-n="' + n + '" aria-pressed="' + (cur === n ? "true" : "false") + '">' + n + '×</button>';
    }).join("");
    openModal('<h2>' + (ex ? "Edit Dua" : "Add to Cache") + '</h2><p class="msub">Saved locally on your device for calm offline access.</p>' +
      '<form id="dua-form" data-existing="' + (existingId || "") + '">' +
      '<div class="field"><label for="f-title">Title</label><input id="f-title" required placeholder="e.g., Ayatul Kursi" value="' + esc(ex ? ex.title : "") + '"></div>' +
      '<div class="field"><label for="f-cat">Category</label><select id="f-cat">' + catOptions + '</select></div>' +
      '<div class="field"><label for="f-sub">Tag (optional)</label><input id="f-sub" placeholder="Dawn, Protection, Gratitude..." value="' + esc(ex ? ex.subTag : "") + '"></div>' +
      '<div class="field"><label for="f-ar">Arabic Text</label><textarea id="f-ar" class="rtl" placeholder="بِسْمِ اللهِ…">' + esc(ex ? ex.arabicText : "") + '</textarea></div>' +
      '<div class="field"><label for="f-tr">Transliteration (optional)</label><textarea id="f-tr">' + esc(ex ? ex.transliteration : "") + '</textarea></div>' +
      '<div class="field"><label for="f-en">Translation</label><textarea id="f-en">' + esc(ex ? ex.translation : "") + '</textarea></div>' +
      '<div class="field"><label for="f-src">Source / Virtue Note (optional)</label><input id="f-src" value="' + esc(ex ? ex.virtueOrSource : "") + '"></div>' +
      '<div class="field"><label>Repeat</label><div class="chip-row" id="preset-row">' + presetChips + '</div>' +
      '<input id="f-count" type="number" min="1" max="999" value="' + (ex ? ex.targetCount : 1) + '" style="margin-top:10px" aria-label="Target count"></div>' +
      '<div class="modal-actions"><button type="button" class="text-btn" data-action="close-modal">Cancel</button>' +
      '<button type="submit" class="btn-primary">' + (ex ? "Update" : "Save Dua") + '</button></div></form>');
    var form = document.getElementById("dua-form");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var title = document.getElementById("f-title").value.trim();
      if (!title) return;
      var fields = {
        title: title, category: document.getElementById("f-cat").value, subTag: document.getElementById("f-sub").value.trim(),
        arabicText: document.getElementById("f-ar").value.trim(), transliteration: document.getElementById("f-tr").value.trim(),
        translation: document.getElementById("f-en").value.trim(), virtueOrSource: document.getElementById("f-src").value.trim(),
        targetCount: Math.max(1, parseInt(document.getElementById("f-count").value || "1", 10) || 1)
      };
      if (existingId) {
        var base = byId(existingId);
        if (base && window.APP_DUAS.some(function (d) { return d.id === existingId; })) {
          store.edits[existingId] = Object.assign({}, store.edits[existingId] || {}, fields);
        } else {
          store.custom = store.custom.map(function (d) { return d.id === existingId ? Object.assign({}, d, fields) : d; });
        }
        showToast("Dua updated");
      } else {
        var newId = dues.reduce(function (m, d) { return Math.max(m, d.id); }, 0) + 1;
        var sortOrder = dues.reduce(function (m, d) { return Math.max(m, d.sortOrder); }, 0) + 1;
        store.custom.push(Object.assign({ id: newId, sortOrder: sortOrder }, fields));
        showToast("Saved to your library");
      }
      save(); refreshDuas(); closeModal(); render();
    });
    setTimeout(function () { var t = document.getElementById("f-title"); if (t) t.focus(); }, 60);
  }
  function openDeleteConfirm(id) {
    var d = byId(id); if (!d) return;
    openModal('<h2>Remove from cache?</h2><p class="msub" style="font-size:14px;line-height:21px;color:var(--on-bg)">"' + esc(d.title) + '" will be removed from your local library.</p>' +
      '<div class="modal-actions"><button class="text-btn" data-action="close-modal">Cancel</button>' +
      '<button class="btn-danger-text" data-action="confirm-delete" data-id="' + id + '">Remove</button></div>', true);
  }
  function openCalendar() {
    var base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + ui.calOffset);
    var start = base.getDay(), days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    var monthTitle = base.toLocaleString("en-US", { month: "long", year: "numeric" });
    var cells = '<span class="dow">S</span><span class="dow">M</span><span class="dow">T</span><span class="dow">W</span><span class="dow">T</span><span class="dow">F</span><span class="dow">S</span>';
    for (var i = 0; i < start; i++) cells += '<span class="cal-day" disabled></span>';
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    for (var day = 1; day <= days; day++) {
      var k = base.getFullYear() + "-" + p2(base.getMonth() + 1) + "-" + p2(day);
      var active = (store.history[k] || []).length > 0, sel = k === ui.calSelected;
      cells += '<button class="cal-day' + (active ? " active" : "") + (sel ? " selected" : "") + '" data-action="cal-day" data-key="' + k + '">' + day + '</button>';
    }
    var titles = store.history[ui.calSelected] || [];
    var foot = '<div class="cal-foot"><div class="cf-t">' + ui.calSelected + " · " + (titles.length ? titles.length + " completed" : "No duas recorded") + '</div>' +
      (titles.length ? "<ul>" + titles.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + '</div>';
    openModal('<div class="cal-nav"><button class="text-btn" data-action="cal-prev" aria-label="Previous month">' + icon("chevL", 22) + '</button><span class="cm">' + monthTitle + '</span>' +
      '<button class="text-btn" data-action="cal-next" aria-label="Next month"' + (ui.calOffset >= 0 ? " disabled" : "") + '>' + icon("chevR", 22) + '</button></div>' +
      '<div class="cal-grid">' + cells + '</div>' + foot +
      '<div class="modal-actions"><button class="text-btn" data-action="close-modal">Done</button></div>', true);
  }
  function openTimePicker(isMorning) {
    var p = prefs();
    var h24 = isMorning ? p.morningHour : p.eveningHour, min = isMorning ? p.morningMinute : p.eveningMinute;
    var ap = h24 >= 12 ? "PM" : "AM", h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    var hourOpts = "", minuteOpts = "";
    for (var h = 1; h <= 12; h++) hourOpts += '<option value="' + h + '"' + (h === h12 ? " selected" : "") + '>' + h + '</option>';
    var minsSet = {}; [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, min].forEach(function (m) { minsSet[m] = 1; });
    Object.keys(minsSet).map(Number).sort(function (a, b) { return a - b; }).forEach(function (m) {
      minuteOpts += '<option value="' + m + '"' + (m === min ? " selected" : "") + '>' + (m < 10 ? "0" + m : m) + '</option>';
    });
    openModal('<h2>' + (isMorning ? "Morning Reminder Time" : "Evening Reminder Time") + '</h2><p class="msub">Daily at your chosen local time.</p>' +
      '<div class="time-grid"><div class="field"><label>Hour</label><select id="tp-hour">' + hourOpts + '</select></div>' +
      '<div class="field"><label>Minute</label><select id="tp-min">' + minuteOpts + '</select></div>' +
      '<div class="field"><label>AM / PM</label><select id="tp-ap"><option' + (ap === "AM" ? " selected" : "") + '>AM</option><option' + (ap === "PM" ? " selected" : "") + '>PM</option></select></div></div>' +
      '<div class="modal-actions"><button class="text-btn" data-action="close-modal">Cancel</button>' +
      '<button class="btn-primary" data-action="confirm-time" data-morning="' + (isMorning ? 1 : 0) + '">Set Time</button></div>', true);
  }

  /* ---------------- mutations ---------------- */
  function increment(id, fromReader) {
    var d = byId(id); if (!d) return;
    if (isDone(d)) { resetCount(id); return; }
    store.counts[id] = Math.min(Math.max(1, d.targetCount), (store.counts[id] || 0) + 1);
    var nd = byId(id); // counts not yet refreshed into dues; compute done manually
    var nowDone = store.counts[id] >= Math.max(1, d.targetCount);
    if (nowDone) recordHistory(d.title);
    save(); refreshDuas();
    if (fromReader && nowDone && ui.view === "reader" && currentReaderDua() && currentReaderDua().id === id) {
      render();
      var curIdx = ui.readerIndex, curTotal = ui.readerIds.length;
      setTimeout(function () {
        if (ui.view !== "reader" || ui.readerIndex !== curIdx) return;
        if (curIdx + 1 < curTotal) { ui.readerIndex++; ui.mode = "read"; ui.memHints = {}; render(); }
        else { ui.view = "main"; ui.mode = "read"; render(); showToast("MashaAllah · session complete"); }
      }, 600);
      return;
    }
    rerenderKeepScroll();
  }
  function resetCount(id) {
    store.counts[id] = 0; save(); refreshDuas(); rerenderKeepScroll();
  }
  function toggleFav(id) {
    var i = store.favorites.indexOf(id);
    if (i >= 0) store.favorites.splice(i, 1); else store.favorites.push(id);
    save(); refreshDuas(); rerenderKeepScroll();
  }
  function openReader(id, queueIds) {
    ui.readerIds = (queueIds && queueIds.length ? queueIds : [id]).slice();
    var ix = ui.readerIds.indexOf(id);
    ui.readerIndex = ix >= 0 ? ix : 0;
    ui.view = "reader"; ui.mode = "read"; ui.memLevel = 0; ui.memHints = {};
    render();
  }
  function closeReader() { ui.view = "main"; ui.mode = "read"; render(); }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action]");
    if (!t) return;
    var a = t.dataset.action, id = t.dataset.id ? Number(t.dataset.id) : null;
    switch (a) {
      case "backdrop": if (e.target === t) closeModal(); break;
      case "close-modal": closeModal(); break;
      case "tab": {
        var tab = t.dataset.tab || t.dataset.id;
        ui.tab = tab === "MORNING" || tab === "EVENING" ? tab : "LIBRARY";
        if (ui.tab !== "LIBRARY") ui.collection = null;
        ui.view = "main"; render();
        break;
      }
      case "open-collection": ui.tab = "LIBRARY"; ui.collection = t.dataset.id || "ALL"; ui.search = ""; ui.view = "main"; render(); break;
      case "close-collection": ui.collection = null; render(); break;
      case "clear-search": ui.search = ""; ui.focusSearch = true; render(); break;
      case "open-settings": ui.view = "settings"; render(); break;
      case "close-settings": ui.view = "main"; render(); break;
      case "add-dua": openAddEdit(null); break;
      case "edit-dua": openAddEdit(id); break;
      case "delete-dua": openDeleteConfirm(id); break;
      case "confirm-delete": {
        var isSeed = window.APP_DUAS.some(function (d) { return d.id === id; });
        if (isSeed) store.deleted.push(id);
        else store.custom = store.custom.filter(function (d) { return d.id !== id; });
        save(); refreshDuas(); closeModal();
        if (ui.view === "reader") { ui.readerIds = ui.readerIds.filter(function (x) { return x !== id; }); if (!ui.readerIds.length) { ui.view = "main"; } else if (ui.readerIndex >= ui.readerIds.length) ui.readerIndex = ui.readerIds.length - 1; }
        ui.mode = "read"; render(); showToast("Removed from your library");
        break;
      }
      case "preset-count": {
        var n = t.dataset.n;
        document.getElementById("f-count").value = n;
        document.querySelectorAll("#preset-row .chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.n === n ? "true" : "false"); });
        break;
      }
      case "open-reader": {
        var list;
        if (ui.view === "reader") break;
        if (ui.tab === "LIBRARY") list = filteredLibrary();
        else list = dues.filter(function (d) { return d.category === ui.tab; });
        openReader(id, list.map(function (d) { return d.id; }));
        break;
      }
      case "fav": toggleFav(id); break;
      case "count": increment(id, false); break;
      case "reader-count": if (id == null && currentReaderDua()) increment(currentReaderDua().id, true); else increment(currentReaderDua().id, true); break;
      case "reset": resetCount(id != null ? id : (currentReaderDua() && currentReaderDua().id)); break;
      case "reset-cat": {
        var cat = t.dataset.cat;
        dues.filter(function (d) { return d.category === cat; }).forEach(function (d) { store.counts[d.id] = 0; });
        save(); refreshDuas(); rerenderKeepScroll(); showToast("Today’s counters reset");
        break;
      }
      case "reset-all":
        dues.forEach(function (d) { store.counts[d.id] = 0; });
        save(); refreshDuas(); rerenderKeepScroll(); showToast("Today’s counters reset");
        break;
      case "restore-collection": {
        var had = store.deleted.length; store.deleted = [];
        save(); refreshDuas(); rerenderKeepScroll();
        showToast(had ? "Authentic Duas collection restored" : "Authentic collection is already in your library");
        break;
      }
      case "read-collection": {
        var list2 = filteredLibrary();
        var first = list2.find(function (d) { return !isDone(d); }) || list2[0];
        if (first) openReader(first.id, list2.map(function (d) { return d.id; }));
        break;
      }
      case "close-reader": closeReader(); break;
      case "reader-prev": if (ui.readerIndex > 0) { ui.readerIndex--; ui.memHints = {}; render(); } break;
      case "reader-next":
        if (ui.readerIndex + 1 < ui.readerIds.length) { ui.readerIndex++; ui.memHints = {}; render(); }
        else { closeReader(); showToast("MashaAllah · session complete"); }
        break;
      case "mode": ui.mode = t.dataset.mode; ui.memLevel = 0; ui.memHints = {}; render(); break;
      case "mode-read": ui.mode = "read"; render(); break;
      case "mem-hint": ui.memHints[t.dataset.i] = true; rerenderKeepScroll(); break;
      case "mem-reveal-all": ui.memLevel = 0; ui.memHints = {}; render(); break;
      case "mem-cycle": ui.memLevel = (ui.memLevel + 1) % 4; ui.memHints = {}; render(); break;
      case "mem-learned": {
        var cid = currentReaderDua().id, li = store.learned.indexOf(cid);
        if (li >= 0) store.learned.splice(li, 1); else store.learned.push(cid);
        save(); render(); break;
      }
      case "open-calendar": ui.calOffset = 0; ui.calSelected = todayKey(); openCalendar(); break;
      case "cal-prev": ui.calOffset--; openCalendar(); break;
      case "cal-next": if (ui.calOffset < 0) { ui.calOffset++; openCalendar(); } break;
      case "cal-day": ui.calSelected = t.dataset.key; openCalendar(); break;
      case "theme": prefs().themeMode = t.dataset.mode; save(); render(); break;
      case "toggle-morning-reminder": prefs().morningEnabled = !prefs().morningEnabled; save(); render(); break;
      case "toggle-evening-reminder": prefs().eveningEnabled = !prefs().eveningEnabled; save(); render(); break;
      case "toggle-translit": prefs().showTransliteration = !prefs().showTransliteration; save(); ui.preserveScroll = true; render(); break;
      case "toggle-translation": prefs().showTranslation = !prefs().showTranslation; save(); ui.preserveScroll = true; render(); break;
      case "toggle-haptics": prefs().hapticsEnabled = !prefs().hapticsEnabled; save(); ui.preserveScroll = true; render(); break;
      case "offset": {
        var vals = [-30, -15, 0, 15, 30, 60], morn = t.dataset.morning === "1", dir = Number(t.dataset.dir);
        var key = morn ? "morningOffset" : "eveningOffset";
        var ix2 = Math.max(0, vals.indexOf(prefs()[key]));
        ix2 = Math.min(vals.length - 1, Math.max(0, ix2 + dir));
        prefs()[key] = vals[ix2]; save(); ui.preserveScroll = true; render();
        break;
      }
      case "pick-time": openTimePicker(t.dataset.morning === "1"); break;
      case "confirm-time": {
        var morn2 = t.dataset.morning === "1";
        var h12 = Number(document.getElementById("tp-hour").value), mi = Number(document.getElementById("tp-min").value), ap2 = document.getElementById("tp-ap").value;
        var h24 = ap2 === "PM" ? (h12 % 12) + 12 : h12 % 12;
        if (morn2) { prefs().morningHour = h24; prefs().morningMinute = mi; prefs().morningEnabled = true; }
        else { prefs().eveningHour = h24; prefs().eveningMinute = mi; prefs().eveningEnabled = true; }
        save(); closeModal(); ui.preserveScroll = true; render();
        showToast((morn2 ? "Morning" : "Evening") + " reminder set · " + fmtTime(h24 * 60 + mi));
        break;
      }
      case "preview-notif": {
        var mn = t.dataset.morning === "1";
        showToast(mn ? "Morning Adhkaar · Begin your morning with calm remembrance and gratitude." : "Evening Adhkaar · Pause as evening arrives for quiet remembrance and peace.");
        break;
      }
    }
  });

  document.addEventListener("input", function (e) {
    var t = e.target.closest("[data-input]");
    if (!t) return;
    if (t.dataset.input === "search") {
      ui.search = t.value; ui.focusSearch = true; ui.preserveScroll = true; render();
    } else if (t.dataset.input === "arabic-scale") {
      prefs().arabicScale = parseFloat(t.value); save(); ui.preserveScroll = true; render();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (modalRoot.innerHTML) closeModal(); else if (ui.view === "reader") closeReader(); else if (ui.view === "settings") { ui.view = "main"; render(); } }
  });

  function tickClock() {
    var el = document.getElementById("status-time");
    if (el) { var d = new Date(), h = d.getHours() % 12 || 12; el.textContent = h + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes(); }
  }
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { if (prefs().themeMode === "SYSTEM") render(); });
  }

  tickClock(); setInterval(tickClock, 30000);
  render();
})();
