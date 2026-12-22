# Dua & Adhkaar — App Preview (browser viewport)

An interactive browser preview of the **Android app** (not the `public/` landing page),
so UI changes can be reviewed instantly in the Arena live preview port.

The Android APK itself needs Android Studio / an emulator (no Java/Android SDK in the
sandbox), so this preview mirrors the built app 1:1 in HTML/CSS/JS:

| Preview | Kotlin source of truth |
|---|---|
| Morning / Evening tabs, hero banner, streak card, grouped dua cards + tasbih counters | `RemembranceListScreens.kt`, `UiComponents.kt`, `StreakOverviewCard.kt` |
| Library hub (**bento**: wide Morning/Clothing/All Duas, tall Evening beside Night & Sleep + Daily stack, paired Home/Protection & Praise/Favorites), search, collections (Rabbana's, Night & Sleep, Daily, Home, Protection, Clothing, Praise, Favorites, All), collection detail | `LibraryScreen.kt` |
| Reader: Arabic box, transliteration/translation toggles, source card, counter ring with auto-advance, Focus & Memorize modes | `DuaReaderScreen.kt`, `ReadingModes.kt` |
| Settings: Light/Dark/System, Fajr/Maghrib reminders + offsets + time picker, Arabic size slider, cache stats | `SettingsScreen.kt` |
| Add/Edit dua sheet, delete confirm, reading-history calendar | `DuaDialogs.kt`, `StreakOverviewCard.kt` |
| Colours | `ui/theme/Color.kt` (exact light/dark values as CSS variables in `styles.css`) |
| Fonts / images | `res/font/*.ttf`, `res/drawable/img_*` (copied into `assets/`) |
| Data (66 duas: 9 Morning · 7 Evening · 10 General · 40 Rabbana) | `data.js`, generated from `DuaSeedData.kt` + `RabbanaSeedData.kt` — regenerate if seed data changes |

Counters, favorites, preferences, custom duas and history persist in `localStorage`
(`dua-app-preview-v1`), mirroring the app's Room/DataStore behaviour.

## Run locally

```bash
python3 -m http.server 8000 --bind 0.0.0.0 --directory app-preview
# open http://localhost:8000
```

## Making UI changes

Edit `app-preview/index.html`, `styles.css`, or `app.js` and the Arena preview
reloads the change. Port the same change back to the Kotlin file in the table
above so the shipped Android app matches the preview.
