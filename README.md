# Daak Saathi PWA (prototype upgrade)

## What is implemented
- IndexedDB is the primary local database for delivery records.
- Existing prototype records are migrated/seeded into IndexedDB on first run.
- CSV import with duplicate tracking-ID detection.
- Offline status updates are written to a durable IndexedDB sync queue.
- Queue entries are removed only after the configured server explicitly acknowledges their `queueId`.
- Automatic sync attempt when the browser comes online; manual sync from Profile.
- Installable PWA shell with a service worker and app icon.

## Run locally
Service workers and PWA install require HTTPS or localhost. From this folder run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in Chrome/Edge. For Android testing, deploy this folder to an HTTPS host and open the URL in Chrome, then choose **Install app / Add to Home screen**.

## CSV format
Required columns: `trackingId`, `recipientName`, `address`.

Optional columns: `phone`, `articleType`, `lat`, `lng`, `distanceKm`.

Example:
```csv
trackingId,recipientName,address,phone,articleType,lat,lng,distanceKm
ED123456789IN,Asha Verma,"House 12, Main Road",9876543210,Speed Post,23.25,77.41,0.8
```

Duplicate tracking IDs and rows missing required fields are skipped. CSV data is imported locally and each new row enters the sync queue.

## Sync API contract (backend still required)
In Profile, configure an HTTPS endpoint. The PWA sends:

```json
{
  "deviceId": "device identifier",
  "sentAt": "ISO timestamp",
  "changes": [
    {
      "queueId": 1,
      "type": "delivery.upsert",
      "entityId": "local delivery id",
      "trackingId": "tracking number",
      "payload": {},
      "createdAt": "ISO timestamp"
    }
  ]
}
```

The server must respond with JSON acknowledging only changes safely committed:

```json
{ "acceptedQueueIds": [1] }
```

Only those acknowledged queue records are removed. Failed requests or invalid acknowledgements leave the queue intact. Build authentication, authorization, idempotency, conflict handling, audit logging, and server-side validation before production use. Do not point this app at a live India Post system unless an authorized API and permission are provided.

## Important limitations / next engineering steps
- The sync endpoint is configurable, but no backend server is included. Until one exists, data remains on this device and is not transmitted.
- Current photo proof control in the original prototype is only a flag, not an actual stored camera image. Signature drawing is not persisted as proof. Implement encrypted blob storage and explicit consent/retention rules before relying on proof.
- The slip photo flow is a demo placeholder, not OCR. CSV import is functional.
- Map tiles, Tailwind CDN, Font Awesome CDN, and Leaflet CDN are external dependencies. The app shell and data work offline after the first successful load, but map tiles may not be available offline. For a fully offline deployment, vendor static libraries locally and add a licensed offline map strategy.
- Browser storage can be cleared by the user/OS. Export/backup and device-level security should be added before operational deployment.
- Do not store real recipient personal data in a public demo deployment. Use synthetic data while testing.

## Suggested next phase
1. Add a real backend (FastAPI/Node + PostgreSQL), user authentication, role-based access and audit trail.
2. Add conflict-safe sync (server versioning, idempotency keys, retry/backoff, tombstones).
3. Persist photo/signature proof as blobs with compression, encryption and retention controls.
4. Add CSV export/backup, geocoding review, and proper route optimization.
