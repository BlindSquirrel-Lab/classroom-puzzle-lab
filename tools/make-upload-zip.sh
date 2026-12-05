#!/bin/sh
# Build the zip to upload to the website (Bluehost public_html).
#   - The puzzle app goes in a puzzles/ folder.
#   - home/index.html becomes the site's home page (index.html at the top).
# Usage: sh tools/make-upload-zip.sh [branch] [output.zip]
# Defaults: main, and site-upload.zip in the current folder.
# Then in cPanel File Manager: upload the zip to public_html and Extract it there.
set -e
BRANCH="${1:-main}"
OUT="${2:-site-upload.zip}"
TMP="$(mktemp -d)"
git archive --format=zip -o "$TMP/src.zip" "$BRANCH"
python3 - "$TMP/src.zip" "$OUT" <<'EOF'
import sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zout:
    for info in zin.infolist():
        name = info.filename
        if info.is_dir() or name.startswith("tools/"):
            continue
        if name == "home/index.html":
            zout.writestr("index.html", zin.read(name))
        elif name.startswith("home/"):
            continue
        else:
            zout.writestr("puzzles/" + name, zin.read(name))
print("Wrote", out)
EOF
rm -rf "$TMP"
