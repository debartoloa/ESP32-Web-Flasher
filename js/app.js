import { Transport, ESPLoader } from "https://unpkg.com/esptool-js/bundle.js";
import {
  FAMILIES,
  computeUiDisabledStates,
  detectFamilyFromChip,
  formatOffsetHex,
  getDefaultMultiFileSlots,
  getMergedBaseAddress,
  isMergedBinaryFilename,
  parseEspWebToolsManifest,
  selectManifestBuild,
  matchFilesToManifestParts,
  resolveCustomSingleFilePlan,
  resolveMultiFilePlan,
} from "./manifest-utils.js";

const state = {
  port: null,
  transport: null,
  esploader: null,
  chipName: null,
  family: "esp32s3",
  fwMode: "base", // "base" | "custom" | "multifile"
  customFile: null,
  mergedEnabled: false,
  mergedFile: null,
  manifest: null,
  manifestBuildIndex: 0,
  manifestFiles: [],
  manifestError: null,
  manualSlots: getDefaultMultiFileSlots("esp32s3"),
  isFlashing: false,
};

const el = {
  serialBadge: document.getElementById("serial-badge"),
  unsupportedBanner: document.getElementById("unsupported-banner"),
  card1: document.getElementById("card-step-1"),
  card2: document.getElementById("card-step-2"),
  card3: document.getElementById("card-step-3"),
  btnConnect: document.getElementById("btn-connect"),
  btnDisconnect: document.getElementById("btn-disconnect"),
  deviceStatus: document.getElementById("device-status"),
  familySelect: document.getElementById("family-select"),
  targetFamilyLabel: document.getElementById("target-family-label"),
  tabBase: document.getElementById("tab-base"),
  tabCustom: document.getElementById("tab-custom"),
  tabMultifile: document.getElementById("tab-multifile"),
  panelBase: document.getElementById("panel-base"),
  panelCustom: document.getElementById("panel-custom"),
  panelMultifile: document.getElementById("panel-multifile"),
  customBinInput: document.getElementById("custom-bin-input"),
  customFileLabel: document.getElementById("custom-file-label"),
  chkFullImage: document.getElementById("chk-full-image"),
  sectionBaseParts: document.getElementById("section-base-parts"),
  badgeBaseParts: document.getElementById("badge-base-parts"),
  rowIncludeBaseParts: document.getElementById("row-include-base-parts"),
  chkIncludeBaseParts: document.getElementById("chk-include-base-parts"),
  partitionLayoutNote: document.getElementById("partition-layout-note"),
  layoutNoteTitle: document.getElementById("layout-note-title"),
  layoutNoteDetail: document.getElementById("layout-note-detail"),
  chkMergedBin: document.getElementById("chk-merged-bin"),
  mergedBinSection: document.getElementById("merged-bin-section"),
  badgeMergedSection: document.getElementById("badge-merged-section"),
  mergedDropZone: document.getElementById("merged-drop-zone"),
  mergedBinInput: document.getElementById("merged-bin-input"),
  mergedFileLabel: document.getElementById("merged-file-label"),
  multifilePartsSection: document.getElementById("multifile-parts-section"),
  badgeMultifileParts: document.getElementById("badge-multifile-parts"),
  manifestDropZone: document.getElementById("manifest-drop-zone"),
  manifestFilesInput: document.getElementById("manifest-files-input"),
  manifestDropLabel: document.getElementById("manifest-drop-label"),
  manifestBuildWrap: document.getElementById("manifest-build-wrap"),
  manifestBuildSelect: document.getElementById("manifest-build-select"),
  manualSlotsList: document.getElementById("manual-slots-list"),
  btnResetMultifile: document.getElementById("btn-reset-multifile"),
  multifileStatus: document.getElementById("multifile-status"),
  multifileStatusTitle: document.getElementById("multifile-status-title"),
  multifileStatusDetail: document.getElementById("multifile-status-detail"),
  flashControlsSection: document.getElementById("flash-controls-section"),
  badgeFlashSection: document.getElementById("badge-flash-section"),
  chkEraseAll: document.getElementById("chk-erase-all"),
  btnFlash: document.getElementById("btn-flash"),
  progressArea: document.getElementById("progress-area"),
  progressFill: document.getElementById("progress-fill"),
  progressText: document.getElementById("progress-text"),
  terminal: document.getElementById("terminal"),
  btnClearLog: document.getElementById("btn-clear-log"),
  partsPreview: document.getElementById("parts-preview"),
};

const logger = {
  clean() {
    el.terminal.textContent = "";
  },
  writeLine(data) {
    el.terminal.textContent += `${data}\n`;
    el.terminal.scrollTop = el.terminal.scrollHeight;
  },
  write(data) {
    el.terminal.textContent += data;
    el.terminal.scrollTop = el.terminal.scrollHeight;
  },
};

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getActiveManifestBuild() {
  if (!state.manifest || !Array.isArray(state.manifest.builds)) return null;
  return state.manifest.builds[state.manifestBuildIndex] || null;
}

function getCurrentMultiFilePlan() {
  return resolveMultiFilePlan({
    mergedEnabled: state.mergedEnabled,
    mergedFile: state.mergedFile,
    familyKey: state.family,
    manifestBuild: getActiveManifestBuild(),
    manifestFiles: state.manifestFiles,
    manualSlots: state.manualSlots,
  });
}

async function fetchBinaryUint8(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Impossibile scaricare ${url} (HTTP ${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

function setMultifileStatus(title, detail, variant = "muted") {
  el.multifileStatusTitle.textContent = title;
  el.multifileStatusDetail.textContent = detail;
  el.multifileStatus.classList.remove("layout-note-muted", "layout-note-error");
  if (variant === "muted") {
    el.multifileStatus.classList.add("layout-note-muted");
  } else if (variant === "error") {
    el.multifileStatus.classList.add("layout-note-error");
  }
}

function renderManualSlots() {
  el.manualSlotsList.innerHTML = "";
  state.manualSlots.forEach((slot) => {
    const row = document.createElement("div");
    row.className = "slot-row";

    const offsetInput = document.createElement("input");
    offsetInput.type = "text";
    offsetInput.className = "slot-offset";
    offsetInput.value = slot.offsetText;
    offsetInput.title = "Offset flash (es. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)";
    offsetInput.addEventListener("input", (event) => {
      slot.offsetText = event.target.value;
      slot.offsetEdited = true;
      updateUIState();
    });

    const fileLabel = document.createElement("label");
    fileLabel.className = `slot-file-btn${slot.file ? " has-file" : ""}`;
    fileLabel.title = slot.file ? slot.file.name : `Seleziona ${slot.label}`;
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".bin";
    fileInput.addEventListener("change", (event) => {
      const file = event.target.files?.[0] || null;
      slot.file = file;
      if (file) {
        state.manifest = null;
        state.manifestFiles = [];
        state.manifestError = null;
        el.manifestBuildWrap.hidden = true;
        el.manifestDropLabel.innerHTML =
          'Trascina qui <code>manifest.json</code> e i relativi <code>.bin</code> (oppure clicca)';
      }
      renderManualSlots();
      updateUIState();
    });

    const textSpan = document.createElement("span");
    textSpan.textContent = slot.file
      ? `${slot.file.name} (${Math.round(slot.file.size / 1024)} KB)`
      : slot.label;

    fileLabel.appendChild(fileInput);
    fileLabel.appendChild(textSpan);

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "slot-clear-btn";
    clearBtn.textContent = "×";
    clearBtn.title = "Rimuovi file";
    clearBtn.hidden = !slot.file;
    clearBtn.addEventListener("click", () => {
      slot.file = null;
      renderManualSlots();
      updateUIState();
    });

    row.appendChild(offsetInput);
    row.appendChild(fileLabel);
    row.appendChild(clearBtn);
    el.manualSlotsList.appendChild(row);
  });
}

function updatePartsPreview() {
  const fam = FAMILIES[state.family];
  el.targetFamilyLabel.textContent = fam.label;

  if (el.partitionLayoutNote) {
    const customPlan =
      state.customFile
        ? resolveCustomSingleFilePlan({
            file: state.customFile,
            familyKey: state.family,
            includeBaseParts: el.chkIncludeBaseParts.checked,
            isFullImage: el.chkFullImage.checked,
          })
        : null;

    if (customPlan && customPlan.isMerged) {
      el.partitionLayoutNote.hidden = false;
      el.layoutNoteTitle.textContent = customPlan.autoDetectedMerged
        ? `${fam.label} — Rilevato file *_merged.bin`
        : `${fam.label} — Immagine completa selezionata`;
      el.layoutNoteDetail.textContent = `Scrittura diretta all'indirizzo base ${customPlan.items[0].offsetHex} senza iniettare bootloader o partizioni generiche.`;
    } else if (el.chkFullImage.checked) {
      const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));
      el.partitionLayoutNote.hidden = false;
      el.layoutNoteTitle.textContent = `${fam.label} — Immagine completa (bootloader + partizioni inclusi)`;
      el.layoutNoteDetail.textContent = `Il file selezionato verrà scritto direttamente all'indirizzo base ${baseHex} senza sostituzioni interne.`;
    } else if (el.chkIncludeBaseParts.checked) {
      el.partitionLayoutNote.hidden = false;
      el.layoutNoteTitle.textContent = `${fam.label} — ${fam.partitionLabel}`;
      el.layoutNoteDetail.textContent = `Offset: Bootloader ${fam.bootloaderHex} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000`;
    } else {
      el.partitionLayoutNote.hidden = true;
    }
  }

  const rows = [];
  if (state.fwMode === "base") {
    rows.push([fam.bootloaderHex, `${state.family}/bootloader.bin (auto)`]);
    rows.push(["0x8000", `${state.family}/partitions.bin (${fam.partitionLabel})`]);
    rows.push(["0xE000", `${state.family}/boot_app0.bin (auto)`]);
    rows.push(["0x10000", `${state.family}/firmware.bin (Base OTA)`]);
  } else if (state.fwMode === "custom") {
    const fileName = state.customFile ? state.customFile.name : "Seleziona file .bin...";
    const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));
    if (state.customFile) {
      const plan = resolveCustomSingleFilePlan({
        file: state.customFile,
        familyKey: state.family,
        includeBaseParts: el.chkIncludeBaseParts.checked,
        isFullImage: el.chkFullImage.checked,
      });
      for (const item of plan.items) {
        const tag =
          item.source === "auto"
            ? "auto"
            : item.source === "merged-auto"
              ? "merged auto"
              : item.source === "merged"
                ? "immagine completa"
                : "tuo firmware";
        rows.push([item.offsetHex, `${item.label} (${tag})`]);
      }
    } else if (!el.chkFullImage.checked && el.chkIncludeBaseParts.checked) {
      rows.push([fam.bootloaderHex, `${state.family}/bootloader.bin (auto)`]);
      rows.push(["0x8000", `${state.family}/partitions.bin (${fam.partitionLabel})`]);
      rows.push(["0xE000", `${state.family}/boot_app0.bin (auto)`]);
      rows.push(["0x10000", `${fileName} (tuo firmware)`]);
    } else {
      rows.push([baseHex, `${fileName} (immagine completa)`]);
    }
  } else {
    const plan = getCurrentMultiFilePlan();
    if (plan.items.length > 0) {
      for (const item of plan.items) {
        const tag =
          item.source === "merged"
            ? "merged"
            : item.source === "manifest"
              ? item.file
                ? "manifest"
                : "MANCANTE"
              : "manuale";
        rows.push([item.offsetHex, `${item.label} (${tag})`]);
      }
    } else {
      rows.push(["—", "Nessun file selezionato in Multi-File / Manifest"]);
    }

    if (state.manifestError) {
      setMultifileStatus("Errore manifest.json", state.manifestError, "error");
    } else if (state.mergedEnabled) {
      if (plan.ready) {
        setMultifileStatus(
          "File unico pronto",
          `${state.mergedFile.name} verrà scritto direttamente all'indirizzo base ${plan.items[0].offsetHex}.`,
          "ok"
        );
      } else {
        setMultifileStatus("In attesa del file merged", plan.errors[0], "muted");
      }
    } else if (state.manifest) {
      const build = getActiveManifestBuild();
      if (plan.ready) {
        setMultifileStatus(
          `Manifest pronto (${build.chipFamily})`,
          `${plan.items.length} file abbinati. Nessuna sostituzione con bootloader/partizioni interne.`,
          "ok"
        );
      } else {
        setMultifileStatus(
          `Manifest caricato (${build.chipFamily})`,
          plan.errors.join(" "),
          "error"
        );
      }
    } else if (plan.ready) {
      setMultifileStatus(
        "File manuali pronti",
        `${plan.items.length} partizioni configurate. Verranno scritte senza sostituzioni interne.`,
        "ok"
      );
    } else if (state.manualSlots.some((s) => Boolean(s.file))) {
      setMultifileStatus("Configurazione non valida", plan.errors.join(" "), "error");
    } else {
      setMultifileStatus(
        "Modalità diretta (nessuna sostituzione interna)",
        "Carica un manifest.json (ESP Web Tools) oppure assegna i singoli file binari con offset personalizzati.",
        "muted"
      );
    }
  }

  el.partsPreview.innerHTML = rows
    .map(
      ([addr, name]) =>
        `<li><span><code>${escapeHtml(addr)}</code></span><span>${escapeHtml(name)}</span></li>`
    )
    .join("");
}

function setSectionDisabled(sectionEl, badgeEl, disabled, reason = "") {
  if (!sectionEl) return;
  sectionEl.classList.toggle("section-disabled", Boolean(disabled));
  sectionEl.setAttribute("aria-disabled", disabled ? "true" : "false");

  sectionEl.querySelectorAll("input, select, button, textarea").forEach((ctrl) => {
    ctrl.disabled = Boolean(disabled);
  });

  if (badgeEl) {
    badgeEl.textContent = reason;
    badgeEl.hidden = !disabled || !reason;
  }
}

function syncDisabledSections(hasDevice, hasFirmware) {
  const states = computeUiDisabledStates({
    hasDevice,
    hasFirmware,
    isFlashing: state.isFlashing,
    isFullImage: el.chkFullImage.checked,
    customFile: state.customFile,
    mergedEnabled: state.mergedEnabled,
  });

  setSectionDisabled(
    el.sectionBaseParts,
    el.badgeBaseParts,
    states.customBaseParts.disabled,
    states.customBaseParts.reason
  );
  setSectionDisabled(
    el.mergedBinSection,
    el.badgeMergedSection,
    states.multifileMerged.disabled,
    states.multifileMerged.reason
  );
  setSectionDisabled(
    el.multifilePartsSection,
    el.badgeMultifileParts,
    states.multifileParts.disabled,
    states.multifileParts.reason
  );
  setSectionDisabled(
    el.flashControlsSection,
    el.badgeFlashSection,
    states.flashSection.disabled,
    states.flashSection.reason
  );
}

function updateUIState() {
  const hasDevice = Boolean(state.esploader && state.chipName);
  let hasFirmware = false;
  if (state.fwMode === "base") {
    hasFirmware = true;
  } else if (state.fwMode === "custom") {
    hasFirmware = Boolean(state.customFile);
  } else {
    hasFirmware = !state.manifestError && getCurrentMultiFilePlan().ready;
  }

  el.card1.classList.toggle("is-ready", hasDevice);
  el.card2.classList.toggle("is-ready", hasFirmware);
  el.card3.classList.toggle("is-ready", hasDevice && hasFirmware && !state.isFlashing);

  el.btnConnect.hidden = hasDevice;
  el.btnDisconnect.hidden = !hasDevice;

  syncDisabledSections(hasDevice, hasFirmware);
  el.btnFlash.disabled = !(hasDevice && hasFirmware) || state.isFlashing;

  updatePartsPreview();
}

function syncManualBootloaderOffset() {
  const fam = FAMILIES[state.family];
  const bootSlot = state.manualSlots.find((s) => s.key === "bootloader");
  if (bootSlot && !bootSlot.offsetEdited) {
    bootSlot.offset = fam.bootloaderAddress;
    bootSlot.offsetText = fam.bootloaderHex;
    renderManualSlots();
  }
}

function populateManifestBuildSelect() {
  el.manifestBuildSelect.innerHTML = "";
  if (!state.manifest || state.manifest.builds.length <= 1) {
    el.manifestBuildWrap.hidden = true;
    return;
  }

  state.manifest.builds.forEach((build, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = `${build.chipFamily} (${build.parts.length} parti)`;
    if (idx === state.manifestBuildIndex) opt.selected = true;
    el.manifestBuildSelect.appendChild(opt);
  });
  el.manifestBuildWrap.hidden = false;
}

async function handleManifestAndBinSelection(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const jsonFile = files.find((f) => f.name.toLowerCase().endsWith(".json"));
  const binFiles = files.filter((f) => f.name.toLowerCase().endsWith(".bin"));

  if (jsonFile) {
    setMultifileStatus("Lettura manifest.json...", `Elaborazione di ${jsonFile.name}...`, "muted");
    try {
      const text = await jsonFile.text();
      const parsed = parseEspWebToolsManifest(text);
      state.manifest = parsed;
      state.manifestError = null;
      const selection = selectManifestBuild(parsed, state.family);
      state.manifestBuildIndex = selection.buildIndex;
      populateManifestBuildSelect();

      // Merge any newly selected/dropped .bin files with existing ones by name
      const byName = new Map(state.manifestFiles.map((f) => [f.name.toLowerCase(), f]));
      for (const f of binFiles) {
        byName.set(f.name.toLowerCase(), f);
      }
      state.manifestFiles = Array.from(byName.values());

      el.manifestDropLabel.textContent = `${jsonFile.name} (${parsed.builds.length} build)`;
      logger.writeLine(
        `[OK] Manifest "${parsed.name}" caricato (${selection.build.chipFamily}, ${selection.build.parts.length} file richiesti).`
      );
    } catch (err) {
      state.manifest = null;
      state.manifestError = err.message || String(err);
      el.manifestBuildWrap.hidden = true;
      logger.writeLine(`[ERRORE MANIFEST] ${state.manifestError}`);
    }
  } else if (binFiles.length > 0) {
    if (state.manifest) {
      const byName = new Map(state.manifestFiles.map((f) => [f.name.toLowerCase(), f]));
      for (const f of binFiles) {
        byName.set(f.name.toLowerCase(), f);
      }
      state.manifestFiles = Array.from(byName.values());
      logger.writeLine(`[OK] Aggiunti ${binFiles.length} file .bin al manifest corrente.`);
    } else {
      // Auto-assign dropped .bin files to matching manual slots by filename
      const { matched } = matchFilesToManifestParts(
        state.manualSlots.map((s) => ({
          path: s.label,
          filename: s.label,
          offset: s.offset,
          slotKey: s.key,
        })),
        binFiles
      );
      let assigned = 0;
      for (const m of matched) {
        const slot = state.manualSlots.find((s) => s.key === m.slotKey);
        if (slot) {
          slot.file = m.file;
          assigned += 1;
        }
      }
      if (assigned > 0) {
        renderManualSlots();
        logger.writeLine(`[OK] Assegnati automaticamente ${assigned} file agli slot manuali.`);
      } else {
        logger.writeLine(
          "[INFO] Nessun nome file standard riconosciuto: carica prima manifest.json o seleziona lo slot manuale."
        );
      }
    }
  }

  updateUIState();
}

function resetMultifileState() {
  state.manifest = null;
  state.manifestBuildIndex = 0;
  state.manifestFiles = [];
  state.manifestError = null;
  state.mergedFile = null;
  state.manualSlots = getDefaultMultiFileSlots(state.family);

  el.manifestFilesInput.value = "";
  el.mergedBinInput.value = "";
  el.manifestBuildWrap.hidden = true;
  el.manifestDropLabel.innerHTML =
    'Trascina qui <code>manifest.json</code> e i relativi <code>.bin</code> (oppure clicca)';
  el.mergedFileLabel.innerHTML =
    'Trascina o seleziona <code>firmware_merged.bin</code> (offset base chip)...';

  renderManualSlots();
  updateUIState();
}

function attachDropZone(zone, onFiles) {
  if (!zone) return;
  ["dragenter", "dragover"].forEach((eventName) => {
    zone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      zone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    zone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      zone.classList.remove("is-dragover");
    });
  });
  zone.addEventListener("drop", (event) => {
    if (zone.closest(".section-disabled")) return;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      onFiles(files);
    }
  });
}

async function disconnectDevice() {
  try {
    if (state.transport) {
      await state.transport.disconnect();
    }
  } catch {
    // Ignora errori di chiusura porta già scollegata
  }
  state.port = null;
  state.transport = null;
  state.esploader = null;
  state.chipName = null;

  el.deviceStatus.textContent = "Nessun dispositivo connesso";
  el.deviceStatus.classList.remove("connected");
  updateUIState();
}

async function connectDevice() {
  if (!("serial" in navigator)) {
    logger.writeLine("[ERRORE] Web Serial API non supportata da questo browser.");
    return;
  }

  try {
    logger.writeLine("Selezione porta seriale USB...");
    const port = await navigator.serial.requestPort();
    const transport = new Transport(port, true);

    const esploader = new ESPLoader({
      transport,
      baudrate: 460800,
      terminal: logger,
    });

    el.btnConnect.disabled = true;
    el.deviceStatus.textContent = "Connessione al bootloader...";

    const chipName = await esploader.main();
    state.port = port;
    state.transport = transport;
    state.esploader = esploader;
    state.chipName = chipName;

    const detected = detectFamilyFromChip(chipName);
    if (detected && FAMILIES[detected]) {
      state.family = detected;
      el.familySelect.value = detected;
      syncManualBootloaderOffset();
      if (state.manifest) {
        const selection = selectManifestBuild(state.manifest, state.family);
        state.manifestBuildIndex = selection.buildIndex;
        populateManifestBuildSelect();
      }
      logger.writeLine(
        `[OK] Dispositivo pronto: ${chipName} -> target selezionato: ${FAMILIES[detected].label}`
      );
    } else {
      logger.writeLine(`[OK] Dispositivo pronto: ${chipName}`);
      logger.writeLine(
        `[AVVISO] Chip "${chipName}" non riconosciuto automaticamente: verifica la famiglia selezionata nello Step 1.`
      );
    }

    el.deviceStatus.textContent = `Connesso: ${chipName}`;
    el.deviceStatus.classList.add("connected");
  } catch (err) {
    logger.writeLine(`[ERRORE] Connessione fallita: ${err.message || err}`);
    await disconnectDevice();
  } finally {
    el.btnConnect.disabled = false;
    updateUIState();
  }
}

async function buildFileArray() {
  if (state.fwMode === "multifile") {
    const plan = getCurrentMultiFilePlan();
    if (!plan.ready) {
      throw new Error(plan.errors.join(" ") || "Configurazione Multi-File non completa.");
    }
    const items = [];
    for (const part of plan.items) {
      logger.writeLine(
        `Lettura file [${part.source}]: ${part.label} (${part.file.size} byte) -> ${part.offsetHex}`
      );
      const buffer = await part.file.arrayBuffer();
      items.push({
        label: part.label,
        address: part.address,
        data: new Uint8Array(buffer),
      });
    }
    return items;
  }

  // Standard modes (base & single-file custom with automatic *_merged.bin detection)
  const fam = FAMILIES[state.family];
  const fileArray = [];

  if (state.fwMode === "base") {
    logger.writeLine(
      `Caricamento componenti di sistema [${fam.label}] (bootloader @ ${fam.bootloaderHex}, partitions, boot_app0)...`
    );
    fileArray.push({
      label: `${state.family}/bootloader.bin`,
      address: fam.bootloaderAddress,
      data: await fetchBinaryUint8(`${fam.dir}/bootloader.bin`),
    });
    fileArray.push({
      label: `${state.family}/partitions.bin`,
      address: 0x8000,
      data: await fetchBinaryUint8(`${fam.dir}/partitions.bin`),
    });
    fileArray.push({
      label: `${state.family}/boot_app0.bin`,
      address: 0xe000,
      data: await fetchBinaryUint8(`${fam.dir}/boot_app0.bin`),
    });
    logger.writeLine(`Caricamento Firmware Base OTA [${fam.label}]...`);
    fileArray.push({
      label: `${state.family}/firmware.bin`,
      address: 0x10000,
      data: await fetchBinaryUint8(`${fam.dir}/firmware.bin`),
    });
    return fileArray;
  }

  const customPlan = resolveCustomSingleFilePlan({
    file: state.customFile,
    familyKey: state.family,
    includeBaseParts: el.chkIncludeBaseParts.checked,
    isFullImage: el.chkFullImage.checked,
  });
  if (!customPlan.ready) {
    throw new Error(customPlan.errors.join(" "));
  }

  if (customPlan.isMerged) {
    logger.writeLine(
      `Modalità immagine completa (${customPlan.autoDetectedMerged ? "rilevato *_merged.bin" : "opzione utente"}) -> ${fam.label} @ ${customPlan.items[0].offsetHex}, senza bootloader/partizioni generiche.`
    );
  }

  for (const item of customPlan.items) {
    if (item.url) {
      logger.writeLine(`Caricamento ${item.label} -> ${item.offsetHex}...`);
      fileArray.push({
        label: item.label,
        address: item.address,
        data: await fetchBinaryUint8(item.url),
      });
    } else {
      logger.writeLine(
        `Lettura file locale: ${item.label} (${item.file.size} byte) -> ${item.offsetHex}`
      );
      const buffer = await item.file.arrayBuffer();
      fileArray.push({
        label: item.label,
        address: item.address,
        data: new Uint8Array(buffer),
      });
    }
  }

  return fileArray;
}

async function startFlash() {
  if (!state.esploader || state.isFlashing) return;

  state.isFlashing = true;
  el.progressArea.hidden = false;
  el.progressFill.style.width = "0%";
  el.progressText.textContent = "Preparazione file binari...";
  updateUIState();

  try {
    const fileArray = await buildFileArray();
    const eraseAll = el.chkEraseAll.checked;

    logger.writeLine(
      `Avvio scrittura in Flash (${fileArray.length} partizioni, eraseAll=${eraseAll})...`
    );

    await state.esploader.writeFlash({
      fileArray: fileArray.map(({ data, address }) => ({ data, address })),
      flashSize: "keep",
      eraseAll,
      compress: true,
      reportProgress(fileIndex, written, total) {
        const pct = Math.round((written / total) * 100);
        const label = fileArray[fileIndex]?.label || `File ${fileIndex + 1}`;
        el.progressFill.style.width = `${pct}%`;
        el.progressText.textContent = `${label}: ${pct}% (${written}/${total} byte)`;
      },
    });

    el.progressFill.style.width = "100%";
    el.progressText.textContent = "Flash completato! Riavvio della scheda...";
    logger.writeLine("[OK] Flash completato con successo!");

    await state.transport.setDTR(false);
    await state.transport.setRTS(true);
    await new Promise((r) => setTimeout(r, 100));
    await state.transport.setRTS(false);

    logger.writeLine(
      "Scheda riavviata. Se hai installato il Firmware Base OTA, collegati al Wi-Fi 'ESP-Setup' (password: admin1234) e apri http://192.168.4.1/"
    );
  } catch (err) {
    el.progressText.textContent = `Errore: ${err.message || err}`;
    logger.writeLine(`[ERRORE FLASH] ${err.message || err}`);
  } finally {
    state.isFlashing = false;
    updateUIState();
  }
}

function setFirmwareMode(mode) {
  state.fwMode = mode;

  el.tabBase.classList.toggle("active", mode === "base");
  el.tabCustom.classList.toggle("active", mode === "custom");
  el.tabMultifile.classList.toggle("active", mode === "multifile");

  el.panelBase.hidden = mode !== "base";
  el.panelCustom.hidden = mode !== "custom";
  el.panelMultifile.hidden = mode !== "multifile";

  updateUIState();
}

document.addEventListener("DOMContentLoaded", () => {
  if ("serial" in navigator) {
    el.serialBadge.textContent = "Web Serial Supportata";
    el.serialBadge.classList.add("badge-ok");
  } else {
    el.serialBadge.textContent = "Web Serial Non Supportata";
    el.serialBadge.classList.add("badge-warn");
    el.unsupportedBanner.hidden = false;
    el.btnConnect.disabled = true;
  }

  el.btnConnect.addEventListener("click", connectDevice);
  el.btnDisconnect.addEventListener("click", disconnectDevice);
  el.btnFlash.addEventListener("click", startFlash);
  el.btnClearLog.addEventListener("click", () => logger.clean());

  el.familySelect.addEventListener("change", (event) => {
    state.family = event.target.value;
    syncManualBootloaderOffset();
    if (state.mergedFile) {
      const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));
      el.mergedFileLabel.textContent = `Merged pronto: ${state.mergedFile.name} (${Math.round(state.mergedFile.size / 1024)} KB @ ${baseHex})`;
    }
    if (state.manifest) {
      const selection = selectManifestBuild(state.manifest, state.family);
      state.manifestBuildIndex = selection.buildIndex;
      populateManifestBuildSelect();
    }
    updateUIState();
  });

  el.tabBase.addEventListener("click", () => setFirmwareMode("base"));
  el.tabCustom.addEventListener("click", () => setFirmwareMode("custom"));
  el.tabMultifile.addEventListener("click", () => setFirmwareMode("multifile"));

  el.customBinInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0] || null;
    state.customFile = file;
    if (file && isMergedBinaryFilename(file.name)) {
      el.chkFullImage.checked = true;
      el.chkIncludeBaseParts.checked = false;
      logger.writeLine(
        `[AUTO] Rilevato file merged "${file.name}": modalità immagine completa attivata (offset base ${formatOffsetHex(getMergedBaseAddress(state.family))}).`
      );
    }
    el.customFileLabel.textContent = file
      ? `File pronto: ${file.name} (${Math.round(file.size / 1024)} KB)`
      : "Seleziona un file .bin o *_merged.bin dal PC...";
    updateUIState();
  });

  el.chkFullImage.addEventListener("change", () => {
    if (el.chkFullImage.checked) {
      el.chkIncludeBaseParts.checked = false;
    }
    updateUIState();
  });

  el.chkIncludeBaseParts.addEventListener("change", updateUIState);

  el.chkMergedBin.addEventListener("change", () => {
    state.mergedEnabled = el.chkMergedBin.checked;
    updateUIState();
  });

  el.mergedBinInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0] || null;
    state.mergedFile = file;
    const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));
    el.mergedFileLabel.textContent = file
      ? `Merged pronto: ${file.name} (${Math.round(file.size / 1024)} KB @ ${baseHex})`
      : "Trascina o seleziona firmware_merged.bin (offset base chip)...";
    updateUIState();
  });

  el.manifestFilesInput.addEventListener("change", (event) => {
    handleManifestAndBinSelection(event.target.files);
  });

  el.manifestBuildSelect.addEventListener("change", (event) => {
    state.manifestBuildIndex = Number.parseInt(event.target.value, 10) || 0;
    updateUIState();
  });

  el.btnResetMultifile.addEventListener("click", resetMultifileState);

  attachDropZone(el.manifestDropZone, handleManifestAndBinSelection);
  attachDropZone(el.mergedDropZone, (files) => {
    const binFile = Array.from(files).find((f) => f.name.toLowerCase().endsWith(".bin"));
    if (binFile) {
      state.mergedFile = binFile;
      const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));
      el.mergedFileLabel.textContent = `Merged pronto: ${binFile.name} (${Math.round(binFile.size / 1024)} KB @ ${baseHex})`;
      updateUIState();
    }
  });

  renderManualSlots();
  updateUIState();
});
