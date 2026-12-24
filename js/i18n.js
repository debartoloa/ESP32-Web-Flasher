/**
 * Lightweight, zero-dependency i18n module for ESP32 OTA Web Flasher.
 * Supports IT, EN (default fallback), ES, FR, and DE.
 * Compatible with both browser ES Modules and Node.js CLI tests.
 */

export const STORAGE_KEY = "flasher_lang";
export const SUPPORTED_LANGS = ["it", "en", "es", "fr", "de"];
export const DEFAULT_LANG = "en";

export const TRANSLATIONS = {
  it: {
    "page.title": "ESP32 OTA Web Flasher",
    "hero.subtitle":
      "Uno strumento web-based per il flashing del firmware su tutta la famiglia ESP32 direttamente dal browser via USB.",
    "lang.label": "Seleziona lingua",
    "serial.checking": "Verifica Web Serial...",
    "serial.supported": "Web Serial Supportata",
    "serial.unsupported": "Web Serial Non Supportata",
    "banner.unsupportedHtml":
      "<strong>Web Serial API non disponibile.</strong> Apri questa pagina con <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> o <strong>Opera</strong> su desktop (in HTTPS o <code>localhost</code>).",

    "step1.title": "1. DISPOSITIVO",
    "step1.descHtml":
      "Collega il tuo ESP32 tramite cavo USB dati. Se non risponde, tieni premuto <strong>BOOT</strong>, premi e rilascia <strong>RESET</strong>, poi rilascia <strong>BOOT</strong>.",
    "step1.connect": "Seleziona Dispositivo USB",
    "step1.disconnect": "Disconnetti",
    "step1.connecting": "Connessione al bootloader...",
    "step1.noDevice": "Nessun dispositivo connesso",
    "step1.connected": "Connesso: {chip}",
    "step1.familyLabel": "Famiglia ESP32 (auto-rilevata alla connessione)",

    "family.esp32": "ESP32 Classico",
    "family.esp32s3": "ESP32-S3",
    "family.esp32c3": "ESP32-C3",
    "family.esp32s2": "ESP32-S2",
    "family.optionFormat": "{label} (bootloader {offset})",

    "partition.esp32": "Layout 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s3": "Layout 8MB/16MB Dual OTA",
    "partition.esp32c3": "Layout 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s2": "Layout 4MB (default): Dual OTA 1.28MB",

    "step2.title": "2. FIRMWARE",
    "step2.desc":
      "Seleziona una scheda qui sopra per configurare esclusivamente i parametri di quella modalità.",
    "step2.tabBase": "Firmware Base OTA",
    "step2.tabCustom": "Carica tuo .bin",
    "step2.tabMultifile": "Multi-File / Manifest",
    "step2.baseTitle": "{family} Base + Web OTA (v1.0.0)",
    "step2.baseSummaryHtml":
      "Include: saluto su Seriale (<code>115200</code>), Wi-Fi AP <code>ESP-Setup</code> (<code>admin1234</code>) e portale OTA su <code>http://192.168.4.1/</code>.",
    "step2.radioAppTitle": "Solo Firmware",
    "step2.radioMergedTitle": "Immagine Completa",
    "step2.dropAppHtml": "Trascina o seleziona <code>firmware.bin</code> (@ <code>0x10000</code>)...",
    "step2.dropMergedHtml":
      "Trascina o seleziona <code>firmware_merged.bin</code> (@ <code>{offset}</code>)...",
    "step2.fileReady": "File pronto: {name} ({sizeKB} KB)",
    "step2.basePartsTitle": "Componenti Primo Flash",
    "step2.basePartsCheckHtml":
      "Aggiungi automaticamente <code>bootloader.bin</code>, <code>partitions.bin</code> e <code>boot_app0.bin</code>",
    "step2.basePartsMeta": "{partition} · Bootloader {offset}",
    "step2.manifestDropHtml":
      "Trascina qui <code>manifest.json</code> e i relativi <code>.bin</code> (oppure clicca)",
    "step2.manifestLoaded": "{name} ({count} build)",
    "step2.manifestBuildLabel": "Build dal manifest",
    "step2.manifestBuildOption": "{chip} ({count} parti)",
    "step2.manualSlotsTitle": "Slot manuali con offset configurabili",
    "step2.resetBtn": "Azzera",
    "step2.slotOffsetTitle": "Offset flash (es. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)",
    "step2.slotSelectTitle": "Seleziona {label}",
    "step2.slotClearTitle": "Rimuovi file",

    "disabled.mergedNotNeeded": "Non necessario con merged.bin",
    "disabled.flashing": "Scrittura in corso...",
    "disabled.connectFirst": "Connetti prima un ESP32 via USB (Step 1)",
    "disabled.selectFirmware": "Seleziona prima un firmware valido (Step 2)",

    "map.defaultTitle": "Riepilogo Mappa Memoria",
    "map.baseDetail": "Bootloader {bootloader} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000",
    "map.mergedAutoTitle": "{family} — Rilevato file *_merged.bin",
    "map.mergedTitle": "{family} — Immagine completa",
    "map.mergedDetail":
      "Scrittura diretta all'indirizzo base {offset} senza bootloader o partizioni generiche.",
    "map.mergedWaitingTitle": "{family} — Immagine completa (merged.bin)",
    "map.mergedWaitingDetail":
      "Seleziona il file unico: verrà scritto all'indirizzo base {offset} senza sostituzioni interne.",
    "map.onlyFileTitle": "{family} — Solo file selezionato",
    "map.onlyFileDetail":
      "Seleziona un file: verrà scritto all'indirizzo base {offset} senza componenti aggiuntivi.",
    "map.manifestErrorTitle": "Errore manifest.json",
    "map.manifestReadyTitle": "Manifest pronto ({chip})",
    "map.manifestReadyDetail":
      "{count} file abbinati. Nessuna sostituzione con bootloader/partizioni interne.",
    "map.manifestLoadedTitle": "Manifest caricato ({chip})",
    "map.manualReadyTitle": "File manuali pronti",
    "map.manualReadyDetail":
      "{count} partizioni configurate. Verranno scritte senza sostituzioni interne.",
    "map.manualInvalidTitle": "Configurazione non valida",
    "map.directTitle": "Modalità diretta (nessuna sostituzione interna)",
    "map.directDetail":
      "Carica un manifest.json (ESP Web Tools) oppure assegna i singoli file binari negli slot manuali.",
    "map.readingManifestTitle": "Lettura manifest.json...",
    "map.readingManifestDetail": "Elaborazione di {name}...",

    "step3.title": "3. FLASH",
    "step3.desc":
      "Avvia la scrittura in Flash via Web Serial. Al termine la scheda verrà riavviata automaticamente con il nuovo firmware.",
    "step3.sectionTitle": "Avvio Scrittura Flash",
    "step3.flashBtn": "Flash Firmware",
    "step3.eraseCheck": "Cancella memoria e installa da zero (consigliato al primo flash)",
    "step3.preparing": "Preparazione file binari...",
    "step3.progress": "{label}: {pct}% ({written}/{total} byte)",
    "step3.doneRestarting": "Flash completato! Riavvio della scheda...",
    "step3.flashError": "Errore: {msg}",

    "console.title": "Console & Log Operazioni",
    "console.clear": "Pulisci",
    "console.ready": 'Pronto. Collega il tuo ESP32 via USB e clicca "Seleziona Dispositivo USB".',
    "preview.titlePrefix": "Componenti Flashati",
    "preview.empty": "Nessun file selezionato in Multi-File / Manifest",
    "preview.selectFile": "Seleziona file .bin...",
    "preview.tagAuto": "auto",
    "preview.tagBaseOta": "Base OTA",
    "preview.tagMergedAuto": "merged auto",
    "preview.tagFullImage": "immagine completa",
    "preview.tagCustomFw": "tuo firmware",
    "preview.tagManifest": "manifest",
    "preview.tagMissing": "MANCANTE",
    "preview.tagManual": "manuale",
    "footer.poweredByHtml":
      'Powered by <a href="https://github.com/espressif/esptool-js" target="_blank" rel="noopener noreferrer">esptool-js</a> &amp; Web Serial API',

    "log.serialUnsupported": "[ERRORE] Web Serial API non supportata da questo browser.",
    "log.selectPort": "Selezione porta seriale USB...",
    "log.deviceReadyTarget": "[OK] Dispositivo pronto: {chip} -> target selezionato: {family}",
    "log.deviceReady": "[OK] Dispositivo pronto: {chip}",
    "log.chipUnknown":
      '[AVVISO] Chip "{chip}" non riconosciuto automaticamente: verifica la famiglia selezionata nello Step 1.',
    "log.connectFailed": "[ERRORE] Connessione fallita: {msg}",
    "log.manifestOk": '[OK] Manifest "{name}" caricato ({chip}, {count} file richiesti).',
    "log.manifestErr": "[ERRORE MANIFEST] {msg}",
    "log.manifestAddedBins": "[OK] Aggiunti {count} file .bin al manifest corrente.",
    "log.manualAssigned": "[OK] Assegnati automaticamente {count} file agli slot manuali.",
    "log.manualUnrecognized":
      "[INFO] Nessun nome file standard riconosciuto: carica prima manifest.json o seleziona lo slot manuale.",
    "log.autoMergedDetected":
      '[AUTO] Rilevato file merged "{name}": modalità Immagine Completa attivata (offset base {offset}).',
    "log.readingPart": "Lettura file [{source}]: {label} ({size} byte) -> {offset}",
    "log.loadingSystem":
      "Caricamento componenti di sistema [{family}] (bootloader @ {offset}, partitions, boot_app0)...",
    "log.loadingBase": "Caricamento Firmware Base OTA [{family}]...",
    "log.mergedModeLog":
      "Modalità immagine completa ({source}) -> {family} @ {offset}, senza bootloader/partizioni generiche.",
    "log.loadingUrl": "Caricamento {label} -> {offset}...",
    "log.readingLocal": "Lettura file locale: {label} ({size} byte) -> {offset}",
    "log.writingFlash": "Avvio scrittura in Flash ({count} partizioni, eraseAll={eraseAll})...",
    "log.flashDone": "[OK] Flash completato con successo!",
    "log.rebootAdvice":
      "Scheda riavviata. Se hai installato il Firmware Base OTA, collegati al Wi-Fi 'ESP-Setup' (password: admin1234) e apri http://192.168.4.1/",
    "log.flashError": "[ERRORE FLASH] {msg}",
    "log.sourceAuto": "rilevato *_merged.bin",
    "log.sourceUser": "scelta utente",

    "err.downloadFailed": "Impossibile scaricare {url} (HTTP {status})",
    "err.multifileIncomplete": "Configurazione Multi-File non completa.",

    "pwa.installBtn": "Installa App",
    "pwa.installTitle": "Installa ESP32 OTA Web Flasher sul dispositivo",
    "pwa.installIosHint": "Apri in Safari, tocca Condividi → Aggiungi alla schermata Home.",
    "pwa.installOtherHint": "Apri il menu del browser (⋮) → Installa app (no incognito).",
    "pwa.installedToast": "[OK] App installata correttamente!",
    "pwa.closeHint": "OK",
  },

  en: {
    "page.title": "ESP32 OTA Web Flasher",
    "hero.subtitle":
      "A web-based tool for flashing firmware to the entire ESP32 family directly from your browser via USB.",
    "lang.label": "Select language",
    "serial.checking": "Checking Web Serial...",
    "serial.supported": "Web Serial Supported",
    "serial.unsupported": "Web Serial Not Supported",
    "banner.unsupportedHtml":
      "<strong>Web Serial API unavailable.</strong> Open this page with <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong>, or <strong>Opera</strong> on desktop (over HTTPS or <code>localhost</code>).",

    "step1.title": "1. DEVICE",
    "step1.descHtml":
      "Connect your ESP32 via a data USB cable. If it does not respond, hold <strong>BOOT</strong>, press and release <strong>RESET</strong>, then release <strong>BOOT</strong>.",
    "step1.connect": "Select USB Device",
    "step1.disconnect": "Disconnect",
    "step1.connecting": "Connecting to bootloader...",
    "step1.noDevice": "No device connected",
    "step1.connected": "Connected: {chip}",
    "step1.familyLabel": "ESP32 family (auto-detected on connect)",

    "family.esp32": "ESP32 Classic",
    "family.esp32s3": "ESP32-S3",
    "family.esp32c3": "ESP32-C3",
    "family.esp32s2": "ESP32-S2",
    "family.optionFormat": "{label} (bootloader {offset})",

    "partition.esp32": "4MB layout (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s3": "8MB/16MB Dual OTA layout",
    "partition.esp32c3": "4MB layout (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s2": "4MB layout (default): Dual OTA 1.28MB",

    "step2.title": "2. FIRMWARE",
    "step2.desc": "Select a tab above to configure only the settings for that flashing mode.",
    "step2.tabBase": "Base OTA Firmware",
    "step2.tabCustom": "Upload your .bin",
    "step2.tabMultifile": "Multi-File / Manifest",
    "step2.baseTitle": "{family} Base + Web OTA (v1.0.0)",
    "step2.baseSummaryHtml":
      "Includes: Serial greeting (<code>115200</code>), Wi-Fi AP <code>ESP-Setup</code> (<code>admin1234</code>), and OTA portal at <code>http://192.168.4.1/</code>.",
    "step2.radioAppTitle": "Firmware Only",
    "step2.radioMergedTitle": "Complete Image",
    "step2.dropAppHtml": "Drop or select <code>firmware.bin</code> (@ <code>0x10000</code>)...",
    "step2.dropMergedHtml":
      "Drop or select <code>firmware_merged.bin</code> (@ <code>{offset}</code>)...",
    "step2.fileReady": "File ready: {name} ({sizeKB} KB)",
    "step2.basePartsTitle": "First-Flash Components",
    "step2.basePartsCheckHtml":
      "Automatically add <code>bootloader.bin</code>, <code>partitions.bin</code>, and <code>boot_app0.bin</code>",
    "step2.basePartsMeta": "{partition} · Bootloader {offset}",
    "step2.manifestDropHtml":
      "Drop <code>manifest.json</code> and its <code>.bin</code> files here (or click)",
    "step2.manifestLoaded": "{name} ({count} build)",
    "step2.manifestBuildLabel": "Build from manifest",
    "step2.manifestBuildOption": "{chip} ({count} parts)",
    "step2.manualSlotsTitle": "Manual slots with custom offsets",
    "step2.resetBtn": "Reset",
    "step2.slotOffsetTitle": "Flash offset (e.g. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)",
    "step2.slotSelectTitle": "Select {label}",
    "step2.slotClearTitle": "Remove file",

    "disabled.mergedNotNeeded": "Not needed with merged.bin",
    "disabled.flashing": "Flashing in progress...",
    "disabled.connectFirst": "Connect an ESP32 via USB first (Step 1)",
    "disabled.selectFirmware": "Select a valid firmware first (Step 2)",

    "map.defaultTitle": "Memory Map Summary",
    "map.baseDetail": "Bootloader {bootloader} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000",
    "map.mergedAutoTitle": "{family} — Detected *_merged.bin file",
    "map.mergedTitle": "{family} — Complete image",
    "map.mergedDetail":
      "Direct write at base address {offset} without generic bootloader or partitions.",
    "map.mergedWaitingTitle": "{family} — Complete image (merged.bin)",
    "map.mergedWaitingDetail":
      "Select the single image: it will be written at base address {offset} with no internal substitutions.",
    "map.onlyFileTitle": "{family} — Selected file only",
    "map.onlyFileDetail":
      "Select a file: it will be written at base address {offset} without extra components.",
    "map.manifestErrorTitle": "manifest.json error",
    "map.manifestReadyTitle": "Manifest ready ({chip})",
    "map.manifestReadyDetail":
      "{count} files matched. No substitution with internal bootloader/partitions.",
    "map.manifestLoadedTitle": "Manifest loaded ({chip})",
    "map.manualReadyTitle": "Manual files ready",
    "map.manualReadyDetail":
      "{count} partitions configured. They will be written without internal substitutions.",
    "map.manualInvalidTitle": "Invalid configuration",
    "map.directTitle": "Direct mode (no internal substitution)",
    "map.directDetail":
      "Upload a manifest.json (ESP Web Tools) or assign individual binary files in the manual slots.",
    "map.readingManifestTitle": "Reading manifest.json...",
    "map.readingManifestDetail": "Processing {name}...",

    "step3.title": "3. FLASH",
    "step3.desc":
      "Start flashing over Web Serial. When finished, the board will reboot automatically with the new firmware.",
    "step3.sectionTitle": "Start Flash Write",
    "step3.flashBtn": "Flash Firmware",
    "step3.eraseCheck": "Erase flash and install from scratch (recommended for first flash)",
    "step3.preparing": "Preparing binary files...",
    "step3.progress": "{label}: {pct}% ({written}/{total} bytes)",
    "step3.doneRestarting": "Flash complete! Rebooting board...",
    "step3.flashError": "Error: {msg}",

    "console.title": "Console & Operation Log",
    "console.clear": "Clear",
    "console.ready": 'Ready. Connect your ESP32 via USB and click "Select USB Device".',
    "preview.titlePrefix": "Flashed Components",
    "preview.empty": "No files selected in Multi-File / Manifest",
    "preview.selectFile": "Select .bin file...",
    "preview.tagAuto": "auto",
    "preview.tagBaseOta": "Base OTA",
    "preview.tagMergedAuto": "merged auto",
    "preview.tagFullImage": "complete image",
    "preview.tagCustomFw": "your firmware",
    "preview.tagManifest": "manifest",
    "preview.tagMissing": "MISSING",
    "preview.tagManual": "manual",
    "footer.poweredByHtml":
      'Powered by <a href="https://github.com/espressif/esptool-js" target="_blank" rel="noopener noreferrer">esptool-js</a> &amp; Web Serial API',

    "log.serialUnsupported": "[ERROR] Web Serial API is not supported by this browser.",
    "log.selectPort": "Selecting USB serial port...",
    "log.deviceReadyTarget": "[OK] Device ready: {chip} -> selected target: {family}",
    "log.deviceReady": "[OK] Device ready: {chip}",
    "log.chipUnknown":
      '[WARNING] Chip "{chip}" not recognized automatically: verify the family selected in Step 1.',
    "log.connectFailed": "[ERROR] Connection failed: {msg}",
    "log.manifestOk": '[OK] Manifest "{name}" loaded ({chip}, {count} files required).',
    "log.manifestErr": "[MANIFEST ERROR] {msg}",
    "log.manifestAddedBins": "[OK] Added {count} .bin file(s) to current manifest.",
    "log.manualAssigned": "[OK] Automatically assigned {count} file(s) to manual slots.",
    "log.manualUnrecognized":
      "[INFO] No standard filenames recognized: load manifest.json first or select a manual slot.",
    "log.autoMergedDetected":
      '[AUTO] Detected merged file "{name}": Complete Image mode enabled (base offset {offset}).',
    "log.readingPart": "Reading file [{source}]: {label} ({size} bytes) -> {offset}",
    "log.loadingSystem":
      "Loading system components [{family}] (bootloader @ {offset}, partitions, boot_app0)...",
    "log.loadingBase": "Loading Base OTA Firmware [{family}]...",
    "log.mergedModeLog":
      "Complete image mode ({source}) -> {family} @ {offset}, skipping generic bootloader/partitions.",
    "log.loadingUrl": "Loading {label} -> {offset}...",
    "log.readingLocal": "Reading local file: {label} ({size} bytes) -> {offset}",
    "log.writingFlash": "Starting Flash write ({count} partitions, eraseAll={eraseAll})...",
    "log.flashDone": "[OK] Flash completed successfully!",
    "log.rebootAdvice":
      "Board rebooted. If you installed Base OTA Firmware, connect to Wi-Fi 'ESP-Setup' (password: admin1234) and open http://192.168.4.1/",
    "log.flashError": "[FLASH ERROR] {msg}",
    "log.sourceAuto": "detected *_merged.bin",
    "log.sourceUser": "user selection",

    "err.downloadFailed": "Unable to download {url} (HTTP {status})",
    "err.multifileIncomplete": "Multi-File configuration is incomplete.",

    "pwa.installBtn": "Install App",
    "pwa.installTitle": "Install ESP32 OTA Web Flasher on your device",
    "pwa.installIosHint": "Open in Safari, tap Share → Add to Home Screen.",
    "pwa.installOtherHint": "Open the browser menu (⋮) → Install app (not incognito).",
    "pwa.installedToast": "[OK] App installed successfully!",
    "pwa.closeHint": "OK",
  },

  es: {
    "page.title": "ESP32 OTA Web Flasher",
    "hero.subtitle":
      "Una herramienta web para flashear firmware en toda la familia ESP32 directamente desde el navegador por USB.",
    "lang.label": "Seleccionar idioma",
    "serial.checking": "Comprobando Web Serial...",
    "serial.supported": "Web Serial Compatible",
    "serial.unsupported": "Web Serial No Compatible",
    "banner.unsupportedHtml":
      "<strong>Web Serial API no disponible.</strong> Abre esta página con <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> u <strong>Opera</strong> en escritorio (HTTPS o <code>localhost</code>).",

    "step1.title": "1. DISPOSITIVO",
    "step1.descHtml":
      "Conecta tu ESP32 mediante cable USB de datos. Si no responde, mantén pulsado <strong>BOOT</strong>, pulsa y suelta <strong>RESET</strong>, y luego suelta <strong>BOOT</strong>.",
    "step1.connect": "Seleccionar Dispositivo USB",
    "step1.disconnect": "Desconectar",
    "step1.connecting": "Conectando al bootloader...",
    "step1.noDevice": "Ningún dispositivo conectado",
    "step1.connected": "Conectado: {chip}",
    "step1.familyLabel": "Familia ESP32 (autodetectada al conectar)",

    "family.esp32": "ESP32 Clásico",
    "family.esp32s3": "ESP32-S3",
    "family.esp32c3": "ESP32-C3",
    "family.esp32s2": "ESP32-S2",
    "family.optionFormat": "{label} (bootloader {offset})",

    "partition.esp32": "Diseño 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s3": "Diseño 8MB/16MB Dual OTA",
    "partition.esp32c3": "Diseño 4MB (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s2": "Diseño 4MB (default): Dual OTA 1.28MB",

    "step2.title": "2. FIRMWARE",
    "step2.desc":
      "Selecciona una pestaña arriba para configurar solo los parámetros de ese modo.",
    "step2.tabBase": "Firmware Base OTA",
    "step2.tabCustom": "Subir tu .bin",
    "step2.tabMultifile": "Multi-Archivo / Manifest",
    "step2.baseTitle": "{family} Base + Web OTA (v1.0.0)",
    "step2.baseSummaryHtml":
      "Incluye: saludo por Serie (<code>115200</code>), AP Wi-Fi <code>ESP-Setup</code> (<code>admin1234</code>) y portal OTA en <code>http://192.168.4.1/</code>.",
    "step2.radioAppTitle": "Solo Firmware",
    "step2.radioMergedTitle": "Imagen Completa",
    "step2.dropAppHtml":
      "Arrastra o selecciona <code>firmware.bin</code> (@ <code>0x10000</code>)...",
    "step2.dropMergedHtml":
      "Arrastra o selecciona <code>firmware_merged.bin</code> (@ <code>{offset}</code>)...",
    "step2.fileReady": "Archivo listo: {name} ({sizeKB} KB)",
    "step2.basePartsTitle": "Componentes Primer Flash",
    "step2.basePartsCheckHtml":
      "Añadir automáticamente <code>bootloader.bin</code>, <code>partitions.bin</code> y <code>boot_app0.bin</code>",
    "step2.basePartsMeta": "{partition} · Bootloader {offset}",
    "step2.manifestDropHtml":
      "Arrastra aquí <code>manifest.json</code> y sus archivos <code>.bin</code> (o haz clic)",
    "step2.manifestLoaded": "{name} ({count} build)",
    "step2.manifestBuildLabel": "Build del manifest",
    "step2.manifestBuildOption": "{chip} ({count} partes)",
    "step2.manualSlotsTitle": "Ranuras manuales con offsets configurables",
    "step2.resetBtn": "Limpiar",
    "step2.slotOffsetTitle": "Offset flash (ej. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)",
    "step2.slotSelectTitle": "Seleccionar {label}",
    "step2.slotClearTitle": "Quitar archivo",

    "disabled.mergedNotNeeded": "No necesario con merged.bin",
    "disabled.flashing": "Escritura en curso...",
    "disabled.connectFirst": "Conecta primero un ESP32 por USB (Paso 1)",
    "disabled.selectFirmware": "Selecciona primero un firmware válido (Paso 2)",

    "map.defaultTitle": "Resumen del Mapa de Memoria",
    "map.baseDetail": "Bootloader {bootloader} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000",
    "map.mergedAutoTitle": "{family} — Archivo *_merged.bin detectado",
    "map.mergedTitle": "{family} — Imagen completa",
    "map.mergedDetail":
      "Escritura directa en la dirección base {offset} sin bootloader ni particiones genéricas.",
    "map.mergedWaitingTitle": "{family} — Imagen completa (merged.bin)",
    "map.mergedWaitingDetail":
      "Selecciona el archivo único: se escribirá en la dirección base {offset} sin sustituciones internas.",
    "map.onlyFileTitle": "{family} — Solo archivo seleccionado",
    "map.onlyFileDetail":
      "Selecciona un archivo: se escribirá en la dirección base {offset} sin componentes adicionales.",
    "map.manifestErrorTitle": "Error en manifest.json",
    "map.manifestReadyTitle": "Manifest listo ({chip})",
    "map.manifestReadyDetail":
      "{count} archivos emparejados. Sin sustitución por bootloader/particiones internas.",
    "map.manifestLoadedTitle": "Manifest cargado ({chip})",
    "map.manualReadyTitle": "Archivos manuales listos",
    "map.manualReadyDetail":
      "{count} particiones configuradas. Se escribirán sin sustituciones internas.",
    "map.manualInvalidTitle": "Configuración no válida",
    "map.directTitle": "Modo directo (sin sustitución interna)",
    "map.directDetail":
      "Sube un manifest.json (ESP Web Tools) o asigna los archivos binarios en las ranuras manuales.",
    "map.readingManifestTitle": "Leyendo manifest.json...",
    "map.readingManifestDetail": "Procesando {name}...",

    "step3.title": "3. FLASH",
    "step3.desc":
      "Inicia la escritura en Flash mediante Web Serial. Al terminar, la placa se reiniciará automáticamente con el nuevo firmware.",
    "step3.sectionTitle": "Iniciar Escritura Flash",
    "step3.flashBtn": "Flashear Firmware",
    "step3.eraseCheck": "Borrar memoria e instalar desde cero (recomendado en el primer flash)",
    "step3.preparing": "Preparando archivos binarios...",
    "step3.progress": "{label}: {pct}% ({written}/{total} bytes)",
    "step3.doneRestarting": "¡Flash completado! Reiniciando placa...",
    "step3.flashError": "Error: {msg}",

    "console.title": "Consola y Registro",
    "console.clear": "Limpiar",
    "console.ready": 'Listo. Conecta tu ESP32 por USB y haz clic en "Seleccionar Dispositivo USB".',
    "preview.titlePrefix": "Componentes Flasheados",
    "preview.empty": "Ningún archivo seleccionado en Multi-Archivo / Manifest",
    "preview.selectFile": "Seleccionar archivo .bin...",
    "preview.tagAuto": "auto",
    "preview.tagBaseOta": "Base OTA",
    "preview.tagMergedAuto": "merged auto",
    "preview.tagFullImage": "imagen completa",
    "preview.tagCustomFw": "tu firmware",
    "preview.tagManifest": "manifest",
    "preview.tagMissing": "FALTA",
    "preview.tagManual": "manual",
    "footer.poweredByHtml":
      'Powered by <a href="https://github.com/espressif/esptool-js" target="_blank" rel="noopener noreferrer">esptool-js</a> &amp; Web Serial API',

    "log.serialUnsupported": "[ERROR] Web Serial API no es compatible con este navegador.",
    "log.selectPort": "Seleccionando puerto serie USB...",
    "log.deviceReadyTarget": "[OK] Dispositivo listo: {chip} -> destino seleccionado: {family}",
    "log.deviceReady": "[OK] Dispositivo listo: {chip}",
    "log.chipUnknown":
      '[AVISO] Chip "{chip}" no reconocido automáticamente: verifica la familia seleccionada en el Paso 1.',
    "log.connectFailed": "[ERROR] Conexión fallida: {msg}",
    "log.manifestOk": '[OK] Manifest "{name}" cargado ({chip}, {count} archivos requeridos).',
    "log.manifestErr": "[ERROR DE MANIFEST] {msg}",
    "log.manifestAddedBins": "[OK] Se añadieron {count} archivo(s) .bin al manifest actual.",
    "log.manualAssigned": "[OK] Se asignaron automáticamente {count} archivo(s) a las ranuras manuales.",
    "log.manualUnrecognized":
      "[INFO] No se reconocieron nombres estándar: carga manifest.json primero o selecciona una ranura manual.",
    "log.autoMergedDetected":
      '[AUTO] Archivo merged detectado "{name}": modo Imagen Completa activado (offset base {offset}).',
    "log.readingPart": "Leyendo archivo [{source}]: {label} ({size} bytes) -> {offset}",
    "log.loadingSystem":
      "Cargando componentes del sistema [{family}] (bootloader @ {offset}, partitions, boot_app0)...",
    "log.loadingBase": "Cargando Firmware Base OTA [{family}]...",
    "log.mergedModeLog":
      "Modo imagen completa ({source}) -> {family} @ {offset}, sin bootloader/particiones genéricas.",
    "log.loadingUrl": "Cargando {label} -> {offset}...",
    "log.readingLocal": "Leyendo archivo local: {label} ({size} bytes) -> {offset}",
    "log.writingFlash": "Iniciando escritura en Flash ({count} particiones, eraseAll={eraseAll})...",
    "log.flashDone": "[OK] ¡Flash completado con éxito!",
    "log.rebootAdvice":
      "Placa reiniciada. Si instalaste el Firmware Base OTA, conéctate al Wi-Fi 'ESP-Setup' (contraseña: admin1234) y abre http://192.168.4.1/",
    "log.flashError": "[ERROR DE FLASH] {msg}",
    "log.sourceAuto": "detectado *_merged.bin",
    "log.sourceUser": "selección del usuario",

    "err.downloadFailed": "No se pudo descargar {url} (HTTP {status})",
    "err.multifileIncomplete": "La configuración Multi-Archivo está incompleta.",

    "pwa.installBtn": "Instalar App",
    "pwa.installTitle": "Instalar ESP32 OTA Web Flasher en tu dispositivo",
    "pwa.installIosHint": "Abre en Safari, toca Compartir → Añadir a pantalla de inicio.",
    "pwa.installOtherHint": "Abre el menú del navegador (⋮) → Instalar app (no incógnito).",
    "pwa.installedToast": "[OK] ¡App instalada correctamente!",
    "pwa.closeHint": "OK",
  },

  fr: {
    "page.title": "ESP32 OTA Web Flasher",
    "hero.subtitle":
      "Un outil web pour flasher le firmware sur toute la famille ESP32 directement depuis le navigateur via USB.",
    "lang.label": "Choisir la langue",
    "serial.checking": "Vérification Web Serial...",
    "serial.supported": "Web Serial Pris en charge",
    "serial.unsupported": "Web Serial Non pris en charge",
    "banner.unsupportedHtml":
      "<strong>API Web Serial indisponible.</strong> Ouvrez cette page avec <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> ou <strong>Opera</strong> sur ordinateur (HTTPS ou <code>localhost</code>).",

    "step1.title": "1. APPAREIL",
    "step1.descHtml":
      "Connectez votre ESP32 via un câble USB de données. S'il ne répond pas, maintenez <strong>BOOT</strong>, appuyez puis relâchez <strong>RESET</strong>, puis relâchez <strong>BOOT</strong>.",
    "step1.connect": "Sélectionner un Périphérique USB",
    "step1.disconnect": "Déconnecter",
    "step1.connecting": "Connexion au bootloader...",
    "step1.noDevice": "Aucun appareil connecté",
    "step1.connected": "Connecté : {chip}",
    "step1.familyLabel": "Famille ESP32 (détectée à la connexion)",

    "family.esp32": "ESP32 Classique",
    "family.esp32s3": "ESP32-S3",
    "family.esp32c3": "ESP32-C3",
    "family.esp32s2": "ESP32-S2",
    "family.optionFormat": "{label} (bootloader {offset})",

    "partition.esp32": "Schéma 4Mo (min_spiffs) : Dual OTA 1.9Mo + FS",
    "partition.esp32s3": "Schéma 8Mo/16Mo Dual OTA",
    "partition.esp32c3": "Schéma 4Mo (min_spiffs) : Dual OTA 1.9Mo + FS",
    "partition.esp32s2": "Schéma 4Mo (default) : Dual OTA 1.28Mo",

    "step2.title": "2. FIRMWARE",
    "step2.desc":
      "Sélectionnez un onglet ci-dessus pour configurer uniquement les options de ce mode.",
    "step2.tabBase": "Firmware Base OTA",
    "step2.tabCustom": "Importer votre .bin",
    "step2.tabMultifile": "Multi-Fichiers / Manifest",
    "step2.baseTitle": "{family} Base + Web OTA (v1.0.0)",
    "step2.baseSummaryHtml":
      "Inclut : message Série (<code>115200</code>), AP Wi-Fi <code>ESP-Setup</code> (<code>admin1234</code>) et portail OTA sur <code>http://192.168.4.1/</code>.",
    "step2.radioAppTitle": "Firmware Seul",
    "step2.radioMergedTitle": "Image Complète",
    "step2.dropAppHtml":
      "Déposez ou sélectionnez <code>firmware.bin</code> (@ <code>0x10000</code>)...",
    "step2.dropMergedHtml":
      "Déposez ou sélectionnez <code>firmware_merged.bin</code> (@ <code>{offset}</code>)...",
    "step2.fileReady": "Fichier prêt : {name} ({sizeKB} Ko)",
    "step2.basePartsTitle": "Composants Premier Flash",
    "step2.basePartsCheckHtml":
      "Ajouter automatiquement <code>bootloader.bin</code>, <code>partitions.bin</code> et <code>boot_app0.bin</code>",
    "step2.basePartsMeta": "{partition} · Bootloader {offset}",
    "step2.manifestDropHtml":
      "Déposez ici <code>manifest.json</code> et ses fichiers <code>.bin</code> (ou cliquez)",
    "step2.manifestLoaded": "{name} ({count} build)",
    "step2.manifestBuildLabel": "Build du manifest",
    "step2.manifestBuildOption": "{chip} ({count} parties)",
    "step2.manualSlotsTitle": "Emplacements manuels avec offsets configurables",
    "step2.resetBtn": "Effacer",
    "step2.slotOffsetTitle": "Offset flash (ex. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)",
    "step2.slotSelectTitle": "Sélectionner {label}",
    "step2.slotClearTitle": "Retirer le fichier",

    "disabled.mergedNotNeeded": "Non requis avec merged.bin",
    "disabled.flashing": "Écriture en cours...",
    "disabled.connectFirst": "Connectez d'abord un ESP32 via USB (Étape 1)",
    "disabled.selectFirmware": "Sélectionnez d'abord un firmware valide (Étape 2)",

    "map.defaultTitle": "Résumé de la Carte Mémoire",
    "map.baseDetail": "Bootloader {bootloader} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000",
    "map.mergedAutoTitle": "{family} — Fichier *_merged.bin détecté",
    "map.mergedTitle": "{family} — Image complète",
    "map.mergedDetail":
      "Écriture directe à l'adresse de base {offset} sans bootloader ni partitions génériques.",
    "map.mergedWaitingTitle": "{family} — Image complète (merged.bin)",
    "map.mergedWaitingDetail":
      "Sélectionnez le fichier unique : il sera écrit à l'adresse {offset} sans substitution interne.",
    "map.onlyFileTitle": "{family} — Fichier sélectionné uniquement",
    "map.onlyFileDetail":
      "Sélectionnez un fichier : il sera écrit à l'adresse {offset} sans composants supplémentaires.",
    "map.manifestErrorTitle": "Erreur manifest.json",
    "map.manifestReadyTitle": "Manifest prêt ({chip})",
    "map.manifestReadyDetail":
      "{count} fichiers associés. Aucune substitution par bootloader/partitions internes.",
    "map.manifestLoadedTitle": "Manifest chargé ({chip})",
    "map.manualReadyTitle": "Fichiers manuels prêts",
    "map.manualReadyDetail":
      "{count} partitions configurées. Elles seront écrites sans substitution interne.",
    "map.manualInvalidTitle": "Configuration invalide",
    "map.directTitle": "Mode direct (aucune substitution interne)",
    "map.directDetail":
      "Importez un manifest.json (ESP Web Tools) ou assignez les fichiers binaires dans les emplacements manuels.",
    "map.readingManifestTitle": "Lecture de manifest.json...",
    "map.readingManifestDetail": "Traitement de {name}...",

    "step3.title": "3. FLASH",
    "step3.desc":
      "Lancez le flashage via Web Serial. Une fois terminé, la carte redémarrera automatiquement avec le nouveau firmware.",
    "step3.sectionTitle": "Lancer l'Écriture Flash",
    "step3.flashBtn": "Flasher le Firmware",
    "step3.eraseCheck": "Effacer la mémoire et installer à neuf (recommandé au premier flash)",
    "step3.preparing": "Préparation des fichiers binaires...",
    "step3.progress": "{label} : {pct}% ({written}/{total} octets)",
    "step3.doneRestarting": "Flash terminé ! Redémarrage de la carte...",
    "step3.flashError": "Erreur : {msg}",

    "console.title": "Console & Journal",
    "console.clear": "Effacer",
    "console.ready": 'Prêt. Connectez votre ESP32 via USB et cliquez sur "Sélectionner un Périphérique USB".',
    "preview.titlePrefix": "Composants Flashés",
    "preview.empty": "Aucun fichier sélectionné dans Multi-Fichiers / Manifest",
    "preview.selectFile": "Sélectionner un fichier .bin...",
    "preview.tagAuto": "auto",
    "preview.tagBaseOta": "Base OTA",
    "preview.tagMergedAuto": "merged auto",
    "preview.tagFullImage": "image complète",
    "preview.tagCustomFw": "votre firmware",
    "preview.tagManifest": "manifest",
    "preview.tagMissing": "MANQUANT",
    "preview.tagManual": "manuel",
    "footer.poweredByHtml":
      'Powered by <a href="https://github.com/espressif/esptool-js" target="_blank" rel="noopener noreferrer">esptool-js</a> &amp; Web Serial API',

    "log.serialUnsupported": "[ERREUR] L'API Web Serial n'est pas prise en charge par ce navigateur.",
    "log.selectPort": "Sélection du port série USB...",
    "log.deviceReadyTarget": "[OK] Appareil prêt : {chip} -> cible sélectionnée : {family}",
    "log.deviceReady": "[OK] Appareil prêt : {chip}",
    "log.chipUnknown":
      '[ATTENTION] Puce "{chip}" non reconnue automatiquement : vérifiez la famille sélectionnée à l\'Étape 1.',
    "log.connectFailed": "[ERREUR] Échec de connexion : {msg}",
    "log.manifestOk": '[OK] Manifest "{name}" chargé ({chip}, {count} fichiers requis).',
    "log.manifestErr": "[ERREUR MANIFEST] {msg}",
    "log.manifestAddedBins": "[OK] {count} fichier(s) .bin ajouté(s) au manifest actuel.",
    "log.manualAssigned": "[OK] {count} fichier(s) assigné(s) automatiquement aux emplacements manuels.",
    "log.manualUnrecognized":
      "[INFO] Aucun nom de fichier standard reconnu : chargez d'abord manifest.json ou choisissez un emplacement manuel.",
    "log.autoMergedDetected":
      '[AUTO] Fichier merged détecté "{name}" : mode Image Complète activé (offset de base {offset}).',
    "log.readingPart": "Lecture du fichier [{source}] : {label} ({size} octets) -> {offset}",
    "log.loadingSystem":
      "Chargement des composants système [{family}] (bootloader @ {offset}, partitions, boot_app0)...",
    "log.loadingBase": "Chargement du Firmware Base OTA [{family}]...",
    "log.mergedModeLog":
      "Mode image complète ({source}) -> {family} @ {offset}, sans bootloader/partitions génériques.",
    "log.loadingUrl": "Chargement {label} -> {offset}...",
    "log.readingLocal": "Lecture du fichier local : {label} ({size} octets) -> {offset}",
    "log.writingFlash": "Démarrage de l'écriture Flash ({count} partitions, eraseAll={eraseAll})...",
    "log.flashDone": "[OK] Flash terminé avec succès !",
    "log.rebootAdvice":
      "Carte redémarrée. Si vous avez installé le Firmware Base OTA, connectez-vous au Wi-Fi 'ESP-Setup' (mot de passe : admin1234) et ouvrez http://192.168.4.1/",
    "log.flashError": "[ERREUR FLASH] {msg}",
    "log.sourceAuto": "détecté *_merged.bin",
    "log.sourceUser": "choix utilisateur",

    "err.downloadFailed": "Impossible de télécharger {url} (HTTP {status})",
    "err.multifileIncomplete": "Configuration Multi-Fichiers incomplète.",

    "pwa.installBtn": "Installer l'App",
    "pwa.installTitle": "Installer ESP32 OTA Web Flasher sur votre appareil",
    "pwa.installIosHint": "Ouvrez dans Safari, touchez Partager → Sur l'écran d'accueil.",
    "pwa.installOtherHint": "Ouvrez le menu du navigateur (⋮) → Installer l'application (hors navigation privée).",
    "pwa.installedToast": "[OK] Application installée avec succès !",
    "pwa.closeHint": "OK",
  },

  de: {
    "page.title": "ESP32 OTA Web Flasher",
    "hero.subtitle":
      "Ein webbasiertes Tool zum Flashen von Firmware auf die gesamte ESP32-Familie direkt aus dem Browser per USB.",
    "lang.label": "Sprache wählen",
    "serial.checking": "Prüfe Web Serial...",
    "serial.supported": "Web Serial Unterstützt",
    "serial.unsupported": "Web Serial Nicht unterstützt",
    "banner.unsupportedHtml":
      "<strong>Web Serial API nicht verfügbar.</strong> Öffne diese Seite mit <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> oder <strong>Opera</strong> auf dem Desktop (HTTPS oder <code>localhost</code>).",

    "step1.title": "1. GERÄT",
    "step1.descHtml":
      "Verbinde deinen ESP32 mit einem USB-Datenkabel. Wenn er nicht antwortet, halte <strong>BOOT</strong> gedrückt, drücke und löse <strong>RESET</strong>, und lasse dann <strong>BOOT</strong> los.",
    "step1.connect": "USB-Gerät auswählen",
    "step1.disconnect": "Trennen",
    "step1.connecting": "Verbinde mit Bootloader...",
    "step1.noDevice": "Kein Gerät verbunden",
    "step1.connected": "Verbunden: {chip}",
    "step1.familyLabel": "ESP32-Familie (automatisch beim Verbinden erkannt)",

    "family.esp32": "ESP32 Klassisch",
    "family.esp32s3": "ESP32-S3",
    "family.esp32c3": "ESP32-C3",
    "family.esp32s2": "ESP32-S2",
    "family.optionFormat": "{label} (Bootloader {offset})",

    "partition.esp32": "4MB-Layout (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s3": "8MB/16MB Dual OTA-Layout",
    "partition.esp32c3": "4MB-Layout (min_spiffs): Dual OTA 1.9MB + FS",
    "partition.esp32s2": "4MB-Layout (default): Dual OTA 1.28MB",

    "step2.title": "2. FIRMWARE",
    "step2.desc":
      "Wähle oben einen Tab, um ausschließlich die Optionen dieses Modus zu konfigurieren.",
    "step2.tabBase": "Basis-OTA-Firmware",
    "step2.tabCustom": "Eigene .bin",
    "step2.tabMultifile": "Multi-File / Manifest",
    "step2.baseTitle": "{family} Basis + Web OTA (v1.0.0)",
    "step2.baseSummaryHtml":
      "Enthält: Serielle Begrüßung (<code>115200</code>), WLAN-AP <code>ESP-Setup</code> (<code>admin1234</code>) und OTA-Portal unter <code>http://192.168.4.1/</code>.",
    "step2.radioAppTitle": "Nur Firmware",
    "step2.radioMergedTitle": "Komplettimage",
    "step2.dropAppHtml":
      "Ziehe oder wähle <code>firmware.bin</code> (@ <code>0x10000</code>)...",
    "step2.dropMergedHtml":
      "Ziehe oder wähle <code>firmware_merged.bin</code> (@ <code>{offset}</code>)...",
    "step2.fileReady": "Datei bereit: {name} ({sizeKB} KB)",
    "step2.basePartsTitle": "Erst-Flash-Komponenten",
    "step2.basePartsCheckHtml":
      "Automatisch <code>bootloader.bin</code>, <code>partitions.bin</code> und <code>boot_app0.bin</code> hinzufügen",
    "step2.basePartsMeta": "{partition} · Bootloader {offset}",
    "step2.manifestDropHtml":
      "Ziehe <code>manifest.json</code> und zugehörige <code>.bin</code>-Dateien hierher (oder klicken)",
    "step2.manifestLoaded": "{name} ({count} Build)",
    "step2.manifestBuildLabel": "Build aus dem Manifest",
    "step2.manifestBuildOption": "{chip} ({count} Teile)",
    "step2.manualSlotsTitle": "Manuelle Slots mit konfigurierbaren Offsets",
    "step2.resetBtn": "Zurücksetzen",
    "step2.slotOffsetTitle": "Flash-Offset (z. B. 0x0, 0x1000, 0x8000, 0xE000, 0x10000)",
    "step2.slotSelectTitle": "{label} auswählen",
    "step2.slotClearTitle": "Datei entfernen",

    "disabled.mergedNotNeeded": "Nicht nötig mit merged.bin",
    "disabled.flashing": "Schreibvorgang läuft...",
    "disabled.connectFirst": "Zuerst einen ESP32 per USB verbinden (Schritt 1)",
    "disabled.selectFirmware": "Zuerst eine gültige Firmware wählen (Schritt 2)",

    "map.defaultTitle": "Speicherlayout-Übersicht",
    "map.baseDetail": "Bootloader {bootloader} · Partitions 0x8000 · boot_app0 0xE000 · App 0x10000",
    "map.mergedAutoTitle": "{family} — Datei *_merged.bin erkannt",
    "map.mergedTitle": "{family} — Komplettimage",
    "map.mergedDetail":
      "Direktes Schreiben ab Basisadresse {offset} ohne generischen Bootloader oder Partitionen.",
    "map.mergedWaitingTitle": "{family} — Komplettimage (merged.bin)",
    "map.mergedWaitingDetail":
      "Einzeldatei wählen: wird ab Basisadresse {offset} ohne interne Ersetzungen geschrieben.",
    "map.onlyFileTitle": "{family} — Nur ausgewählte Datei",
    "map.onlyFileDetail":
      "Datei wählen: wird ab Basisadresse {offset} ohne Zusatzkomponenten geschrieben.",
    "map.manifestErrorTitle": "manifest.json-Fehler",
    "map.manifestReadyTitle": "Manifest bereit ({chip})",
    "map.manifestReadyDetail":
      "{count} Dateien zugeordnet. Keine Ersetzung durch internen Bootloader/Partitionen.",
    "map.manifestLoadedTitle": "Manifest geladen ({chip})",
    "map.manualReadyTitle": "Manuelle Dateien bereit",
    "map.manualReadyDetail":
      "{count} Partitionen konfiguriert. Werden ohne interne Ersetzungen geschrieben.",
    "map.manualInvalidTitle": "Ungültige Konfiguration",
    "map.directTitle": "Direktmodus (keine interne Ersetzung)",
    "map.directDetail":
      "Lade eine manifest.json (ESP Web Tools) hoch oder weise die Binärdateien den manuellen Slots zu.",
    "map.readingManifestTitle": "Lese manifest.json...",
    "map.readingManifestDetail": "Verarbeite {name}...",

    "step3.title": "3. FLASH",
    "step3.desc":
      "Starte das Flashen über Web Serial. Danach wird das Board automatisch mit der neuen Firmware neu gestartet.",
    "step3.sectionTitle": "Flash-Schreibvorgang starten",
    "step3.flashBtn": "Firmware Flashen",
    "step3.eraseCheck": "Speicher löschen und neu installieren (empfohlen beim ersten Flash)",
    "step3.preparing": "Binärdateien werden vorbereitet...",
    "step3.progress": "{label}: {pct}% ({written}/{total} Bytes)",
    "step3.doneRestarting": "Flash abgeschlossen! Board wird neu gestartet...",
    "step3.flashError": "Fehler: {msg}",

    "console.title": "Konsole & Protokoll",
    "console.clear": "Leeren",
    "console.ready": 'Bereit. Verbinde deinen ESP32 per USB und klicke auf "USB-Gerät auswählen".',
    "preview.titlePrefix": "Geflashte Komponenten",
    "preview.empty": "Keine Dateien in Multi-File / Manifest ausgewählt",
    "preview.selectFile": ".bin-Datei auswählen...",
    "preview.tagAuto": "auto",
    "preview.tagBaseOta": "Basis OTA",
    "preview.tagMergedAuto": "merged auto",
    "preview.tagFullImage": "Komplettimage",
    "preview.tagCustomFw": "eigene Firmware",
    "preview.tagManifest": "Manifest",
    "preview.tagMissing": "FEHLT",
    "preview.tagManual": "manuell",
    "footer.poweredByHtml":
      'Powered by <a href="https://github.com/espressif/esptool-js" target="_blank" rel="noopener noreferrer">esptool-js</a> &amp; Web Serial API',

    "log.serialUnsupported": "[FEHLER] Web Serial API wird von diesem Browser nicht unterstützt.",
    "log.selectPort": "USB-Seriellport wird ausgewählt...",
    "log.deviceReadyTarget": "[OK] Gerät bereit: {chip} -> Ziel gewählt: {family}",
    "log.deviceReady": "[OK] Gerät bereit: {chip}",
    "log.chipUnknown":
      '[WARNUNG] Chip "{chip}" nicht automatisch erkannt: überprüfe die in Schritt 1 gewählte Familie.',
    "log.connectFailed": "[FEHLER] Verbindung fehlgeschlagen: {msg}",
    "log.manifestOk": '[OK] Manifest "{name}" geladen ({chip}, {count} Dateien erforderlich).',
    "log.manifestErr": "[MANIFEST-FEHLER] {msg}",
    "log.manifestAddedBins": "[OK] {count} .bin-Datei(en) zum aktuellen Manifest hinzugefügt.",
    "log.manualAssigned": "[OK] {count} Datei(en) automatisch den manuellen Slots zugewiesen.",
    "log.manualUnrecognized":
      "[INFO] Keine Standard-Dateinamen erkannt: lade zuerst manifest.json oder wähle einen manuellen Slot.",
    "log.autoMergedDetected":
      '[AUTO] Merged-Datei erkannt "{name}": Komplettimage-Modus aktiviert (Basis-Offset {offset}).',
    "log.readingPart": "Lese Datei [{source}]: {label} ({size} Bytes) -> {offset}",
    "log.loadingSystem":
      "Lade Systemkomponenten [{family}] (Bootloader @ {offset}, Partitions, boot_app0)...",
    "log.loadingBase": "Lade Basis-OTA-Firmware [{family}]...",
    "log.mergedModeLog":
      "Komplettimage-Modus ({source}) -> {family} @ {offset}, ohne generischen Bootloader/Partitionen.",
    "log.loadingUrl": "Lade {label} -> {offset}...",
    "log.readingLocal": "Lese lokale Datei: {label} ({size} Bytes) -> {offset}",
    "log.writingFlash": "Starte Flash-Schreibvorgang ({count} Partitionen, eraseAll={eraseAll})...",
    "log.flashDone": "[OK] Flash erfolgreich abgeschlossen!",
    "log.rebootAdvice":
      "Board neu gestartet. Bei Basis-OTA-Firmware verbinde dich mit WLAN 'ESP-Setup' (Passwort: admin1234) und öffne http://192.168.4.1/",
    "log.flashError": "[FLASH-FEHLER] {msg}",
    "log.sourceAuto": "erkannt *_merged.bin",
    "log.sourceUser": "Benutzerauswahl",

    "err.downloadFailed": "Download von {url} fehlgeschlagen (HTTP {status})",
    "err.multifileIncomplete": "Multi-File-Konfiguration ist unvollständig.",

    "pwa.installBtn": "App installieren",
    "pwa.installTitle": "ESP32 OTA Web Flasher auf deinem Gerät installieren",
    "pwa.installIosHint": "In Safari öffnen, auf Teilen tippen → Zum Home-Bildschirm.",
    "pwa.installOtherHint": "Browser-Menü (⋮) öffnen → App installieren (nicht im Inkognito-Modus).",
    "pwa.installedToast": "[OK] App erfolgreich installiert!",
    "pwa.closeHint": "OK",
  },
};

let currentLang = DEFAULT_LANG;

export function normalizeLangCode(raw) {
  if (!raw || typeof raw !== "string") return null;
  const code = raw.trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.includes(code) ? code : null;
}

export function detectInitialLanguage({
  savedLang,
  browserLanguages,
  browserLanguage,
} = {}) {
  let stored = savedLang;
  if (stored === undefined && typeof localStorage !== "undefined") {
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
  }

  const normalizedSaved = normalizeLangCode(stored);
  if (normalizedSaved) return normalizedSaved;

  const navLangs =
    browserLanguages !== undefined
      ? browserLanguages
      : typeof navigator !== "undefined"
        ? navigator.languages
        : [];
  if (Array.isArray(navLangs)) {
    for (const candidate of navLangs) {
      const normalized = normalizeLangCode(candidate);
      if (normalized) return normalized;
    }
  }

  const navSingle =
    browserLanguage !== undefined
      ? browserLanguage
      : typeof navigator !== "undefined"
        ? navigator.language
        : null;
  const normalizedSingle = normalizeLangCode(navSingle);
  if (normalizedSingle) return normalizedSingle;

  return DEFAULT_LANG;
}

export function getCurrentLang() {
  return currentLang;
}

export function setLanguage(lang, { persist = true } = {}) {
  const normalized = normalizeLangCode(lang) || DEFAULT_LANG;
  currentLang = normalized;

  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = normalized;
  }

  if (persist && typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  return normalized;
}

export function t(key, params = {}, langOverride = null) {
  const lang = normalizeLangCode(langOverride) || currentLang || DEFAULT_LANG;
  const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];
  const fallbackDict = TRANSLATIONS[DEFAULT_LANG];
  const template = dict[key] ?? fallbackDict[key] ?? key;

  return String(template).replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

export function applyI18nToDom(root = typeof document !== "undefined" ? document : null) {
  if (!root) return;

  root.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (key) node.textContent = t(key);
  });

  root.querySelectorAll("[data-i18n-html]").forEach((node) => {
    const key = node.getAttribute("data-i18n-html");
    if (key) node.innerHTML = t(key);
  });

  root.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const key = node.getAttribute("data-i18n-placeholder");
    if (key) node.setAttribute("placeholder", t(key));
  });

  root.querySelectorAll("[data-i18n-title]").forEach((node) => {
    const key = node.getAttribute("data-i18n-title");
    if (key) node.setAttribute("title", t(key));
  });

  root.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    const key = node.getAttribute("data-i18n-aria-label");
    if (key) node.setAttribute("aria-label", t(key));
  });
}
