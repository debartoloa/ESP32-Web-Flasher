import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  TRANSLATIONS,
  normalizeLangCode,
  detectInitialLanguage,
  setLanguage,
  t,
} from "../js/i18n.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

test("all supported languages have identical non-empty translation keys", () => {
  const baseKeys = Object.keys(TRANSLATIONS[DEFAULT_LANG]).sort();
  assert.ok(baseKeys.length > 40, "Expected rich translation dictionary");

  for (const lang of SUPPORTED_LANGS) {
    assert.ok(TRANSLATIONS[lang], `Missing dictionary for "${lang}"`);
    const langKeys = Object.keys(TRANSLATIONS[lang]).sort();
    assert.deepEqual(
      langKeys,
      baseKeys,
      `Key mismatch between "${DEFAULT_LANG}" and "${lang}"`
    );
    for (const key of langKeys) {
      assert.equal(typeof TRANSLATIONS[lang][key], "string", `Key "${key}" in "${lang}" must be a string`);
      assert.ok(
        TRANSLATIONS[lang][key].trim().length > 0,
        `Key "${key}" in "${lang}" must not be empty`
      );
    }
  }
});

test("normalizeLangCode and detectInitialLanguage follow required priority", () => {
  assert.equal(normalizeLangCode("it-IT"), "it");
  assert.equal(normalizeLangCode("EN_US"), "en");
  assert.equal(normalizeLangCode("es-MX"), "es");
  assert.equal(normalizeLangCode("fr-CA"), "fr");
  assert.equal(normalizeLangCode("de-AT"), "de");
  assert.equal(normalizeLangCode("ja-JP"), null);
  assert.equal(normalizeLangCode(""), null);

  // 1. Saved user preference wins over browser language
  assert.equal(
    detectInitialLanguage({
      savedLang: "de",
      browserLanguages: ["it-IT", "en-US"],
      browserLanguage: "fr-FR",
    }),
    "de"
  );

  // 2. Invalid saved lang falls through to navigator.languages
  assert.equal(
    detectInitialLanguage({
      savedLang: "xx",
      browserLanguages: ["pt-BR", "es-ES"],
      browserLanguage: "it-IT",
    }),
    "es"
  );

  // 3. Falls back to navigator.language if navigator.languages has no match
  assert.equal(
    detectInitialLanguage({
      savedLang: null,
      browserLanguages: ["ja-JP"],
      browserLanguage: "fr-FR",
    }),
    "fr"
  );

  // 4. Unsupported browser language defaults to English ("en")
  assert.equal(
    detectInitialLanguage({
      savedLang: null,
      browserLanguages: ["ja-JP", "zh-CN"],
      browserLanguage: "ru-RU",
    }),
    "en"
  );
});

test("t() interpolates parameters and falls back cleanly", () => {
  setLanguage("it", { persist: false });
  assert.equal(
    t("step1.connected", { chip: "ESP32-S3" }),
    "Connesso: ESP32-S3"
  );
  setLanguage("en", { persist: false });
  assert.equal(
    t("step1.connected", { chip: "ESP32-C3" }),
    "Connected: ESP32-C3"
  );
  assert.equal(t("step1.connected", { chip: "ESP32" }, "de"), "Verbunden: ESP32");
  assert.equal(t("step1.connected", { chip: "ESP32" }, "es"), "Conectado: ESP32");
  assert.equal(t("step1.connected", { chip: "ESP32" }, "fr"), "Connecté : ESP32");
  assert.equal(t("nonexistent.key"), "nonexistent.key");
});

test("every data-i18n* attribute in index.html exists in all language dictionaries", () => {
  const html = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
  const regex = /data-i18n(?:-(?:html|placeholder|title|aria-label))?="([^"]+)"/g;
  const keys = new Set();
  let match;
  while ((match = regex.exec(html)) !== null) {
    keys.add(match[1]);
  }

  assert.ok(keys.size > 15, "Expected data-i18n attributes in index.html");

  for (const key of keys) {
    for (const lang of SUPPORTED_LANGS) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(TRANSLATIONS[lang], key),
        `index.html references missing key "${key}" in language "${lang}"`
      );
    }
  }
});
