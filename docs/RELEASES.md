# Releases

Signed release APKs are built by `.github/workflows/build-apk.yml` on every push to `main` and
published to the `apk-builds` branch under `releases/`. GitHub tags mark each release.

| Version | versionCode | APK | Notes |
|---|---|---|---|
| **4.0.0** | 5 | [dua-and-adhkaar-v4.0.0.apk](https://github.com/owaiskhan-ash/Dua-and-Adhkaar-Reminders-/raw/apk-builds/releases/dua-and-adhkaar-v4.0.0.apk) | Animated logo splash screen; 7.5 MB; SHA-256 `31981aec79111be916fc8618b62d7f3a05254a61a3c38e6ed9d798db997e380c` |
| 3.0.0 | 4 | [dua-and-adhkaar-v3.0.0.apk](https://github.com/owaiskhan-ash/Dua-and-Adhkaar-Reminders-/raw/apk-builds/releases/dua-and-adhkaar-v3.0.0.apk) | 40 Rabbana Arabic recitations, stereo + soft hall option, reader dock play button, Memorize mode, full local dua cache |
| 2.0.0 | 3 | [dua-and-adhkaar-v2.0.0.apk](https://github.com/owaiskhan-ash/Dua-and-Adhkaar-Reminders-/raw/apk-builds/releases/dua-and-adhkaar-v2.0.0.apk) | Signed release build |
| 1.0.1 | 2 | [dua-and-adhkaar-v1.0.1.apk](https://github.com/owaiskhan-ash/Dua-and-Adhkaar-Reminders-/raw/apk-builds/releases/dua-and-adhkaar-v1.0.1.apk) | Signed release build |
| 1.0.0 | 1 | [dua-and-adhkaar-v1.0.0.apk](https://github.com/owaiskhan-ash/Dua-and-Adhkaar-Reminders-/raw/apk-builds/releases/dua-and-adhkaar-v1.0.0.apk) | First signed release |

## Signing note

The CI workflow currently generates an ephemeral keystore on each run (`alias dua-adhkaar`,
store/key password `android`). To keep app upgrades signed with the same key across releases,
persist the keystore as a GitHub secret and have the workflow read it instead of regenerating it.
