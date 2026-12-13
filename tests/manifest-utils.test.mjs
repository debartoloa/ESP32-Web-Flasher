import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FAMILIES,
  computeUiDisabledStates,
  detectFamilyFromChip,
  formatOffsetHex,
  parseOffset,
  getDefaultMultiFileSlots,
  getMergedBaseAddress,
  isMergedBinaryFilename,
  parseEspWebToolsManifest,
  selectManifestBuild,
  matchFilesToManifestParts,
  resolveCustomSingleFilePlan,
  resolveMultiFilePlan,
} from "../js/manifest-utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

function makeFakeFile(name, size = 1024, webkitRelativePath = "") {
  return { name, size, webkitRelativePath };
}

test("parseOffset supports hex, decimal strings and numbers", () => {
  assert.equal(parseOffset("0x0"), 0);
  assert.equal(parseOffset("0x0000"), 0);
  assert.equal(parseOffset("0x1000"), 4096);
  assert.equal(parseOffset("0x8000"), 32768);
  assert.equal(parseOffset("0xe000"), 57344);
  assert.equal(parseOffset("0x10000"), 65536);
  assert.equal(parseOffset("32768"), 32768);
  assert.equal(parseOffset(0), 0);
  assert.equal(parseOffset(65536), 65536);
  assert.equal(formatOffsetHex(0), "0x0");
  assert.equal(formatOffsetHex(0xe000), "0xE000");

  assert.throws(() => parseOffset(""), /vuoto/i);
  assert.throws(() => parseOffset("-10"), /valido/i);
  assert.throws(() => parseOffset("0xZZ"), /valido/i);
  assert.throws(() => parseOffset(-1), /valido/i);
});

test("detectFamilyFromChip identifies supported ESP32 families", () => {
  assert.equal(detectFamilyFromChip("ESP32-S3 (QFN56)"), "esp32s3");
  assert.equal(detectFamilyFromChip("ESP32-C3 (revision v0.4)"), "esp32c3");
  assert.equal(detectFamilyFromChip("ESP32-S2"), "esp32s2");
  assert.equal(detectFamilyFromChip("ESP32-D0WDQ6-V3 (revision 3)"), "esp32");
  assert.equal(detectFamilyFromChip("RP2040"), null);
});

test("parseEspWebToolsManifest parses repository manifest.json and validates schema", () => {
  const manifestPath = path.join(repoRoot, "manifest.json");
  const raw = fs.readFileSync(manifestPath, "utf8");
  const parsed = parseEspWebToolsManifest(raw);

  assert.equal(parsed.builds.length, 1);
  assert.equal(parsed.builds[0].chipFamily, "ESP32-S3");
  assert.deepEqual(
    parsed.builds[0].parts.map((p) => p.offset),
    [0, 32768, 57344, 65536]
  );

  assert.throws(() => parseEspWebToolsManifest("not-json"), /JSON/i);
  assert.throws(() => parseEspWebToolsManifest({}), /builds/i);
  assert.throws(
    () =>
      parseEspWebToolsManifest({
        builds: [
          {
            chipFamily: "ESP32",
            parts: [
              { path: "a.bin", offset: 0x1000 },
              { path: "b.bin", offset: "0x1000" },
            ],
          },
        ],
      }),
    /duplicato/i
  );
});

test("selectManifestBuild matches target family and falls back cleanly", () => {
  const manifest = parseEspWebToolsManifest({
    name: "Multi Chip FW",
    builds: [
      {
        chipFamily: "ESP32",
        parts: [{ path: "esp32/bootloader.bin", offset: 0x1000 }],
      },
      {
        chipFamily: "ESP32-S3",
        parts: [{ path: "esp32s3/bootloader.bin", offset: 0x0 }],
      },
    ],
  });

  const s3 = selectManifestBuild(manifest, "esp32s3");
  assert.equal(s3.matchedFamily, true);
  assert.equal(s3.buildIndex, 1);
  assert.equal(s3.build.chipFamily, "ESP32-S3");

  const c3 = selectManifestBuild(manifest, "esp32c3");
  assert.equal(c3.matchedFamily, false);
  assert.equal(c3.buildIndex, 0);
});

test("matchFilesToManifestParts matches relative path first then basename", () => {
  const parts = [
    { path: "firmware/esp32/bootloader.bin", filename: "bootloader.bin", offset: 0x1000, offsetHex: "0x1000" },
    { path: "firmware/esp32/partitions.bin", filename: "partitions.bin", offset: 0x8000, offsetHex: "0x8000" },
    { path: "firmware/esp32/firmware.bin", filename: "firmware.bin", offset: 0x10000, offsetHex: "0x10000" },
  ];

  const result = matchFilesToManifestParts(parts, [
    makeFakeFile("bootloader.bin", 100, "dist/firmware/esp32/bootloader.bin"),
    makeFakeFile("partitions.bin", 100),
    makeFakeFile("extra.bin", 100),
  ]);

  assert.equal(result.matched.length, 2);
  assert.equal(result.missing.length, 1);
  assert.equal(result.missing[0].filename, "firmware.bin");
  assert.equal(result.unmatchedFiles.length, 1);
  assert.equal(result.unmatchedFiles[0].name, "extra.bin");
});

test("resolveMultiFilePlan supports merged binary at chip base offset", () => {
  const mergedFile = makeFakeFile("firmware_merged.bin", 1200000);

  const s3Plan = resolveMultiFilePlan({
    mergedEnabled: true,
    mergedFile,
    familyKey: "esp32s3",
  });
  assert.equal(s3Plan.ready, true);
  assert.equal(s3Plan.sourceType, "merged");
  assert.equal(s3Plan.items.length, 1);
  assert.equal(s3Plan.items[0].address, 0x0);
  assert.equal(s3Plan.items[0].offsetHex, "0x0");
  assert.equal(s3Plan.items[0].file, mergedFile);

  const c3Plan = resolveMultiFilePlan({
    mergedEnabled: true,
    mergedFile,
    familyKey: "esp32c3",
  });
  assert.equal(c3Plan.items[0].address, 0x0);

  const classicPlan = resolveMultiFilePlan({
    mergedEnabled: true,
    mergedFile,
    familyKey: "esp32",
  });
  assert.equal(classicPlan.items[0].address, 0x1000);
  assert.equal(classicPlan.items[0].offsetHex, "0x1000");

  const missingMerged = resolveMultiFilePlan({ mergedEnabled: true, mergedFile: null });
  assert.equal(missingMerged.ready, false);
  assert.equal(missingMerged.errors.length, 1);
});

test("isMergedBinaryFilename and resolveCustomSingleFilePlan avoid generic injection", () => {
  assert.equal(isMergedBinaryFilename("firmware_merged.bin"), true);
  assert.equal(isMergedBinaryFilename("APP_MERGED.BIN"), true);
  assert.equal(isMergedBinaryFilename("path/to/chronoring_merged.bin"), true);
  assert.equal(isMergedBinaryFilename("firmware.bin"), false);
  assert.equal(getMergedBaseAddress("esp32"), 0x1000);
  assert.equal(getMergedBaseAddress("esp32s2"), 0x1000);
  assert.equal(getMergedBaseAddress("esp32s3"), 0x0);
  assert.equal(getMergedBaseAddress("esp32c3"), 0x0);

  const mergedClassic = resolveCustomSingleFilePlan({
    file: makeFakeFile("project_merged.bin"),
    familyKey: "esp32",
    includeBaseParts: true,
    isFullImage: false,
  });
  assert.equal(mergedClassic.isMerged, true);
  assert.equal(mergedClassic.autoDetectedMerged, true);
  assert.equal(mergedClassic.items.length, 1);
  assert.equal(mergedClassic.items[0].address, 0x1000);
  assert.equal(mergedClassic.items[0].offsetHex, "0x1000");

  const mergedS3 = resolveCustomSingleFilePlan({
    file: makeFakeFile("project_merged.bin"),
    familyKey: "esp32s3",
    includeBaseParts: true,
    isFullImage: false,
  });
  assert.equal(mergedS3.items.length, 1);
  assert.equal(mergedS3.items[0].address, 0x0);

  const fullFlag = resolveCustomSingleFilePlan({
    file: makeFakeFile("custom_full.bin"),
    familyKey: "esp32c3",
    includeBaseParts: true,
    isFullImage: true,
  });
  assert.equal(fullFlag.isMerged, true);
  assert.equal(fullFlag.autoDetectedMerged, false);
  assert.equal(fullFlag.items[0].address, 0x0);

  const standardApp = resolveCustomSingleFilePlan({
    file: makeFakeFile("firmware.bin"),
    familyKey: "esp32",
    includeBaseParts: true,
    isFullImage: false,
  });
  assert.equal(standardApp.isMerged, false);
  assert.equal(standardApp.items.length, 4);
  assert.equal(standardApp.items[0].address, 0x1000);
  assert.equal(standardApp.items[3].address, 0x10000);
});

test("resolveMultiFilePlan uses manifest files strictly without internal substitutions", () => {
  const manifest = parseEspWebToolsManifest({
    name: "Custom App",
    builds: [
      {
        chipFamily: "ESP32",
        parts: [
          { path: "bootloader.bin", offset: "0x1000" },
          { path: "partitions.bin", offset: "0x8000" },
          { path: "boot_app0.bin", offset: "0xe000" },
          { path: "firmware.bin", offset: "0x10000" },
        ],
      },
    ],
  });

  const incomplete = resolveMultiFilePlan({
    manifestBuild: manifest.builds[0],
    manifestFiles: [makeFakeFile("firmware.bin")],
  });
  assert.equal(incomplete.ready, false);
  assert.match(incomplete.errors[0], /bootloader\.bin/);

  const completeFiles = [
    makeFakeFile("bootloader.bin"),
    makeFakeFile("partitions.bin"),
    makeFakeFile("boot_app0.bin"),
    makeFakeFile("firmware.bin"),
  ];
  const complete = resolveMultiFilePlan({
    manifestBuild: manifest.builds[0],
    manifestFiles: completeFiles,
  });
  assert.equal(complete.ready, true);
  assert.equal(complete.items.length, 4);
  assert.deepEqual(
    complete.items.map((i) => [i.label, i.offsetHex, i.source]),
    [
      ["bootloader.bin", "0x1000", "manifest"],
      ["partitions.bin", "0x8000", "manifest"],
      ["boot_app0.bin", "0xE000", "manifest"],
      ["firmware.bin", "0x10000", "manifest"],
    ]
  );
  assert.ok(complete.items.every((i) => i.file !== null));
});

test("resolveMultiFilePlan handles manual slots with configurable offsets and rejects duplicates", () => {
  const slots = getDefaultMultiFileSlots("esp32");
  assert.equal(slots[0].offset, 0x1000);
  assert.equal(slots[1].offset, 0x8000);
  assert.equal(slots[2].offset, 0xe000);
  assert.equal(slots[3].offset, 0x10000);

  slots[0].file = makeFakeFile("my_boot.bin");
  slots[1].file = makeFakeFile("my_parts.bin");
  slots[2].file = makeFakeFile("my_boot_app0.bin");
  slots[3].file = makeFakeFile("my_app.bin");
  slots[0].offsetText = "0x0";

  const plan = resolveMultiFilePlan({ manualSlots: slots });
  assert.equal(plan.ready, true);
  assert.equal(plan.sourceType, "manual");
  assert.equal(plan.items.length, 4);
  assert.deepEqual(
    plan.items.map((i) => [i.label, i.address]),
    [
      ["my_boot.bin", 0x0],
      ["my_parts.bin", 0x8000],
      ["my_boot_app0.bin", 0xe000],
      ["my_app.bin", 0x10000],
    ]
  );

  // Duplicate offset must fail validation
  slots[1].offsetText = "0x10000";
  const dup = resolveMultiFilePlan({ manualSlots: slots });
  assert.equal(dup.ready, false);
  assert.match(dup.errors[0], /duplicato/i);
});

test("computeUiDisabledStates enforces mutual exclusion and prerequisite gating", () => {
  // Initial default state: no device connected, merged disabled, full image disabled
  const initial = computeUiDisabledStates({
    hasDevice: false,
    hasFirmware: true,
    isFlashing: false,
    isFullImage: false,
    customFile: null,
    mergedEnabled: false,
  });
  assert.equal(initial.customBaseParts.disabled, false);
  assert.equal(initial.multifileMerged.disabled, true);
  assert.match(initial.multifileMerged.reason, /File unico completo/i);
  assert.equal(initial.multifileParts.disabled, false);
  assert.equal(initial.flashSection.disabled, true);
  assert.match(initial.flashSection.reason, /Connetti prima/i);

  // Case A: merged mode enabled -> parts/offsets disabled, merged active
  const caseA = computeUiDisabledStates({
    hasDevice: true,
    hasFirmware: true,
    isFlashing: false,
    isFullImage: true,
    customFile: null,
    mergedEnabled: true,
  });
  assert.equal(caseA.customBaseParts.disabled, true);
  assert.match(caseA.customBaseParts.reason, /merged\.bin/i);
  assert.equal(caseA.multifileMerged.disabled, false);
  assert.equal(caseA.multifileParts.disabled, true);
  assert.match(caseA.multifileParts.reason, /merged\.bin/i);
  assert.equal(caseA.flashSection.disabled, false);

  // Auto-detected *_merged.bin disables custom base parts even if isFullImage is false
  const autoMerged = computeUiDisabledStates({
    hasDevice: true,
    hasFirmware: false,
    isFlashing: false,
    isFullImage: false,
    customFile: makeFakeFile("chronoring_merged.bin"),
    mergedEnabled: false,
  });
  assert.equal(autoMerged.customBaseParts.disabled, true);
  assert.match(autoMerged.customBaseParts.reason, /_merged\.bin/i);
  assert.equal(autoMerged.flashSection.disabled, true);
  assert.match(autoMerged.flashSection.reason, /firmware valido/i);
});

test("repository firmware directories contain all 4 binaries for each family", () => {
  const expectedFiles = ["bootloader.bin", "partitions.bin", "boot_app0.bin", "firmware.bin"];
  for (const key of Object.keys(FAMILIES)) {
    const dirPath = path.join(repoRoot, "firmware", key);
    assert.ok(fs.existsSync(dirPath), `Missing directory: ${dirPath}`);
    for (const file of expectedFiles) {
      const fullPath = path.join(dirPath, file);
      assert.ok(fs.existsSync(fullPath), `Missing binary: ${fullPath}`);
      assert.ok(fs.statSync(fullPath).size > 0, `Empty binary: ${fullPath}`);
    }
  }
});
