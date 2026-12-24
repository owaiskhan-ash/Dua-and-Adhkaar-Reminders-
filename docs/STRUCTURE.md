# Repository structure

Everything for the app, the marketing site, and the Android release lives in this one repository.

| Path | Contents |
|---|---|
| `src/` | The **Dua & Adhkaar** web/Android app (React + Vite, built to one self-contained `dist/index.html`) |
| `src/assets/audio/rabbana/` | 40 Arabic Rabbana recitations (`rabbana-01.mp3` … `rabbana-40.mp3`) |
| `src/assets/splash/` | `logo-animation.mp4` — the 2-second animated logo used by the app's splash screen |
| `src/components/` | UI components including `SplashScreen.tsx` (animated splash + load gate) |
| `src/data/seedDuas.ts` | 141 authentic duas |
| `src/lib/` | Domain logic, audio engine, persistence, types |
| `src/screens/` | Remembrance, Library, Reader, Memorize, Settings |
| `src/styles/` | Light/dark palettes, glass, depth, splash styles |
| `landing-page/` | **Standalone website — keep safe & separate.** Complete single-file marketing site with all its assets (art, screens, icons, fonts, logo, audio, `public/og-image.jpg`) and its own `package.json`/`package-lock.json` (`npm run dev:landing`, `npm run build:landing`, `npm run package:landing`); release links in its `src/config.ts`. APK edits go in `src/` + `android/` only — never here. See `landing-page/README.md` |
| `vercel.json` | Configures Vercel to build the landing page at `/` and copy the root app build to `/app/` on `daa.justsimpleapps.online` |
| `android/` | Capacitor Android project, native splash drawables, Gradle version config |
| `.github/workflows/build-apk.yml` | Builds, signs, and publishes the release APK on every push to `main` (ignores `landing-page/**`) |
| `.github/workflows/build-landing.yml` | Builds **only** `landing-page/` when it changes and uploads it as a downloadable artifact (APK changes never trigger it) |
| `scripts/` | Headless-Chromium behaviour, UI alignment, and performance checks; `package-landing-page.sh` exports a standalone, downloadable landing-page backup to `landing-page-export/` |
| `docs/` | Project docs: this file and `RELEASES.md` |

## Root config (kept at the root for Vite, TypeScript, and Capacitor)

`package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `capacitor.config.ts`, `.gitignore`, `README.md`.

## Where release APKs live

Signed APKs are published to the `apk-builds` branch under `releases/` so they don't bloat `main`.
See `docs/RELEASES.md` for download links and checksums.
