# Changelog

Tutte le modifiche rilevanti a questo progetto saranno documentate in questo file secondo il formato [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il [Semantic Versioning](https://semver.org/lang/it/).

## [1.5.1] - 2026-12-24

### Added
- Conformità PWA completa con isolamento GitHub Pages in `manifest.json` (`id`, `start_url`, `scope` impostati a `"/ESP32-Web-Flasher/"`), icone PNG reali opache (`192x192` e `512x512` con voci separate `any` e `maskable`), screenshot (`wide` e `narrow`), `apple-touch-icon` `180x180` inline in Base64 e `.well-known/assetlinks.json`.
- Service Worker `sw.js` Network-First (`CACHE_NAME = "esp32-flasher-v1.5.1"`) con precache di shell e icone PNG, registrato in `js/app.js` con `{ scope: "./" }` e logging esplicito `console.warn("SW registration failed:", err)`.
- Pulsante in-app **`Installa App`** nell'header con gestione `beforeinstallprompt`, `appinstalled`, nascondimento automatico in `standalone` e banner fallback tradotto (iOS Safari / altri browser).
- Nuovi test CLI `tests/pwa.test.mjs`, runner `tests/run_all.sh` e `tests/README.md`.

### Changed
- Spostato il precedente manifest ESP Web Tools in `firmware/esp-web-tools-manifest.json` e aggiornato `tests/manifest-utils.test.mjs`.
- Aggiunti meta tag anti-cache, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style="black"`, `viewport-fit=cover` e query string `?v=1.5.1` in `index.html`.
- Allineata la versione `v1.5.1` ovunque (`index.html`, `js/app.js`, `sw.js`, `CHANGELOG.md`, `README.md`, `tests/run_all.sh`).

## [1.5.0] - 2026-12-13

### Added
- Supporto multilingua completo (**i18n**) in `js/i18n.js` per **Italiano (`it`)**, **Inglese (`en`, fallback)**, **Spagnolo (`es`)**, **Francese (`fr`)** e **Tedesco (`de`)**.
- Rilevamento automatico lingua con priorità `localStorage` (`flasher_lang`) -> `navigator.languages` / `navigator.language` -> `en`, aggiornamento dinamico di `<html lang="...">`.
- Selettore lingua compatto nell'header con icona globo e cambio istantaneo senza ricaricare la pagina su tutti gli elementi statici (`data-i18n*`) e dinamici (`t(key, params)`).
- Nuova suite di test CLI `tests/i18n.test.mjs` per parità dizionari, priorità di rilevamento, interpolazione parametri e verifica di tutte le chiavi `data-i18n*` in `index.html`.

## [1.4.2] - 2026-12-13

### Fixed
- Aggiunta regola CSS globale `[hidden] { display: none !important; }` che impediva alle 3 tab di nascondersi correttamente quando sovrascritte da `display: flex` / `display: grid`.

### Changed
- Riorganizzato completamente lo Step 2 (`Firmware`) con separazione netta tra le 3 tab (`Firmware Base OTA`, `Carica tuo .bin`, `Multi-File / Manifest`) eliminando i controlli duplicati.
- Sostituite le checkbox duplicate in `Carica tuo .bin` con un selettore a 2 radio card mutuamente esclusive (`Solo Firmware` vs `Immagine Completa`), dropzone unica adattiva e box `Componenti Primo Flash` con stato disabilitato (`Non necessario con merged.bin`).
- Unificato il riquadro riepilogativo `Mappa Memoria` in fondo allo Step 2 prima dell'avvio Flash.

## [1.4.1] - 2026-12-13

### Changed
- Migliorata la gerarchia visiva UI/UX introducendo lo stato disabilitato ("ingrigito") con classe `.section-disabled` (`opacity: 0.42`, `filter: grayscale(85%)`, `cursor: not-allowed`, blocco interazioni e attributo `disabled` su tutti i controlli interni) e transizione fluida (`0.2s ease`).
- Applicata mutua esclusione visiva con badge espliciti tra modalità `merged.bin` / immagine completa e opzioni primo flash (`bootloader.bin`, `partitions.bin`, `boot_app0.bin`) / slot separati, oltre al blocco visivo dello Step 3 finché non sono soddisfatti i prerequisiti (dispositivo USB connesso e firmware pronto).
- Aggiunto helper testabile `computeUiDisabledStates` in `js/manifest-utils.js` e relativi test CLI in `tests/manifest-utils.test.mjs`.

## [1.4.0] - 2026-12-12

### Added
- Rilevamento automatico dei file `*_merged.bin` e nuova opzione **Immagine completa (bootloader + partizioni inclusi)** nella modalità `Carica tuo .bin`.
- Scrittura dei file merged/completi all'indirizzo base corretto del chip (`0x0` per `ESP32-S3`/`ESP32-C3`, `0x1000` per `ESP32`/`ESP32-S2`) senza iniettare bootloader o tabelle partizioni generiche.
- Nuove funzioni `isMergedBinaryFilename`, `getMergedBaseAddress` e `resolveCustomSingleFilePlan` in `js/manifest-utils.js` con test CLI dedicati in `tests/manifest-utils.test.mjs`.

## [1.3.0] - 2026-12-12

### Added
- Nuova modalità **Multi-File / Manifest** nello Step 2 con supporto drag-and-drop e selezione per `manifest.json` (formato ESP Web Tools) e relativi `.bin`, senza sostituzioni con bootloader o partizioni interne.
- Slot manuali configurabili per `bootloader.bin` (`0x0` o `0x1000`), `partitions.bin` (`0x8000`), `boot_app0.bin` (`0xE000`) e `firmware.bin` (`0x10000`) con validazione offset esadecimali/decimali e rilevamento offset duplicati.
- Opzione **File unico completo (merged bin da 0x0)** per flashare direttamente `firmware_merged.bin` all'offset `0x0`.
- Nuovo modulo condiviso `js/manifest-utils.js` e suite di test CLI `tests/manifest-utils.test.mjs` (`node --test tests/manifest-utils.test.mjs`).

## [1.2.1] - 2026-11-26

### Changed
- Aggiornata la tabella partizioni di `esp32` (ESP32 Classic) ed `esp32c3` (ESP32-C3) a `min_spiffs.csv` (Dual OTA 1.9MB per slot `0x1E0000` + FS `0x20000`) per evitare errori `Not Enough Space` negli aggiornamenti OTA Wi-Fi successivi.
- Mantenuto invariato `partitions.bin` per `esp32s3`.
- Aggiunta nella UI (Step 2 e pannello Componenti Flashati) la nota riepilogativa dello schema partizioni e degli offset esatti applicati al chip selezionato.

## [1.2.0] - 2026-11-18

### Added
- Supporto multi-target per 4 famiglie ESP32 in `platformio.ini` (`esp32`, `esp32s3`, `esp32c3`, `esp32s2`) con tabella Dual-OTA dedicata.
- Esportazione automatica per target in `firmware/<famiglia>/` tramite `copy_firmware.py` con offset bootloader specifici (`0x1000` per `esp32`/`esp32s2`, `0x0000` per `esp32s3`/`esp32c3`).
- Rilevamento automatico del chip collegato via USB in `js/app.js` con selezione automatica della famiglia e degli offset di flash.

## [1.1.2] - 2026-11-18

### Fixed
- Corretto formato dei binari passati a `esptool-js` (`Uint8Array` invece di stringa binaria) per risolvere l'errore `File 1 data must be a Uint8Array`.
- Aggiunto avviso automatico nel log se il chip rilevato via USB non è un `ESP32-S3`.

## [1.1.1] - 2026-11-18

### Changed
- Spostati `index.html`, `manifest.json`, `.nojekyll`, `css/`, `js/` e `firmware/` da `docs/` alla root del repository per il deploy diretto su GitHub Pages (`main` / `/ (root)`).
- Aggiornato `copy_firmware.py` per esportare automaticamente i binari in `firmware/`.

## [1.1.0] - 2026-11-18

### Added
- Interfaccia Web Flasher a 3 step (stile Meshtastic Web Flasher) in `docs/index.html`, `docs/css/style.css` e `docs/js/app.js` basata su `esptool-js` via CDN.
- Possibilità nello Step 2 di scegliere tra **Firmware Base OTA** oppure caricare un file `.bin` personalizzato dal PC.
- Aggiunta automatica dei componenti di primo flash (`bootloader.bin` @ `0x0000`, `partitions.bin` @ `0x8000`, `boot_app0.bin` @ `0xE000`) quando si carica un `firmware.bin` personalizzato (offset `0x10000`).
- Opzione **Full Erase** (`eraseAll`) nello Step 3, barra di avanzamento per partizione e console di log live.

## [1.0.0] - 2026-11-18

### Added
- Configurazione PlatformIO (`platformio.ini`) per scheda generica `esp32-s3-devkitc-1` con partizionamento Dual-OTA (`default_8MB.csv`) e `flash_mode = dio`.
- Firmware base ESP32-S3 (`src/main.cpp`) per **ESP32-S3 OTA Web Flasher** con output seriale a `115200` baud, Access Point Wi-Fi `ESP-Setup` (`admin1234`), supporto mDNS (`esp-setup.local`) e Web Server HTTP su porta `80` con interfaccia OTA integrata (`/` e `/update`).
- Endpoint diagnostico JSON `/api/info` e messa in sicurezza hardware pre-flash (`setSafeHardwareState()`).
- Script post-build `copy_firmware.py` per copiare automaticamente `bootloader.bin`, `partitions.bin`, `boot_app0.bin` e `firmware.bin` in `docs/firmware/`.
- Sito statico per GitHub Pages in `docs/` (`index.html`, `manifest.json`, `css/style.css`, `js/app.js`, `.nojekyll`) configurato con `esp-web-tools` via CDN e offset ESP32-S3 esatti.
- Documentazione di progetto (`README.md`, `CHANGELOG.md`, `.gitignore`).
