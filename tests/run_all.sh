#!/usr/bin/env bash
set -euo pipefail

# ESP32 OTA Web Flasher - CLI Test Runner (v1.5.1)
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> [1/3] Validazione JSON (manifest.json, .well-known/assetlinks.json, firmware/esp-web-tools-manifest.json)"
node -e '
const fs = require("fs");
for (const file of ["manifest.json", ".well-known/assetlinks.json", "firmware/esp-web-tools-manifest.json"]) {
  const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  JSON.parse(raw);
  console.log("  OK:", file);
}
'

echo "==> [2/3] Verifica sintassi JavaScript (sw.js, js/*.js)"
node --check sw.js
node --check js/app.js
node --check js/i18n.js
node --check js/manifest-utils.js

echo "==> [3/3] Esecuzione test CLI (tests/*.test.mjs)"
node --test tests/manifest-utils.test.mjs tests/i18n.test.mjs tests/pwa.test.mjs

echo "==> Tutti i test v1.5.1 completati con successo."
