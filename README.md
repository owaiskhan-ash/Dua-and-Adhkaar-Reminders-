# Dua & Adhkaar — web build

A browser version of the **Dua & Adhkaar** Android app (`owaiskhan-ash/Dua-and-Adhkaar-Reminders-`):
morning and evening adhkaar, a searchable library of 141 authentic duas (27 Morning · 12 Evening · 62 Daily/General incl. After-Ṣalāh ·
40 Rabbana), a reader with Memorize mode, a tasbih ring, reading history and reminder
settings. Everything is stored on the device (localStorage, key `dua-app-preview-v1`, so progress from
the old browser preview carries over), and the complete dua collection is cached locally under
`dua-app-cache-v1`.

## Run

```bash
npm install
npm run dev            # local dev server for the app
npm run build          # one self-contained dist/index.html (CSS, JS, fonts, audio and splash video inlined)
npm run preview
npm run dev:landing    # preview the standalone landing page site (landing-page/)
npm run build:landing  # build the landing page site
npm run package:landing # download-safe backup: zips landing-page/ + built dist/ into landing-page-export/
```

## Landing page — kept safe & separate

The website lives **only** in [`landing-page/`](landing-page/README.md) — one
self-contained folder with all its assets and its own dependencies. It builds
and deploys entirely on its own (`cd landing-page && npm ci && npm run build`),
so APK work can never break it: edit `src/` + `android/` for app releases and
leave `landing-page/` untouched (the APK workflow ignores it, and a separate
workflow builds it only when it changes). To keep a safe copy, run
`npm run package:landing` and download the folder/zip it creates in
`landing-page-export/`.

See [`docs/STRUCTURE.md`](docs/STRUCTURE.md) for the folder layout and
[`docs/RELEASES.md`](docs/RELEASES.md) for APK download links.

## Live sites

- **Landing page** — https://daa.justsimpleapps.online/ (built by `vercel.json` from `landing-page/`; links only to the latest APK download; social share card at `/og-image.jpg`)
- **Web app** — https://daa.justsimpleapps.online/app/ (same Vercel project, built from the repo root and copied to `dist/app/index.html`; not linked from the landing page)

## Project layout

| Path | What it is |
|---|---|
| `src/App.tsx` → `src/DuaApp.tsx` | Shell: device store, navigation, reader session, toasts |
| `src/lib/` | Types, persistence, search, streaks, collections, asset imports |
| `src/components/` | Hero, streak card, dua card, library tiles, bottom navigation, icons |
| `src/screens/` | Remembrance (Morning/Evening), Library, Reader, Settings |
| `src/modals/Modals.tsx` | Add/edit sheet, delete confirm, history calendar, time picker |
| `src/data/seedDuas.ts` | 141 deduplicated authentic duas (`DuaSeedData.kt` + `RabbanaSeedData.kt` + `Daily-Essential-Duas.pdf` + Hisnul Muslim morning/evening & post-prayer adhkar) |
| `src/styles/app.css` | Layout, components and the light palette (light colours match the Android app) |
| `src/styles/dark.css` | The whole OLED dark theme: colours and dark-only rules |
| `src/styles/depth.css` | Raised surfaces, layered artwork, movement and effects |
| `src/lib/depth.ts`, `fx.ts` | Tilt and press engine; ripples and sparks |
| `src/lib/place.ts` | Returns a list to where it was when stepping back |
| `src/components/Diorama.tsx`, `src/styles/depth.css`, `src/assets/art/` | Both banners as full-bleed layered watercolour paintings, sunrise and night, with parallax planes |
| `src/screens/MemorizeScreen.tsx`, `src/styles/memorize.css` | Self-testing: word-sized covers, level slider, hold to peek, shuffle |
| `src/components/SplashScreen.tsx`, `src/styles/splash.css` | Brief logo splash over the mounting app; leaves when fonts and logo are ready (760ms floor, 1.8s cap) |
| `src/components/Tile.tsx`, `src/styles/library.css`, `src/assets/icons/` | Library cards: 14 soft-3D RGBA cutouts directly on the glass (one rounded surface per card), collection tint, progress ring, plus chapter filter chips |
| `src/components/BarGlass.tsx`, `src/components/RefractionFilter.tsx` | The liquid-glass material and its refraction filter, shared by the dock and the floating bars |
| `src/assets/logo.png` | The logo mark (soft-3D sage cradle holding a gold sphere), used in the header and in Settings |
| `src/styles/fonts.css`, `src/assets/fonts/` | Amiri, Lora and Plus Jakarta Sans, with their OFL licences |

## Layout rules

Every screen uses the same two columns, measured from either edge of the phone:

| Column | Distance | What sits on it |
|---|---|---|
| `--gutter` | 16 px | Cards, top bar, section headings |
| `--content` | 33 px | Everything inside a card, and the reader's bottom bar |

New UI should use these variables rather than one-off padding values.

The dock and the floating control bars (reader, memorize) are one material: a clear fill, light
running along the edge, and the same refraction where the browser can bend a backdrop. Their
displacement maps are redrawn when a bar resizes; everywhere else the frosted blur fallback is used.

## Dark theme (OLED)

Dark mode uses pure `#000000` for the page and every card, so those pixels are switched off on an OLED
screen. To keep it that way:

- Shadows cannot show on black, so cards get a thin border that is brighter at the top (`--rim-top`,
  `--rim-bottom`), as if lit from above. Avoid grey fills; only dialogs and the toast use a raised colour.
- Body text is a warm off-white (`--on-bg`), because pure white glares against pure black.
- Use `--primary-fill` for large filled areas; the brighter `--primary` is for text and icons.
- The banner layers have versions relit for black (`src/assets/art/*-dark.webp`), and
  `src/components/Emblem.tsx` draws the sunrise and moon tiles, whose painted versions sit on pale paper.

Measured on 18 screens at 412×915: 82% of pixels are off on average, and all text and icons meet
WCAG AA contrast. The Android app still uses its original dark colours.

## Depth and motion

What moves: the banner layers shift as the phone is tilted (or the mouse moves), cards lean towards a
finger and roll over the edges of the list, reader pages turn with a swipe, the counter is a bead that
presses down, and the app sinks back behind dialogs. The bottom bar is a floating dock: the selected
tab stretches into a capsule with its icon in a circle plus a name and short description ("Morning ·
2 of 9 read"), which unrolls with a spring while the icon pops and the whole dock settles with a soft
bounce. "3D Effects" in Settings turns it all off, and so
does the device's own reduced-motion setting.

To keep it smooth, stick to these rules when adding effects:

- Animate only `transform`, `translate`, `rotate`, `scale` and `opacity`. Never animate shadows, blur,
  size or position; those make the browser repaint every frame.
- Scroll effects use CSS scroll timelines, not scroll events. Browsers without them simply scroll normally.
- Ambient effects (stars, dust, lamp) run a few times and stop. After about 25 seconds an untouched
  screen draws no frames at all.
- Cards far off screen are skipped (`.slot`), and long lists mount in two steps.
- If a phone cannot hold about 42 frames per second in two scrolls in a row, `lib/depth.ts` switches to
  a lighter version (`<html data-fx="lite">`) for that visit.

`scripts/perf.cjs` measures this from browser traces with the processor slowed 4×. Longest freeze, before
and after the 3D work (ranges over several runs):

| Action | Before | After |
|---|---|---|
| Open "All Duas" (66 cards) | 240–273 ms | 44–83 ms |
| Open the calendar | 86–156 ms | 58–77 ms |
| Switch tabs | 90–121 ms | 62–65 ms |
| Open a dua | 46–81 ms | 53–98 ms |
| Frames on time while scrolling | 93–100% | 98–100% |

The main thread does work harder while scrolling than it did without effects (roughly 4 to 8 ms per frame
at this slowdown). These figures come from a desktop browser imitating a phone, not from a real device.

Tilt uses the motion sensor on Android, which needs https and the app open in its own tab. iPhones ask for
permission first, so tilt is left out there; everything else works.

## Less generic, more motion

What makes an interface read as generated rather than designed: every block the same size and shape,
copy that explains the interface to the user, gradients standing in for meaning, and motion that is
decorative instead of informative. Notes while working on those:

- **Copy** names the thing, never the gesture. "Tap to count", "Swipe to browse" and "Mark read" are
  now "4 left", "10× each" and "Read". One action label ("Read") works for both states of the counter
  because the icon carries the state.
- **Numbers tick over** when they change (hero progress, tasbih count, page number). A number that
  changes silently is the tell of a mock-up.
- **The card grows into the reader** (`src/screens/ReaderScreen.tsx`): the tapped card measures
  itself and the reader is animated out of it, with the stretch hidden under a short crossfade. This
  is the one transition that makes an app feel built rather than assembled.
- **The dock slides away** while you read down and returns on the first upward movement
  (`src/components/Dock.tsx`), instead of sitting on top of everything all day.
- **The colour behind the glass is held back** (`--ambient` at 82%): a full-page pastel wash is the
  first thing that reads as a default.
- **Icons are drawn for this app** (`src/components/GlassIcon.tsx`, `Icon.tsx`) rather than taken from
  an icon set's defaults: one material throughout, glass shapes with light on the edges.

- **Memorize is a flashcard, not a form.** Covers are as wide as the word under them, so the verse
  keeps its shape; tap one to look, hold Peek to lift them all, Shuffle to cover a different set.
  The level is a sliding control (None / Some / Half / All) instead of a button that cycles.
- **Library tiles come in three kinds** (artwork, plain, row) and each collection has its own colour
  and a ring that closes as you read, so the page is no longer ten identical boxes.
- **Two springs, used on purpose:** `--liquid` (about 6% overshoot) for large things such as the dock,
  `--bounce` (about 16%, one swing back) for small things a finger touches: lids, tiles, toggles.

Worth doing next, in rough order of how much they would change the impression:

1. **Break the uniform list.** One card per group should be the hero: the next unread dua at double
   height with the Arabic at 2× and the source in tabular figures. Everything else stays quiet.
2. **Make the Arabic the subject.** It is the content; at the moment it is a supporting line under a
   Latin title. Consider letting the first line of Arabic set the measure and moving the title under it.
3. **Scroll-linked hero.** As the list moves up, the banner should contract into a compact bar rather
   than simply scrolling away — one continuous object instead of two screens' worth of blocks.
4. **Drag the sheets down to dismiss**, with the app behind tilting back in step. It is the most
   noticed missing tactile detail on a phone.
5. **Exit animations** when a search filters a list, not only entrances.
6. **Real empty states**, drawn from the domain (a tasbih, a quiet arch) instead of a magnifier icon.
7. **One warm light source in the dark theme** (the sunrise) rather than an even glow on every card.

## Issues found in the original repo

Checked against `app-preview/` in headless Chromium, or by inspecting the files:

1. **White screen on a corrupt saved store.** A primitive such as `5` or `"hello"` in localStorage
   throws `Cannot create property 'prefs' on number '5'` before the first render.
2. **Search misses the app's own text.** `hamd` does not find `ḥamdu`.
3. **Search caret jumps to the end** on each keystroke, so the middle of a query cannot be edited.
4. **A new custom dua inherits a deleted one's favourite** (and counter), because ids are reused.
5. **Reader label reads "Morning ·"** for a custom dua without a tag.
6. **"Gentle Haptics" does nothing** — there is no `vibrate` call.
7. **"Swipe to browse" is shown but there is no swipe handling.**
8. **The bundled fonts are Latin-only.** `amiri.ttf` contains no Arabic characters, and the other two
   lack letters such as `ḥ`, `ā` and `ʿ`, so that text is drawn in whatever the device falls back to.
   The files in `app/src/main/res/font/` are byte-identical, so **the Android app is affected too**.

All eight are fixed in this web build. The Android sources are not part of this workspace and are
unchanged.

> An earlier version of this file also reported a reader auto-advance skip, an Escape-key problem,
> Memorize blanks that could not be revealed, and empty group headings. Re-testing showed all of those
> behave correctly in the original preview, so they have been removed.

## Tests

Three headless-Chromium scripts. All expect the build to be served on port 4173:

```bash
npm i --no-save playwright && npx playwright install chromium
npm run build
python3 -m http.server 4173 --directory dist &
node scripts/e2e.cjs        # behaviour, OLED dark mode, depth effects, 14 3D icons, zero duplicates: 155 checks
node scripts/ui-audit.cjs   # alignment, fonts in use, wrapping; screenshots in /tmp/ui/now
node scripts/perf.cjs       # smoothness: dropped frames, longest freeze, layout and paint work
```

`e2e.cjs` also audits the original preview when `<original repo>/app-preview` is served on port 4174,
and skips that part otherwise.

Last results: `e2e.cjs` 155 passed, 0 failed (`ORIGINAL_URL=none`); `ui-audit.cjs`
0 of 52 measured edges off their column (5 rows of two tiles level within 0 px).

## Limitations

- The Kotlin app was not compiled or run; there is no JDK or Android SDK here.
- Web reminders are saved preferences with an on-screen preview only; no system notifications.
- `dist/index.html` is about 4.2 MB (inlines fonts, the layered banner art, all 14 3D collection icons, the 40 Rabbana recitations, and the animated splash video).
