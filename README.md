# ESP32 OTA Web Flasher

Progetto completo per **ESP32-S3** composto da:
1. **Firmware base PlatformIO / Arduino** multi-target (`ESP32`, `ESP32-S3`, `ESP32-C3`, `ESP32-S2`) con Access Point Wi-Fi (`ESP-Setup`), supporto **mDNS** (`esp-setup.local`), tabella partizioni **Dual-OTA** (`min_spiffs.csv` su ESP32/C3 da 4MB, `default_8MB.csv` su ESP32-S3) e Web Server HTTP integrato per aggiornamenti firmware **Over-The-Air (OTA)** tramite file `.bin`.
2. **Sito web statico pronto per GitHub Pages** basato su **`esptool-js`** e **Web Serial API** per flashare la scheda direttamente dal browser via USB.
3. **Script post-build (`copy_firmware.py`)** che esporta automaticamente tutti i binari necessari in `firmware/` al termine di ogni compilazione.

---

## Struttura del Progetto

```text
OTA-ESP32/
├── platformio.ini              # Configurazione PlatformIO ESP32-S3 + Dual-OTA + extra_scripts
├── copy_firmware.py            # Script post-build per copiare i 4 binari in firmware/
├── src/
│   └── main.cpp                # Firmware ESP32-S3 (Serial, Wi-Fi AP, mDNS, WebServer + Update OTA)
├── .nojekyll                   # Disabilita Jekyll su GitHub Pages
├── index.html                  # Web Flasher UI a 3 step (esptool-js)
├── manifest.json               # Manifest ESP Web Tools di riferimento
├── css/style.css               # Stile Dark Mode responsive
├── js/
│   ├── app.js                  # Logica Web Serial API (esptool-js), modalità standard e Multi-File
│   └── manifest-utils.js       # Parser manifest.json ESP Web Tools, offset e pianificazione flash
├── tests/
│   └── manifest-utils.test.mjs # Test CLI Node.js per manifest, offset, merged bin e binari repo
├── firmware/                   # Generata automaticamente da copy_firmware.py
│   ├── esp32/                  # ESP32 classico (bootloader @ 0x1000)
│   ├── esp32s3/                # ESP32-S3 (bootloader @ 0x0000)
│   ├── esp32c3/                # ESP32-C3 (bootloader @ 0x0000)
│   └── esp32s2/                # ESP32-S2 (bootloader @ 0x1000)
├── README.md
├── CHANGELOG.md
└── .gitignore
```

---

## Requisiti & Compilazione Firmware

1. Apri il progetto con **PlatformIO** (VS Code o CLI).
2. Compila il firmware:
   ```bash
   pio run
   ```
3. Al termine della compilazione, `copy_firmware.py` copierà automaticamente `bootloader.bin`, `partitions.bin`, `boot_app0.bin` e `firmware.bin` nella cartella `firmware/`.
4. Puoi eseguire lo script anche manualmente in qualsiasi momento:
   ```bash
   python copy_firmware.py
   ```

---

## Primo Flash via Browser (GitHub Pages + Web Serial)

Il sito web nella root del repository utilizza **`esptool-js`** (Web Serial API) con un'interfaccia guidata a **3 step**:

1. **Dispositivo:** collega l'ESP32-S3 via USB e clicca **Seleziona Dispositivo USB** (se necessario usa `BOOT` + `RESET`).
2. **Firmware:** scegli tra:
   - **Firmware Base OTA** (pronto all'uso: stampa saluto + IP su seriale, avvia AP `ESP-Setup` e portale OTA su `192.168.4.1`).
   - **Carica tuo `.bin` (modalità standard a file singolo):**
     - Per un normale `firmware.bin`, con la spunta attiva il flasher aggiunge automaticamente `bootloader.bin` (`0x1000` su ESP32/S2, `0x0000` su S3/C3), `partitions.bin` (`0x8000`) e `boot_app0.bin` (`0xE000`) e scrive l'app a `0x10000`.
     - **Rilevamento automatico `*_merged.bin`:** se il file termina con `_merged.bin` (oppure se spunti **"Immagine completa (bootloader + partizioni inclusi)"**), viene scritto direttamente all'indirizzo base del chip (**`0x0`** per `ESP32-S3`/`ESP32-C3`, **`0x1000`** per `ESP32`/`ESP32-S2`) **senza** iniettare bootloader o tabelle partizioni generiche.
   - **Multi-File / Manifest (Flash Completo senza sostituzioni interne):**
     - Trascina o seleziona un **`manifest.json`** (formato ESP Web Tools) insieme ai relativi `.bin` referenziati (con selezione automatica della build in base al chip rilevato o manuale se multi-build).
     - Oppure carica manualmente i singoli file negli slot dedicati con **offset configurabili** (`bootloader.bin` @ `0x0` o `0x1000`, `partitions.bin` @ `0x8000`, `boot_app0.bin` @ `0xE000`, `firmware.bin` @ `0x10000`) così da preservare il layout OTA nativo del firmware senza alcuna sostituzione interna.
     - Spunta opzionale **"File unico completo"** per caricare direttamente un file `*_merged.bin` all'indirizzo base del chip (`0x0` su S3/C3, `0x1000` su ESP32/S2).
3. **Flash:** scegli se eseguire l'erase completo della memoria (`eraseAll`) e clicca **Flash Firmware**.

Per attivarlo su GitHub Pages:
1. Effettua il push del repository su GitHub (inclusi i file in `firmware/*.bin`).
2. In **Settings → Pages → Source**, seleziona **Deploy from a branch → `main` / `/ (root)`**.
3. Apri l'URL GitHub Pages con **Google Chrome**, **Microsoft Edge** o **Opera** su desktop.

---

## Test CLI

Esegui la suite di test automatici (Node.js 18+, zero dipendenze) per verificare il parser `manifest.json`, la validazione degli offset, la modalità `merged bin`, gli slot manuali e la presenza di tutti i binari per famiglia:

```bash
node --test tests/manifest-utils.test.mjs
```

---

## Utilizzo del Firmware & Aggiornamenti OTA

All'avvio:
- Sulla porta seriale a `115200 baud` vengono stampati il messaggio di benvenuto, le credenziali Wi-Fi e l'indirizzo IP dell'Access Point.
- La scheda crea la rete Wi-Fi:
  - **SSID:** `ESP-Setup`
  - **Password:** `admin1234`
- Collegandoti a `ESP-Setup` da PC o smartphone e visitando **`http://192.168.4.1/`** (o `http://esp-setup.local/`), puoi selezionare un nuovo file `.bin` compilato (es. `.pio/build/esp32s3/firmware.bin`), seguire l'avanzamento in percentuale e attendere il riavvio automatico della scheda.
