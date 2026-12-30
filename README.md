# Daak Saathi 2.0 — development preview
Single-user offline-first postal delivery assistant. Not an official India Post system. Use synthetic records only until privacy, authorization and security review is complete.

## Local run
```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
export DAAK_TOKEN=$(python -c 'import secrets; print(secrets.token_urlsafe(32))')
echo "$DAAK_TOKEN"
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
Open http://127.0.0.1:8000. In Settings set backup URL to http://127.0.0.1:8000/api/sync and paste the generated token. Keep the token private. The backend is single-user/single-device preview; SQLite must reside on persistent storage. Never commit database or tokens. Local export contains personal information if real records are used.

## Phase 1
Responsive layout, existing IndexedDB, acknowledged backup with idempotent revisions, CSV alias support and deduplication, local JSON export, existing OCR and nearest-first routing. No external automatic geocoding on CSV or OCR import. Explicit geocoding can disclose addresses to a third party; use only authorized synthetic data.

## Remaining
Barcode scanning, OCR accuracy testing, restore UI, deletion sync, encrypted proof storage, login/session management, conflict handling, PostgreSQL hosting, local OCR assets and road routing. Browser/device testing and security review required. Do not deploy the development preview for real postal data.

## Phase 2
Manual entry, native photo barcode detection on supported browsers (manual fallback), date-filtered reports and browser print-to-PDF, validated merge-only local backup restore. Dates reflect latest status or entry, not full event history. Restore skips existing IDs. Backups are unencrypted. Device testing required.

## Phase 3
Locality filters and editable locality labels; nearest-neighbour plus bounded 2-opt route planning with straight-line distance (not road navigation); dashed map route; per-article status and note history; history restoration; CSV spreadsheet formula mitigation. Historical events before upgrade cannot be recovered except the latest stored status. Route estimates need GPS verification. No external routing API is used.

## Phase 4
Responsive desktop sidebar, mobile six-tab navigation, overview dashboard, quick call/navigation/details, local recipient directory with new-article prefill, persistent dark mode. Dashboard shows all stored records, not daily historical totals. Browser/device and accessibility testing remain necessary.

## Phase 5
Authenticated server backup retrieval, bounded sync batches (five records per manual/online attempt), server validation, no-store API headers, AES-256-GCM encrypted export and restore using PBKDF2-SHA256 (600,000 iterations), local storage transaction completion checks, and API regression tests. Plain JSON export remains available; browser IndexedDB and server SQLite remain unencrypted. Single-user token authentication is not a complete login/session system. Server restore merges only missing IDs; server deletion and concurrent-device conflict resolution remain unimplemented. Run tests with `pip install httpx` and `python -m unittest discover -s tests -v`. CI configured; results must be verified.

## Live map preview

Open **Map**, choose a delivery from the dropdown or select its pin, then tap **Show my location**. The blue dot and accuracy circle show the browser's current fix. The distance is straight-line (meters or kilometers), and an approximate delivery pin is labelled as such. CSV imports and manual article entry accept latitude and longitude as a pair. Deliveries without a pin show a clear message.

Live location starts only on request, stays in memory, and stops when you leave the Map tab or switch away from the page. Distance is calculated locally. The map shell and Leaflet are cached for offline use after first load. OpenStreetMap tiles still require internet and the requested tiles can reveal the area in view to the tile provider.

GitHub Pages serves the public PWA preview; leave the sync URL empty there and use synthetic records only. Hosting real delivery records still requires persistent storage, proper authentication, conflict handling, proof-data protection, and a privacy review.
