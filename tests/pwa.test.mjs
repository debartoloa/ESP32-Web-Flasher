import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const EXPECTED_VERSION = "1.5.1";
const EXPECTED_GH_PAGES_SCOPE = "/ESP32-Web-Flasher/";

test("manifest.json is valid JSON, isolated for GitHub Pages, and uses only real PNG icons", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "manifest.json"), "utf8")
  );

  assert.equal(manifest.id, EXPECTED_GH_PAGES_SCOPE);
  assert.equal(manifest.start_url, EXPECTED_GH_PAGES_SCOPE);
  assert.equal(manifest.scope, EXPECTED_GH_PAGES_SCOPE);
  assert.equal(manifest.display, "standalone");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);

  const seenPurposes = new Set();
  for (const icon of manifest.icons) {
    assert.equal(icon.type, "image/png", `Icon must be PNG: ${icon.src}`);
    assert.ok(!icon.src.toLowerCase().endsWith(".svg"), `SVG forbidden: ${icon.src}`);
    assert.ok(
      icon.purpose === "any" || icon.purpose === "maskable",
      `Icon purpose must be separate "any" or "maskable", got "${icon.purpose}"`
    );
    seenPurposes.add(`${icon.sizes}:${icon.purpose}`);
    const fullPath = path.resolve(repoRoot, icon.src);
    assert.ok(fs.existsSync(fullPath), `Missing icon file: ${icon.src}`);
    assert.ok(fs.statSync(fullPath).size > 0, `Empty icon file: ${icon.src}`);
  }

  assert.ok(seenPurposes.has("192x192:any"));
  assert.ok(seenPurposes.has("192x192:maskable"));
  assert.ok(seenPurposes.has("512x512:any"));
  assert.ok(seenPurposes.has("512x512:maskable"));

  assert.ok(Array.isArray(manifest.screenshots) && manifest.screenshots.length >= 2);
  for (const shot of manifest.screenshots) {
    const fullPath = path.resolve(repoRoot, shot.src);
    assert.ok(fs.existsSync(fullPath), `Missing screenshot: ${shot.src}`);
  }
});

test("index.html includes installability meta tags, Base64 apple-touch-icon, manifest and versioned assets", () => {
  const html = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");

  assert.match(html, /<link\s+rel="manifest"\s+href="\.\/manifest\.json">/);
  assert.match(html, /<meta\s+name="mobile-web-app-capable"\s+content="yes">/);
  assert.match(html, /<meta\s+name="apple-mobile-web-app-capable"\s+content="yes">/);
  assert.match(html, /<meta\s+name="apple-mobile-web-app-status-bar-style"\s+content="black">/);
  assert.doesNotMatch(html, /black-translucent/);
  assert.match(
    html,
    /<link\s+rel="apple-touch-icon"\s+sizes="180x180"\s+href="data:image\/png;base64,[A-Za-z0-9+/=]+">/
  );
  assert.match(html, new RegExp(`style\\.css\\?v=${EXPECTED_VERSION.replace(/\./g, "\\.")}`));
  assert.match(html, new RegExp(`app\\.js\\?v=${EXPECTED_VERSION.replace(/\./g, "\\.")}`));
  assert.match(html, new RegExp(`v${EXPECTED_VERSION.replace(/\./g, "\\.")}`));
  assert.match(html, /id="btn-install-app"/);
});

test("sw.js aligns CACHE_NAME and precaches PNG icons", () => {
  const sw = fs.readFileSync(path.join(repoRoot, "sw.js"), "utf8");
  assert.match(sw, new RegExp(`esp32-flasher-v${EXPECTED_VERSION.replace(/\./g, "\\.")}`));
  assert.match(sw, /assets\/icons\/icon-192\.png/);
  assert.match(sw, /assets\/icons\/icon-512\.png/);
  assert.match(sw, /event\.request\.method\s*!==\s*"GET"/);
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
});

test("js/app.js registers SW with relative scope, logs failures, and handles install flow", () => {
  const appJs = fs.readFileSync(path.join(repoRoot, "js", "app.js"), "utf8");
  assert.match(appJs, new RegExp(`APP_VERSION\\s*=\\s*"${EXPECTED_VERSION.replace(/\./g, "\\.")}"`));
  assert.match(appJs, /\.register\("\.\/sw\.js",\s*\{\s*scope:\s*"\.\/"\s*\}\)/);
  assert.match(appJs, /console\.warn\("SW registration failed:",\s*err\)/);
  assert.doesNotMatch(appJs, /\.register\([^)]+\)\s*\.catch\(\(\)\s*=>\s*\{\s*\}\)/);
  assert.match(appJs, /beforeinstallprompt/);
  assert.match(appJs, /appinstalled/);
  assert.match(appJs, /display-mode:\s*standalone/);
  assert.match(appJs, /navigator\.standalone/);
});

test("assetlinks.json exists and is valid JSON", () => {
  const assetLinks = JSON.parse(
    fs.readFileSync(path.join(repoRoot, ".well-known", "assetlinks.json"), "utf8").replace(/^\uFEFF/, "")
  );
  assert.ok(Array.isArray(assetLinks));
});
