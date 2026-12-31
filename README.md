# Daak Saathi 2.0

[Open the GitHub Pages preview](https://kamleshsande85.github.io/Daak-Saathi/). Daak Saathi is a single-user, offline-first delivery assistant with a Hindi and English interface. It is an independent project. Test with synthetic records only.

## Try the map

Use **Full screen** (फुल स्क्रीन) beside **All stops** to expand the map. Tap a pin or name to open delivery details while the map stays expanded. **Exit full screen** or **Esc** returns to the normal layout with the current zoom and position. If the browser blocks native full screen, the map fills the app window.

1. Open **Map** or use **Open map** on the dashboard. New installations have five demo articles. **Settings → Sample CSV** provides a test file.
2. Select **Show my location** or **Set start pin**. For a repeatable demo, enter latitude `22.007` and longitude `82.569`. You can also tap the map or a marker while placing a start pin. This sets a temporary origin and leaves delivery coordinates untouched. **Move start pin** and **Clear pin** let you change or remove it.
3. Check **Nearest pending**. This compares straight-line distances locally, excluding completed articles, exceptions and missing pins. The missing count is shown separately. The initial suggestion becomes the target unless you already chose one. Select another pin or use the dropdown. Marking a stop complete or recording an exception advances to the next available mapped stop.
4. Choose car, bicycle or walking and tap **Road route & ETA**. Confirm to send the two coordinates to the [FOSSGIS OSRM service](https://routing.openstreetmap.de/about.html), which logs requests. No article ID, name or address is included in the route request. The blue road line, distance, duration and arrival time are estimates without live traffic. The warning shows when a route endpoint is more than 30 m from a pin. Short first and last segments can be missing. Check the real entrance before relying on a route.
5. **Plan from here** orders all pending stops using straight-line distances, with unpinned records last. It uses nearest-neighbour and bounded 2-opt refinement. A multi-stop plan is a separate estimate from the selected leg's online road route. **Google Maps** opens external directions. Manual start coordinates are included in that link when selected.

Each mapped stop has a number and a recipient name. Until you plan a route, numbers identify the pins. After planning, numbered stops follow the delivery order. Tap a number, a name on the map or the selected name below it to open delivery details. Close with **×** or **Escape** to return to the same map view. While setting a start pin, tapping a marker still sets the origin. Zoom in for more labels in dense areas, or use the numbered delivery selector for shared addresses. **Show names** (नाम दिखाएँ) switches the labels on or off and remembers the choice on this device.

The app requests no automatic road refresh. It discards results after a target or travel mode change, after a 50 m move or after five minutes. The public router is for light demo use only. Use a dedicated provider and review its privacy terms before scaling. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Fix the map](https://www.openstreetmap.org/fixthemap).

GPS starts on request and stops on leaving the map or hiding the page. The manual start stays in memory until cleared, leaving the map or leaving the page. The route order and total estimate can be saved, while the live and manual start coordinates stay out of saved records. **Pin here** in article details is a separate action that saves the current location as a delivery address.

## Field tools and 20 test articles

Use **Settings → Add 20 test articles** or import [Daak_Saathi_Field_Test_20.csv](./Daak_Saathi_Field_Test_20.csv). Both use the same 20 synthetic IDs. Imports append missing IDs and skip duplicates. The five built-in demos plus these 20 rows give 25 articles on a new install. Phone fields are blank. No real customer names or destinations are provided.

- **100 m alerts**. In Map, set the manual start to latitude `22.012` and longitude `82.580`. The first three test articles are 30, 60 and 90 m away. The fourth is 111 m away. Manual starts show a preview. Selecting a row changes the delivery target. Live GPS can also vibrate on supported devices. Dismissed alerts rearm after moving beyond 130 m or restarting the location session. The map must remain open and visible. Approximate and lookup-only pins are excluded. Alerts pause when GPS uncertainty exceeds 100 m.
- **Saved delivery pins**. Mark `DS-FIELD-01` delivered. `DS-FIELD-19` has the same recipient and address and should inherit the pin. `DS-FIELD-20` stays unpinned. Reuse also works for new manual, CSV, contact and reviewed OCR entries. The app matches the full name and address, ignoring case, spacing and spaces around commas. It skips missing names, approximate locations, automatic lookups, conflicting source pins more than 50 m apart, and articles with existing coordinates. Review the label before use. Disable future matching in Settings. Pins are drawn from explicit **Pin here** actions or delivered records with precise coordinates.
- **Reattempts**. Mark `DS-FIELD-02` **Not Available**. Enter a note and choose a time or **Schedule later**. **Home → Reattempts** groups missed deliveries by due, upcoming and unscheduled. Times are displayed in the device's local timezone. Use **Reschedule** to move or remove a visit, or **Retry now** to put the item back in pending and open its details. A schedule change does not count as another visit. Times and notes are included in encrypted backups. The report CSV includes the next scheduled time in UTC. No background notifications are sent.

## Offline use and records

- The app shell and Leaflet are cached after the first successful load. Map tiles need internet and reveal the area in view to the tile provider. Offline, the app still supports local records, manual coordinates, straight-line distances, nearest stops and encrypted file backups.
- Import CSV or enter articles manually. Latitude and longitude are optional as a pair. Review OCR text and approximate pins. OCR loads an external script and language assets on demand. Barcode photo support depends on the browser. **Find locations** sends addresses to an external service after confirmation.
- The dashboard shows all stored articles. Reports filter on latest status date or creation day. The delivery details include attempt notes, status history, photo and signature.
- IndexedDB is local to the browser and origin. Clearing site data or changing browser profiles can remove access. Before doing so, make an encrypted backup and verify it with a separate test profile. Plain JSON and CSV exports contain readable data.

## Encrypted file backup

Go to **Settings → Create encrypted backup**, choose a unique passphrase of at least 12 characters and confirm it. Keep it separately. There is no passphrase reset.

Use **Share to Drive or another app** if your device offers file sharing, save in a cloud-synced folder, or download the file and upload it to a private Drive folder. Confirm it appears in cloud storage. The app cannot verify completion of a system share or folder sync.

Use **Restore from file** for encrypted JSON or a shared TXT file. Older JSON exports are also accepted. The app validates records and asks before merging. Existing IDs are preserved. The 30 MB file limit includes encryption overhead. Keep multiple dated copies. The encrypted snapshot contains articles, history and attached proofs. It excludes access tokens, server settings and live map state. Encryption uses the browser's Web Crypto API with AES-256-GCM, PBKDF2-SHA256, 600,000 iterations, a fresh salt and IV.

## Google Drive

Direct encrypted upload and restore are optional. No Google client is bundled. The file workflow above works without registration.

1. In a Google Cloud project you control, enable the Google Drive API and configure the OAuth consent screen. Add your test account if the app is in testing. Request only the [drive.file scope](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
2. Create an OAuth **Web application** client. Register the JavaScript origin shown under **Settings → Google Drive**, for example `https://kamleshsande85.github.io` without the project path. Use a dedicated trusted origin for sensitive data. All project pages on the same origin share browser storage.
3. Paste the public Web Client ID in Settings. Never supply a client secret or an access token here. The ID is stored locally when used. Empty the field to forget it.
4. Choose **Back up to Drive**, encrypt, then select the intended account. Each upload creates a separate encrypted file and checks the response ID and size. Check Drive before retrying an interrupted upload. **Restore from Drive** lists up to 20 recent app snapshots for that account and project. Manually uploaded files can be restored from the file picker.

Google sign-in loads only on request. The OAuth access token is used in memory for the operation. Backups run manually. Direct Drive access needs an authorized OAuth client and a real-account test before rollout.

## Local run and optional sync server

For a static preview, run `python3 -m http.server 8765 --bind 127.0.0.1` and open http://127.0.0.1:8765/. GitHub Pages serves the root copy. FastAPI serves the mirrored `web/` copy.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt httpx
export DAAK_TOKEN=$(python -c 'import secrets; print(secrets.token_urlsafe(32))')
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000. To test the separate server sync feature, use **Settings → Advanced** and the URL `http://127.0.0.1:8000/api/sync` with the local token. Keep that token private. Leave sync unconfigured on the public preview. This feature sends readable records to the server in acknowledged batches of five. The browser stores that token locally. Use persistent storage for SQLite. Server restore only merges missing IDs. Local clearing does not delete backups.

## Verification

Run `python -m unittest discover -s tests -v` for the server. With Node.js, Playwright and Chromium available, start the static preview and run `node tests/map-backup.cjs`, `node tests/field-tools.cjs` and `node tests/map-labels.cjs`. Optionally set `CHROME_BIN` to a Chromium executable. The browser test uses a fresh context, simulated GPS, stubbed routing, and mocked Google sign-in and Drive responses. It verifies encryption and restore without using real accounts.

## Rollout limits

This is a preview for synthetic data. Before handling real postal records, complete authorization and privacy review, protect stored records and proofs, add appropriate access controls and conflict handling, review map and OCR dependencies, and test on field devices. Local IndexedDB and the optional server SQLite database remain unencrypted. Never commit tokens, databases or actual delivery records.
