# Test CLI — ESP32 OTA Web Flasher (`v1.5.1`)

Suite di verifica automatica zero-dipendenze (Node.js 18+).

## Esecuzione

```bash
bash tests/run_all.sh
```

Oppure direttamente con Node:

```bash
node --test tests/manifest-utils.test.mjs tests/i18n.test.mjs tests/pwa.test.mjs
```

## Copertura
- **`manifest-utils.test.mjs`**: parser ESP Web Tools (`firmware/esp-web-tools-manifest.json`), offset esadecimali/decimali, modalità `merged.bin`, slot manuali, mutua esclusione UI e presenza dei 4 binari per ogni famiglia.
- **`i18n.test.mjs`**: parità completa tra dizionari `IT/EN/ES/FR/DE`, priorità di rilevamento lingua e binding `data-i18n*` in `index.html`.
- **`pwa.test.mjs`**: validità `manifest.json` isolato per GitHub Pages (`/ESP32-Web-Flasher/`), icone PNG reali opache, `apple-touch-icon` Base64, meta tag installabilità, Service Worker (`sw.js`), registrazione con `scope: "./"` e allineamento versione `v1.5.1`.
