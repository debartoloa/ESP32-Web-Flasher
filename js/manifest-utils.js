/**
 * Pure utility functions for ESP32 family detection, offset parsing,
 * ESP Web Tools manifest.json parsing, and multi-file flash planning.
 * Compatible with both browser ES Modules and Node.js CLI tests.
 */

export const FAMILIES = {
  esp32: {
    label: "ESP32 Classico",
    chipFamily: "ESP32",
    bootloaderAddress: 0x1000,
    bootloaderHex: "0x1000",
    partitionLabel: "Layout 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    dir: "./firmware/esp32",
  },
  esp32s3: {
    label: "ESP32-S3",
    chipFamily: "ESP32-S3",
    bootloaderAddress: 0x0000,
    bootloaderHex: "0x0000",
    partitionLabel: "Layout 8MB/16MB Dual OTA",
    dir: "./firmware/esp32s3",
  },
  esp32c3: {
    label: "ESP32-C3",
    chipFamily: "ESP32-C3",
    bootloaderAddress: 0x0000,
    bootloaderHex: "0x0000",
    partitionLabel: "Layout 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    dir: "./firmware/esp32c3",
  },
  esp32s2: {
    label: "ESP32-S2",
    chipFamily: "ESP32-S2",
    bootloaderAddress: 0x1000,
    bootloaderHex: "0x1000",
    partitionLabel: "Layout 4MB (default): Dual OTA 1.28MB",
    dir: "./firmware/esp32s2",
  },
};

export function detectFamilyFromChip(chipName) {
  const upper = String(chipName || "").toUpperCase();
  if (upper.includes("ESP32-S3")) return "esp32s3";
  if (upper.includes("ESP32-C3")) return "esp32c3";
  if (upper.includes("ESP32-S2")) return "esp32s2";
  if (upper.includes("ESP32")) return "esp32";
  return null;
}

export function formatOffsetHex(offset) {
  if (!Number.isInteger(offset) || offset < 0) {
    throw new Error(`Offset non valido: ${offset}`);
  }
  return `0x${offset.toString(16).toUpperCase()}`;
}

export function parseOffset(input) {
  if (typeof input === "number") {
    if (!Number.isInteger(input) || input < 0) {
      throw new Error(`Offset numerico non valido: ${input}`);
    }
    return input;
  }

  if (typeof input !== "string") {
    throw new Error("Offset mancante o di tipo non valido.");
  }

  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Offset vuoto: inserisci un valore esadecimale (es. 0x10000) o decimale.");
  }

  let value;
  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    value = Number.parseInt(trimmed.slice(2), 16);
  } else if (/^\d+$/.test(trimmed)) {
    value = Number.parseInt(trimmed, 10);
  } else {
    throw new Error(`Formato offset non valido "${trimmed}". Usa 0x... (es. 0x8000) oppure un intero decimale.`);
  }

  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`Offset fuori intervallo: "${trimmed}".`);
  }
  return value;
}

export function getBasename(filePath) {
  const normalized = String(filePath || "").replace(/\\/g, "/");
  const idx = normalized.lastIndexOf("/");
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

export function isMergedBinaryFilename(filename) {
  return getBasename(filename).trim().toLowerCase().endsWith("_merged.bin");
}

export function getMergedBaseAddress(familyKey = "esp32s3") {
  const fam = FAMILIES[familyKey];
  if (fam && Number.isInteger(fam.bootloaderAddress)) {
    return fam.bootloaderAddress;
  }
  return 0x0;
}

export function resolveCustomSingleFilePlan({
  file = null,
  familyKey = "esp32s3",
  includeBaseParts = true,
  isFullImage = false,
}) {
  if (!file) {
    return { ready: false, items: [], isMerged: false, autoDetectedMerged: false, errors: ["Nessun file .bin personalizzato selezionato."] };
  }

  const fam = FAMILIES[familyKey] || FAMILIES.esp32s3;
  const autoDetectedMerged = isMergedBinaryFilename(file.name);
  const useMerged = autoDetectedMerged || isFullImage || !includeBaseParts;

  if (useMerged) {
    const address = getMergedBaseAddress(familyKey);
    const offsetHex = formatOffsetHex(address);
    return {
      ready: true,
      isMerged: true,
      autoDetectedMerged,
      errors: [],
      items: [
        {
          label: file.name,
          address,
          offsetHex,
          source: autoDetectedMerged ? "merged-auto" : "merged",
          file,
        },
      ],
    };
  }

  return {
    ready: true,
    isMerged: false,
    autoDetectedMerged: false,
    errors: [],
    items: [
      {
        label: `${familyKey}/bootloader.bin`,
        address: fam.bootloaderAddress,
        offsetHex: fam.bootloaderHex,
        source: "auto",
        url: `${fam.dir}/bootloader.bin`,
        file: null,
      },
      {
        label: `${familyKey}/partitions.bin`,
        address: 0x8000,
        offsetHex: "0x8000",
        source: "auto",
        url: `${fam.dir}/partitions.bin`,
        file: null,
      },
      {
        label: `${familyKey}/boot_app0.bin`,
        address: 0xe000,
        offsetHex: "0xE000",
        source: "auto",
        url: `${fam.dir}/boot_app0.bin`,
        file: null,
      },
      {
        label: file.name,
        address: 0x10000,
        offsetHex: "0x10000",
        source: "custom",
        file,
      },
    ],
  };
}

export function getDefaultMultiFileSlots(familyKey = "esp32s3") {
  const fam = FAMILIES[familyKey] || FAMILIES.esp32s3;
  return [
    {
      key: "bootloader",
      label: "bootloader.bin",
      offset: fam.bootloaderAddress,
      offsetText: fam.bootloaderHex,
      file: null,
      offsetEdited: false,
    },
    {
      key: "partitions",
      label: "partitions.bin",
      offset: 0x8000,
      offsetText: "0x8000",
      file: null,
      offsetEdited: false,
    },
    {
      key: "boot_app0",
      label: "boot_app0.bin",
      offset: 0xe000,
      offsetText: "0xE000",
      file: null,
      offsetEdited: false,
    },
    {
      key: "firmware",
      label: "firmware.bin",
      offset: 0x10000,
      offsetText: "0x10000",
      file: null,
      offsetEdited: false,
    },
  ];
}

export function parseEspWebToolsManifest(jsonOrText) {
  let raw = jsonOrText;
  if (typeof jsonOrText === "string") {
    try {
      raw = JSON.parse(jsonOrText);
    } catch (err) {
      throw new Error(`JSON manifest.json non valido: ${err.message}`);
    }
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Il manifest deve essere un oggetto JSON valido.");
  }

  if (!Array.isArray(raw.builds) || raw.builds.length === 0) {
    throw new Error('Campo "builds" mancante o vuoto nel manifest.json.');
  }

  const builds = raw.builds.map((build, buildIndex) => {
    if (!build || typeof build !== "object") {
      throw new Error(`Build #${buildIndex + 1} non valida nel manifest.`);
    }
    if (typeof build.chipFamily !== "string" || !build.chipFamily.trim()) {
      throw new Error(`Build #${buildIndex + 1}: campo "chipFamily" mancante.`);
    }
    if (!Array.isArray(build.parts) || build.parts.length === 0) {
      throw new Error(`Build "${build.chipFamily}": campo "parts" mancante o vuoto.`);
    }

    const parts = build.parts.map((part, partIndex) => {
      if (!part || typeof part !== "object") {
        throw new Error(`Build "${build.chipFamily}", part #${partIndex + 1} non valida.`);
      }
      if (typeof part.path !== "string" || !part.path.trim()) {
        throw new Error(`Build "${build.chipFamily}", part #${partIndex + 1}: campo "path" mancante.`);
      }
      const offset = parseOffset(part.offset);
      const path = part.path.trim();
      return {
        path,
        filename: getBasename(path),
        offset,
        offsetHex: formatOffsetHex(offset),
      };
    });

    const sortedParts = [...parts].sort((a, b) => a.offset - b.offset);
    validateNoDuplicateOffsets(
      sortedParts.map((p) => ({ label: p.filename, address: p.offset, offsetHex: p.offsetHex }))
    );

    return {
      chipFamily: build.chipFamily.trim(),
      parts: sortedParts,
    };
  });

  return {
    name: typeof raw.name === "string" ? raw.name.trim() : "Manifest Firmware",
    version: typeof raw.version === "string" ? raw.version.trim() : "",
    builds,
  };
}

export function selectManifestBuild(manifest, familyKey) {
  if (!manifest || !Array.isArray(manifest.builds) || manifest.builds.length === 0) {
    return { build: null, buildIndex: -1, matchedFamily: false };
  }

  const targetChip = (FAMILIES[familyKey]?.chipFamily || familyKey || "").toUpperCase();
  const matchedIndex = manifest.builds.findIndex(
    (b) => b.chipFamily.toUpperCase() === targetChip
  );

  if (matchedIndex >= 0) {
    return {
      build: manifest.builds[matchedIndex],
      buildIndex: matchedIndex,
      matchedFamily: true,
    };
  }

  return {
    build: manifest.builds[0],
    buildIndex: 0,
    matchedFamily: false,
  };
}

export function matchFilesToManifestParts(parts, files) {
  const fileList = Array.from(files || []).filter(Boolean);
  const used = new Set();
  const matched = [];
  const missing = [];

  for (const part of parts) {
    const targetRel = part.path.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase();
    const targetBase = part.filename.toLowerCase();

    let found = fileList.find((file) => {
      if (used.has(file)) return false;
      const rel = String(file.webkitRelativePath || "").replace(/\\/g, "/").toLowerCase();
      return rel && (rel === targetRel || rel.endsWith(`/${targetRel}`));
    });

    if (!found) {
      found = fileList.find(
        (file) => !used.has(file) && String(file.name || "").toLowerCase() === targetBase
      );
    }

    if (found) {
      used.add(found);
      matched.push({ ...part, file: found });
    } else {
      missing.push(part);
    }
  }

  const unmatchedFiles = fileList.filter((f) => !used.has(f));
  return { matched, missing, unmatchedFiles };
}

export function validateNoDuplicateOffsets(items) {
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item.address)) {
      const prev = seen.get(item.address);
      throw new Error(
        `Offset duplicato ${formatOffsetHex(item.address)} tra "${prev}" e "${item.label}".`
      );
    }
    seen.set(item.address, item.label);
  }
}

export function resolveMultiFilePlan({
  mergedEnabled = false,
  mergedFile = null,
  familyKey = "esp32s3",
  manifestBuild = null,
  manifestFiles = [],
  manualSlots = [],
}) {
  const errors = [];

  if (mergedEnabled) {
    if (!mergedFile) {
      errors.push("Seleziona un file unico completo (es. firmware_merged.bin).");
      return { ready: false, items: [], errors, sourceType: "merged" };
    }
    const address = getMergedBaseAddress(familyKey);
    const offsetHex = formatOffsetHex(address);
    return {
      ready: true,
      sourceType: "merged",
      items: [
        {
          label: mergedFile.name,
          address,
          offsetHex,
          source: "merged",
          file: mergedFile,
        },
      ],
      errors: [],
    };
  }

  if (manifestBuild) {
    const { matched, missing } = matchFilesToManifestParts(manifestBuild.parts, manifestFiles);
    if (missing.length > 0) {
      const missingNames = missing.map((p) => `${p.filename} (${p.offsetHex})`).join(", ");
      errors.push(`File mancanti dal manifest: ${missingNames}.`);
    }

    const items = manifestBuild.parts.map((part) => {
      const match = matched.find((m) => m.offset === part.offset && m.path === part.path);
      return {
        label: match ? match.file.name : part.filename,
        address: part.offset,
        offsetHex: part.offsetHex,
        source: "manifest",
        file: match ? match.file : null,
      };
    });

    try {
      validateNoDuplicateOffsets(items);
    } catch (err) {
      errors.push(err.message);
    }

    return {
      ready: errors.length === 0 && items.length > 0,
      sourceType: "manifest",
      items,
      errors,
    };
  }

  const selectedSlots = (manualSlots || []).filter((slot) => Boolean(slot.file));
  if (selectedSlots.length === 0) {
    errors.push(
      "Carica un manifest.json oppure seleziona almeno un file .bin negli slot manuali."
    );
    return { ready: false, items: [], errors, sourceType: "manual" };
  }

  const items = [];
  for (const slot of selectedSlots) {
    try {
      const address = parseOffset(slot.offsetText ?? slot.offset);
      items.push({
        label: slot.file.name,
        address,
        offsetHex: formatOffsetHex(address),
        source: "manual",
        file: slot.file,
      });
    } catch (err) {
      errors.push(`Slot ${slot.label}: ${err.message}`);
    }
  }

  items.sort((a, b) => a.address - b.address);
  try {
    validateNoDuplicateOffsets(items);
  } catch (err) {
    errors.push(err.message);
  }

  return {
    ready: errors.length === 0 && items.length > 0,
    sourceType: "manual",
    items,
    errors,
  };
}

export function computeUiDisabledStates({
  hasDevice = false,
  hasFirmware = false,
  isFlashing = false,
  isFullImage = false,
  customFile = null,
  mergedEnabled = false,
}) {
  const autoDetectedMerged = Boolean(customFile && isMergedBinaryFilename(customFile.name));
  const customBasePartsDisabled = autoDetectedMerged || Boolean(isFullImage);
  const customBasePartsReason = autoDetectedMerged
    ? "Non applicabile: rilevato file *_merged.bin"
    : isFullImage
      ? "Non applicabile con file unico merged.bin"
      : "";

  const multifileMergedDisabled = !mergedEnabled;
  const multifileMergedReason = multifileMergedDisabled
    ? 'Disabilitato: spunta "File unico completo"'
    : "";

  const multifilePartsDisabled = Boolean(mergedEnabled);
  const multifilePartsReason = multifilePartsDisabled
    ? "Non applicabile con file unico merged.bin"
    : "";

  let flashSectionDisabled = false;
  let flashSectionReason = "";
  if (isFlashing) {
    flashSectionDisabled = true;
    flashSectionReason = "Scrittura in corso...";
  } else if (!hasDevice) {
    flashSectionDisabled = true;
    flashSectionReason = "Connetti prima un ESP32 via USB (Step 1)";
  } else if (!hasFirmware) {
    flashSectionDisabled = true;
    flashSectionReason = "Seleziona prima un firmware valido (Step 2)";
  }

  return {
    customBaseParts: {
      disabled: customBasePartsDisabled,
      reason: customBasePartsReason,
    },
    multifileMerged: {
      disabled: multifileMergedDisabled,
      reason: multifileMergedReason,
    },
    multifileParts: {
      disabled: multifilePartsDisabled,
      reason: multifilePartsReason,
    },
    flashSection: {
      disabled: flashSectionDisabled,
      reason: flashSectionReason,
    },
  };
}
