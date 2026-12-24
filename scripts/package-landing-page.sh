#!/usr/bin/env bash
# Package the landing page (and ONLY the landing page) into a standalone,
# downloadable backup folder + zip, so the website stays safe while the APK
# app (src/, android/) is edited again and again.
#
#   npm run package:landing        # from the repo root
#   bash scripts/package-landing-page.sh
#
# Output (git-ignored, safe to delete and regenerate):
#   landing-page-export/
#     dua-and-adhkaar-landing-page/   source + assets + built dist/
#     dua-and-adhkaar-landing-page.zip
#     MANIFEST.sha256                 checksum of every backed-up file
set -euo pipefail

cd "$(dirname "$0")/.."
LANDING="landing-page"
EXPORT="landing-page-export"
STAGE="$EXPORT/dua-and-adhkaar-landing-page"

if [ ! -d "$LANDING" ]; then
  echo "ERROR: $LANDING/ not found. Run this from the repository root." >&2
  exit 1
fi
if [ ! -f "$LANDING/package.json" ]; then
  echo "ERROR: $LANDING/package.json missing — landing page is not standalone." >&2
  exit 1
fi

echo "==> Building the landing page on its own (in $LANDING/)..."
if [ ! -d "$LANDING/node_modules" ]; then
  npm --prefix "$LANDING" ci
fi
npm --prefix "$LANDING" run build
test -f "$LANDING/dist/index.html" || { echo "ERROR: build produced no dist/index.html" >&2; exit 1; }

echo "==> Staging a clean copy (source + assets + built dist, no node_modules)..."
rm -rf "$EXPORT"
mkdir -p "$STAGE"
# Source + assets (everything tracked for the website), minus build junk.
tar --exclude=node_modules --exclude=dist -cf - "$LANDING" \
  | tar -xf - -C "$EXPORT"
mv "$EXPORT/$LANDING"/* "$STAGE"/ 2>/dev/null || true
mv "$EXPORT/$LANDING"/.[!.]* "$STAGE"/ 2>/dev/null || true
rmdir "$EXPORT/$LANDING"
# Ready-to-serve production build inside the backup.
cp -R "$LANDING/dist" "$STAGE/dist"

echo "==> Writing checksums..."
( cd "$STAGE" && find . -type f ! -name MANIFEST.sha256 -print0 \
    | sort -z | xargs -0 sha256sum ) > "$EXPORT/MANIFEST.sha256" 2>/dev/null \
  || ( cd "$STAGE" && find . -type f | sort | shasum -a 256 ) > "$EXPORT/MANIFEST.sha256"

echo "==> Zipping..."
ZIP="$EXPORT/dua-and-adhkaar-landing-page.zip"
if command -v zip >/dev/null 2>&1; then
  ( cd "$EXPORT" && zip -qr dua-and-adhkaar-landing-page.zip dua-and-adhkaar-landing-page )
elif command -v python3 >/dev/null 2>&1; then
  python3 - "$EXPORT" "$STAGE" <<'PY'
import shutil, sys, pathlib
export, stage = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
shutil.make_archive(str(export / "dua-and-adhkaar-landing-page"), "zip",
                    root_dir=export, base_dir=stage.name)
PY
else
  echo "No zip/python3 found — the unzipped folder in $EXPORT is the backup." >&2
  ZIP=""
fi

echo
echo "Landing page backup ready:"
echo "  Folder : $STAGE"
[ -n "${ZIP:-}" ] && echo "  Zip    : $ZIP"
echo "  Sums   : $EXPORT/MANIFEST.sha256"
echo "Keep that folder/.zip somewhere safe. It rebuilds on its own with:"
echo "  cd dua-and-adhkaar-landing-page && npm ci && npm run build"
