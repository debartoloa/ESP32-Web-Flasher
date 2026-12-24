import { Transport, ESPLoader } from "https://unpkg.com/esptool-js/bundle.js";
import {
  detectInitialLanguage,
  setLanguage,
  t,
  applyI18nToDom,
} from "./i18n.js";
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

const APP_VERSION = "1.5.1";

const state = {
  port: null,
  transport: null,
  esploader: null,
  chipName: null,
  family: "esp32s3",
  fwMode: "base", // "base" | "custom" | "multifile"
  customBinType: "app", // "app" | "merged"
  customFile: null,
  manifest: null,
  manifestBuildIndex: 0,
  manifestFiles: [],
  manifestError: null,
  manualSlots: getDefaultMultiFileSlots("esp32s3"),
  isFlashing: false,
  serialSupported: false,
  isConnecting: false,
  terminalUntouched: true,
  deferredPrompt: null,
  isInstalled: false,
  installHelpMode: null, // null | "ios" | "other"
};

const el = {
  langSelect: document.getElementById("lang-select"),
  appVersionBadge: document.getElementById("app-version-badge"),
  btnInstallApp: document.getElementById("btn-install-app"),
  installHelpBanner: document.getElementById("install-help-banner"),
  installHelpText: document.getElementById("install-help-text"),
  btnCloseInstallHelp: document.getElementById("btn-close-install-help"),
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
  baseFwTitle: document.getElementById("base-fw-title"),
  radioCardApp: document.getElementById("radio-card-app"),
  radioCardMerged: document.getElementById("radio-card-merged"),
  radioBinApp: document.getElementById("radio-bin-app"),
  radioBinMerged: document.getElementById("radio-bin-merged"),
  mergedRadioSub: document.getElementById("merged-radio-sub"),
  customDropZone: document.getElementById("custom-drop-zone"),
  customBinInput: document.getElementById("custom-bin-input"),
  customFileLabel: document.getElementById("custom-file-label"),
  sectionBaseParts: document.getElementById("section-base-parts"),
  badgeBaseParts: document.getElementById("badge-base-parts"),
  chkIncludeBaseParts: document.getElementById("chk-include-base-parts"),
  basePartsMeta: document.getElementById("base-parts-meta"),
  manifestDropZone: document.getElementById("manifest-drop-zone"),
  manifestFilesInput: document.getElementById("manifest-files-input"),
  manifestDropLabel: document.getElementById("manifest-drop-label"),
  manifestBuildWrap: document.getElementById("manifest-build-wrap"),
  manifestBuildSelect: document.getElementById("manifest-build-select"),
  manualSlotsList: document.getElementById("manual-slots-list"),
  btnResetMultifile: document.getElementById("btn-reset-multifile"),
  memoryMapSummary: document.getElementById("memory-map-summary"),
  memoryMapTitle: document.getElementById("memory-map-title"),
  memoryMapDetail: document.getElementById("memory-map-detail"),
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
    state.terminalUntouched = false;
    el.terminal.textContent = "";
  },
  writeLine(data) {
    state.terminalUntouched = false;
    el.terminal.textContent += `${data}\n`;
    el.terminal.scrollTop = el.terminal.scrollHeight;
  },
  write(data) {
    state.terminalUntouched = false;
    el.terminal.textContent += data;
    el.terminal.scrollTop = el.terminal.scrollHeight;
  },
};

function getFamilyLabel(familyKey) {
  return t(`family.${familyKey}`, {}, null) || FAMILIES[familyKey]?.label || familyKey;
}

function getPartitionLabel(familyKey) {
  return t(`partition.${familyKey}`, {}, null) || FAMILIES[familyKey]?.partitionLabel || "";
}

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
    mergedEnabled: false,
    mergedFile: null,
    familyKey: state.family,
    manifestBuild: getActiveManifestBuild(),
    manifestFiles: state.manifestFiles,
    manualSlots: state.manualSlots,
  });
}

function getCurrentCustomPlan() {
  return resolveCustomSingleFilePlan({
    file: state.customFile,
    familyKey: state.family,
    includeBaseParts: el.chkIncludeBaseParts.checked,
    isFullImage: state.customBinType === "merged",
  });
}

async function fetchBinaryUint8(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(t("err.downloadFailed", { url, status: response.status }));
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

function setMemoryMapSummary(title, detail, variant = "ok") {
  el.memoryMapTitle.textContent = title;
  el.memoryMapDetail.textContent = detail;
  el.memoryMapSummary.classList.remove("layout-note-muted", "layout-note-error");
  if (variant === "muted") {
    el.memoryMapSummary.classList.add("layout-note-muted");
  } else if (variant === "error") {
    el.memoryMapSummary.classList.add("layout-note-error");
  }
}

function syncFamilySelectLabels() {
  Array.from(el.familySelect.options).forEach((opt) => {
    const key = opt.value;
    const fam = FAMILIES[key];
    if (fam) {
      opt.textContent = t("family.optionFormat", {
        label: getFamilyLabel(key),
        offset: fam.bootloaderHex,
      });
    }
  });
}

function syncDeviceAndSerialBadges() {
  if (state.serialSupported) {
    el.serialBadge.textContent = t("serial.supported");
    el.serialBadge.classList.add("badge-ok");
    el.serialBadge.classList.remove("badge-warn");
    el.unsupportedBanner.hidden = true;
    el.btnConnect.disabled = state.isConnecting;
  } else {
    el.serialBadge.textContent = t("serial.unsupported");
    el.serialBadge.classList.add("badge-warn");
    el.serialBadge.classList.remove("badge-ok");
    el.unsupportedBanner.hidden = false;
    el.btnConnect.disabled = true;
  }

  if (state.chipName && state.esploader) {
    el.deviceStatus.textContent = t("step1.connected", { chip: state.chipName });
    el.deviceStatus.classList.add("connected");
  } else if (state.isConnecting) {
    el.deviceStatus.textContent = t("step1.connecting");
    el.deviceStatus.classList.remove("connected");
  } else {
    el.deviceStatus.textContent = t("step1.noDevice");
    el.deviceStatus.classList.remove("connected");
  }
}

function syncCustomBinaryTypeUI() {
  const isMerged = state.customBinType === "merged";
  const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));

  el.radioBinApp.checked = !isMerged;
  el.radioBinMerged.checked = isMerged;
  el.radioCardApp.classList.toggle("selected", !isMerged);
  el.radioCardMerged.classList.toggle("selected", isMerged);
  el.mergedRadioSub.textContent = `merged.bin @ ${baseHex}`;

  if (state.customFile) {
    el.customFileLabel.textContent = t("step2.fileReady", {
      name: state.customFile.name,
      sizeKB: Math.round(state.customFile.size / 1024),
    });
  } else if (isMerged) {
    el.customFileLabel.innerHTML = t("step2.dropMergedHtml", { offset: escapeHtml(baseHex) });
  } else {
    el.customFileLabel.innerHTML = t("step2.dropAppHtml");
  }
}

function syncManifestDropLabel() {
  if (state.manifest) {
    el.manifestDropLabel.textContent = t("step2.manifestLoaded", {
      name: state.manifest.name,
      count: state.manifest.builds.length,
    });
  } else {
    el.manifestDropLabel.innerHTML = t("step2.manifestDropHtml");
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
    offsetInput.title = t("step2.slotOffsetTitle");
    offsetInput.addEventListener("input", (event) => {
      slot.offsetText = event.target.value;
      slot.offsetEdited = true;
      updateUIState();
    });

    const fileLabel = document.createElement("label");
    fileLabel.className = `slot-file-btn${slot.file ? " has-file" : ""}`;
    fileLabel.title = slot.file
      ? slot.file.name
      : t("step2.slotSelectTitle", { label: slot.label });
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
        syncManifestDropLabel();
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
    clearBtn.title = t("step2.slotClearTitle");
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
  const famLabel = getFamilyLabel(state.family);
  const partLabel = getPartitionLabel(state.family);
  const baseHex = formatOffsetHex(getMergedBaseAddress(state.family));

  el.targetFamilyLabel.textContent = famLabel;
  el.baseFwTitle.textContent = t("step2.baseTitle", { family: famLabel });
  el.basePartsMeta.textContent = t("step2.basePartsMeta", {
    partition: partLabel,
    offset: fam.bootloaderHex,
  });

  syncCustomBinaryTypeUI();
  syncManifestDropLabel();

  const rows = [];

  if (state.fwMode === "base") {
    rows.push([fam.bootloaderHex, `${state.family}/bootloader.bin (${t("preview.tagAuto")})`]);
    rows.push(["0x8000", `${state.family}/partitions.bin (${partLabel})`]);
    rows.push(["0xE000", `${state.family}/boot_app0.bin (${t("preview.tagAuto")})`]);
    rows.push(["0x10000", `${state.family}/firmware.bin (${t("preview.tagBaseOta")})`]);

    setMemoryMapSummary(
      `${famLabel} — ${partLabel}`,
      t("map.baseDetail", { bootloader: fam.bootloaderHex }),
      "ok"
    );
  } else if (state.fwMode === "custom") {
    const fileName = state.customFile ? state.customFile.name : t("preview.selectFile");
    const customPlan = state.customFile ? getCurrentCustomPlan() : null;

    if (customPlan) {
      for (const item of customPlan.items) {
        const tag =
          item.source === "auto"
            ? t("preview.tagAuto")
            : item.source === "merged-auto"
              ? t("preview.tagMergedAuto")
              : item.source === "merged"
                ? t("preview.tagFullImage")
                : t("preview.tagCustomFw");
        rows.push([item.offsetHex, `${item.label} (${tag})`]);
      }

      if (customPlan.isMerged) {
        setMemoryMapSummary(
          customPlan.autoDetectedMerged
            ? t("map.mergedAutoTitle", { family: famLabel })
            : t("map.mergedTitle", { family: famLabel }),
          t("map.mergedDetail", { offset: customPlan.items[0].offsetHex }),
          "ok"
        );
      } else if (el.chkIncludeBaseParts.checked) {
        setMemoryMapSummary(
          `${famLabel} — ${partLabel}`,
          t("map.baseDetail", { bootloader: fam.bootloaderHex }),
          "ok"
        );
      } else {
        setMemoryMapSummary(
          t("map.mergedTitle", { family: famLabel }),
          t("map.mergedDetail", { offset: baseHex }),
          "ok"
        );
      }
    } else if (state.customBinType === "merged") {
      rows.push([baseHex, `${fileName} (${t("preview.tagFullImage")})`]);
      setMemoryMapSummary(
        t("map.mergedWaitingTitle", { family: famLabel }),
        t("map.mergedWaitingDetail", { offset: baseHex }),
        "muted"
      );
    } else if (el.chkIncludeBaseParts.checked) {
      rows.push([fam.bootloaderHex, `${state.family}/bootloader.bin (${t("preview.tagAuto")})`]);
      rows.push(["0x8000", `${state.family}/partitions.bin (${partLabel})`]);
      rows.push(["0xE000", `${state.family}/boot_app0.bin (${t("preview.tagAuto")})`]);
      rows.push(["0x10000", `${fileName} (${t("preview.tagCustomFw")})`]);
      setMemoryMapSummary(
        `${famLabel} — ${partLabel}`,
        t("map.baseDetail", { bootloader: fam.bootloaderHex }),
        "muted"
      );
    } else {
      rows.push([baseHex, `${fileName} (${t("preview.tagFullImage")})`]);
      setMemoryMapSummary(
        t("map.onlyFileTitle", { family: famLabel }),
        t("map.onlyFileDetail", { offset: baseHex }),
        "muted"
      );
    }
  } else {
    const plan = getCurrentMultiFilePlan();
    if (plan.items.length > 0) {
      for (const item of plan.items) {
        const tag =
          item.source === "manifest"
            ? item.file
              ? t("preview.tagManifest")
              : t("preview.tagMissing")
            : t("preview.tagManual");
        rows.push([item.offsetHex, `${item.label} (${tag})`]);
      }
    } else {
      rows.push(["—", t("preview.empty")]);
    }

    if (state.manifestError) {
      setMemoryMapSummary(t("map.manifestErrorTitle"), state.manifestError, "error");
    } else if (state.manifest) {
      const build = getActiveManifestBuild();
      if (plan.ready) {
        setMemoryMapSummary(
          t("map.manifestReadyTitle", { chip: build.chipFamily }),
          t("map.manifestReadyDetail", { count: plan.items.length }),
          "ok"
        );
      } else {
        setMemoryMapSummary(
          t("map.manifestLoadedTitle", { chip: build.chipFamily }),
          plan.errors.join(" "),
          "error"
        );
      }
    } else if (plan.ready) {
      setMemoryMapSummary(
        t("map.manualReadyTitle"),
        t("map.manualReadyDetail", { count: plan.items.length }),
        "ok"
      );
    } else if (state.manualSlots.some((s) => Boolean(s.file))) {
      setMemoryMapSummary(t("map.manualInvalidTitle"), plan.errors.join(" "), "error");
    } else {
      setMemoryMapSummary(t("map.directTitle"), t("map.directDetail"), "muted");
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
    isFullImage: state.customBinType === "merged",
    customFile: state.customFile,
  });

  const baseReason = states.customBaseParts.reasonKey
    ? t(states.customBaseParts.reasonKey)
    : "";
  const flashReason = states.flashSection.reasonKey
    ? t(states.flashSection.reasonKey)
    : "";

  setSectionDisabled(
    el.sectionBaseParts,
    el.badgeBaseParts,
    states.customBaseParts.disabled,
    baseReason
  );
  setSectionDisabled(
    el.flashControlsSection,
    el.badgeFlashSection,
    states.flashSection.disabled,
    flashReason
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

function isStandaloneMode() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function isIosDevice() {
  const ua = window.navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1)
  );
}

function syncInstallUi() {
  const installed = state.isInstalled || isStandaloneMode();
  if (el.btnInstallApp) {
    el.btnInstallApp.hidden = installed;
  }
  if (el.installHelpBanner) {
    if (installed || !state.installHelpMode) {
      el.installHelpBanner.hidden = true;
    } else {
      el.installHelpText.textContent =
        state.installHelpMode === "ios"
          ? t("pwa.installIosHint")
          : t("pwa.installOtherHint");
      el.installHelpBanner.hidden = false;
    }
  }
}

function applyTranslations() {
  applyI18nToDom();
  document.title = t("page.title");
  if (el.appVersionBadge) {
    el.appVersionBadge.textContent = `v${APP_VERSION}`;
  }
  syncFamilySelectLabels();
  syncDeviceAndSerialBadges();
  syncInstallUi();
  renderManualSlots();
  populateManifestBuildSelect();
  if (state.terminalUntouched) {
    el.terminal.textContent = t("console.ready");
  }
  updateUIState();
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
    opt.textContent = t("step2.manifestBuildOption", {
      chip: build.chipFamily,
      count: build.parts.length,
    });
    if (idx === state.manifestBuildIndex) opt.selected = true;
    el.manifestBuildSelect.appendChild(opt);
  });
  el.manifestBuildWrap.hidden = false;
}

function handleCustomFileSelected(file) {
  state.customFile = file || null;
  if (file && isMergedBinaryFilename(file.name)) {
    state.customBinType = "merged";
    el.chkIncludeBaseParts.checked = false;
    logger.writeLine(
      t("log.autoMergedDetected", {
        name: file.name,
        offset: formatOffsetHex(getMergedBaseAddress(state.family)),
      })
    );
  }
  updateUIState();
}

async function handleManifestAndBinSelection(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const jsonFile = files.find((f) => f.name.toLowerCase().endsWith(".json"));
  const binFiles = files.filter((f) => f.name.toLowerCase().endsWith(".bin"));

  if (jsonFile) {
    setMemoryMapSummary(
      t("map.readingManifestTitle"),
      t("map.readingManifestDetail", { name: jsonFile.name }),
      "muted"
    );
    try {
      const text = await jsonFile.text();
      const parsed = parseEspWebToolsManifest(text);
      state.manifest = parsed;
      state.manifestError = null;
      const selection = selectManifestBuild(parsed, state.family);
      state.manifestBuildIndex = selection.buildIndex;
      populateManifestBuildSelect();

      const byName = new Map(state.manifestFiles.map((f) => [f.name.toLowerCase(), f]));
      for (const f of binFiles) {
        byName.set(f.name.toLowerCase(), f);
      }
      state.manifestFiles = Array.from(byName.values());

      logger.writeLine(
        t("log.manifestOk", {
          name: parsed.name,
          chip: selection.build.chipFamily,
          count: selection.build.parts.length,
        })
      );
    } catch (err) {
      state.manifest = null;
      state.manifestError = err.message || String(err);
      el.manifestBuildWrap.hidden = true;
      logger.writeLine(t("log.manifestErr", { msg: state.manifestError }));
    }
  } else if (binFiles.length > 0) {
    if (state.manifest) {
      const byName = new Map(state.manifestFiles.map((f) => [f.name.toLowerCase(), f]));
      for (const f of binFiles) {
        byName.set(f.name.toLowerCase(), f);
      }
      state.manifestFiles = Array.from(byName.values());
      logger.writeLine(t("log.manifestAddedBins", { count: binFiles.length }));
    } else {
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
        logger.writeLine(t("log.manualAssigned", { count: assigned }));
      } else {
        logger.writeLine(t("log.manualUnrecognized"));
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
  state.manualSlots = getDefaultMultiFileSlots(state.family);

  el.manifestFilesInput.value = "";
  el.manifestBuildWrap.hidden = true;
  syncManifestDropLabel();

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
    // Ignore errors when closing an already disconnected port
  }
  state.port = null;
  state.transport = null;
  state.esploader = null;
  state.chipName = null;
  state.isConnecting = false;

  syncDeviceAndSerialBadges();
  updateUIState();
}

async function connectDevice() {
  if (!state.serialSupported) {
    logger.writeLine(t("log.serialUnsupported"));
    return;
  }

  try {
    logger.writeLine(t("log.selectPort"));
    const port = await navigator.serial.requestPort();
    const transport = new Transport(port, true);

    const esploader = new ESPLoader({
      transport,
      baudrate: 460800,
      terminal: logger,
    });

    state.isConnecting = true;
    el.btnConnect.disabled = true;
    syncDeviceAndSerialBadges();

    const chipName = await esploader.main();
    state.port = port;
    state.transport = transport;
    state.esploader = esploader;
    state.chipName = chipName;
    state.isConnecting = false;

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
        t("log.deviceReadyTarget", {
          chip: chipName,
          family: getFamilyLabel(detected),
        })
      );
    } else {
      logger.writeLine(t("log.deviceReady", { chip: chipName }));
      logger.writeLine(t("log.chipUnknown", { chip: chipName }));
    }

    syncDeviceAndSerialBadges();
  } catch (err) {
    logger.writeLine(t("log.connectFailed", { msg: err.message || err }));
    await disconnectDevice();
  } finally {
    state.isConnecting = false;
    el.btnConnect.disabled = !state.serialSupported;
    syncDeviceAndSerialBadges();
    updateUIState();
  }
}

async function buildFileArray() {
  if (state.fwMode === "multifile") {
    const plan = getCurrentMultiFilePlan();
    if (!plan.ready) {
      throw new Error(plan.errors.join(" ") || t("err.multifileIncomplete"));
    }
    const items = [];
    for (const part of plan.items) {
      logger.writeLine(
        t("log.readingPart", {
          source: part.source,
          label: part.label,
          size: part.file.size,
          offset: part.offsetHex,
        })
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

  const fam = FAMILIES[state.family];
  const famLabel = getFamilyLabel(state.family);
  const fileArray = [];

  if (state.fwMode === "base") {
    logger.writeLine(
      t("log.loadingSystem", { family: famLabel, offset: fam.bootloaderHex })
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
    logger.writeLine(t("log.loadingBase", { family: famLabel }));
    fileArray.push({
      label: `${state.family}/firmware.bin`,
      address: 0x10000,
      data: await fetchBinaryUint8(`${fam.dir}/firmware.bin`),
    });
    return fileArray;
  }

  const customPlan = getCurrentCustomPlan();
  if (!customPlan.ready) {
    throw new Error(customPlan.errors.join(" "));
  }

  if (customPlan.isMerged) {
    logger.writeLine(
      t("log.mergedModeLog", {
        source: customPlan.autoDetectedMerged ? t("log.sourceAuto") : t("log.sourceUser"),
        family: famLabel,
        offset: customPlan.items[0].offsetHex,
      })
    );
  }

  for (const item of customPlan.items) {
    if (item.url) {
      logger.writeLine(t("log.loadingUrl", { label: item.label, offset: item.offsetHex }));
      fileArray.push({
        label: item.label,
        address: item.address,
        data: await fetchBinaryUint8(item.url),
      });
    } else {
      logger.writeLine(
        t("log.readingLocal", {
          label: item.label,
          size: item.file.size,
          offset: item.offsetHex,
        })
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
  el.progressText.textContent = t("step3.preparing");
  updateUIState();

  try {
    const fileArray = await buildFileArray();
    const eraseAll = el.chkEraseAll.checked;

    logger.writeLine(t("log.writingFlash", { count: fileArray.length, eraseAll }));

    await state.esploader.writeFlash({
      fileArray: fileArray.map(({ data, address }) => ({ data, address })),
      flashSize: "keep",
      eraseAll,
      compress: true,
      reportProgress(fileIndex, written, total) {
        const pct = Math.round((written / total) * 100);
        const label = fileArray[fileIndex]?.label || `File ${fileIndex + 1}`;
        el.progressFill.style.width = `${pct}%`;
        el.progressText.textContent = t("step3.progress", {
          label,
          pct,
          written,
          total,
        });
      },
    });

    el.progressFill.style.width = "100%";
    el.progressText.textContent = t("step3.doneRestarting");
    logger.writeLine(t("log.flashDone"));

    await state.transport.setDTR(false);
    await state.transport.setRTS(true);
    await new Promise((r) => setTimeout(r, 100));
    await state.transport.setRTS(false);

    logger.writeLine(t("log.rebootAdvice"));
  } catch (err) {
    el.progressText.textContent = t("step3.flashError", { msg: err.message || err });
    logger.writeLine(t("log.flashError", { msg: err.message || err }));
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

  el.tabBase.setAttribute("aria-selected", String(mode === "base"));
  el.tabCustom.setAttribute("aria-selected", String(mode === "custom"));
  el.tabMultifile.setAttribute("aria-selected", String(mode === "multifile"));

  el.panelBase.hidden = mode !== "base";
  el.panelCustom.hidden = mode !== "custom";
  el.panelMultifile.hidden = mode !== "multifile";

  updateUIState();
}

document.addEventListener("DOMContentLoaded", () => {
  state.serialSupported = "serial" in navigator;
  state.isInstalled = isStandaloneMode();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .catch((err) => console.warn("SW registration failed:", err));
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.deferredPrompt = event;
    state.installHelpMode = null;
    syncInstallUi();
  });

  window.addEventListener("appinstalled", () => {
    state.deferredPrompt = null;
    state.isInstalled = true;
    state.installHelpMode = null;
    syncInstallUi();
    logger.writeLine(t("pwa.installedToast"));
  });

  if (el.btnInstallApp) {
    el.btnInstallApp.addEventListener("click", async () => {
      if (state.deferredPrompt) {
        state.deferredPrompt.prompt();
        await state.deferredPrompt.userChoice;
        state.deferredPrompt = null;
        syncInstallUi();
      } else {
        state.installHelpMode = isIosDevice() ? "ios" : "other";
        syncInstallUi();
      }
    });
  }

  if (el.btnCloseInstallHelp) {
    el.btnCloseInstallHelp.addEventListener("click", () => {
      state.installHelpMode = null;
      syncInstallUi();
    });
  }

  const initialLang = detectInitialLanguage();
  setLanguage(initialLang, { persist: false });
  if (el.langSelect) {
    el.langSelect.value = initialLang;
    el.langSelect.addEventListener("change", (event) => {
      setLanguage(event.target.value, { persist: true });
      applyTranslations();
    });
  }

  el.btnConnect.addEventListener("click", connectDevice);
  el.btnDisconnect.addEventListener("click", disconnectDevice);
  el.btnFlash.addEventListener("click", startFlash);
  el.btnClearLog.addEventListener("click", () => logger.clean());

  el.familySelect.addEventListener("change", (event) => {
    state.family = event.target.value;
    syncManualBootloaderOffset();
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

  el.radioBinApp.addEventListener("change", () => {
    if (el.radioBinApp.checked) {
      state.customBinType = "app";
      el.chkIncludeBaseParts.checked = true;
      updateUIState();
    }
  });
  el.radioBinMerged.addEventListener("change", () => {
    if (el.radioBinMerged.checked) {
      state.customBinType = "merged";
      el.chkIncludeBaseParts.checked = false;
      updateUIState();
    }
  });

  el.customBinInput.addEventListener("change", (event) => {
    handleCustomFileSelected(event.target.files?.[0] || null);
  });
  attachDropZone(el.customDropZone, (files) => {
    const binFile = Array.from(files).find((f) => f.name.toLowerCase().endsWith(".bin"));
    if (binFile) {
      handleCustomFileSelected(binFile);
    }
  });

  el.chkIncludeBaseParts.addEventListener("change", updateUIState);

  el.manifestFilesInput.addEventListener("change", (event) => {
    handleManifestAndBinSelection(event.target.files);
  });

  el.manifestBuildSelect.addEventListener("change", (event) => {
    state.manifestBuildIndex = Number.parseInt(event.target.value, 10) || 0;
    updateUIState();
  });

  el.btnResetMultifile.addEventListener("click", resetMultifileState);
  attachDropZone(el.manifestDropZone, handleManifestAndBinSelection);

  applyTranslations();
  setFirmwareMode("base");
});
