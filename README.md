# Pi-Vision Dashboard

A minimalist, architectural grayscale dashboard for monitoring a Raspberry Pi 5
camera feed and system stats. Built with React 19, TypeScript, Vite, Tailwind,
and Zustand. Deployable to Netlify.

```
src/
├── components/shared/   Layout primitives (Sidebar, TopBar, Panel, Button…)
├── features/
│   ├── camera/          WebRTC (WHEP) feed + settings
│   ├── console/         Mock RPC command surface
│   ├── dashboard/       Composed overview view
│   ├── gallery/         IndexedDB snapshot store
│   └── system/          Simulated CPU/Temp/RAM sparklines
├── lib/                 webrtc client, Dexie db, utilities
├── store/               Zustand stores (connection, camera, ui)
└── types/               Shared TS types
```

## Quick start

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Linking to a Raspberry Pi 5

The dashboard speaks the [WHEP](https://datatracker.ietf.org/doc/draft-ietf-wish-whep/)
protocol against [MediaMTX](https://github.com/bluenviron/mediamtx) running on
the Pi. Steps:

1. **Install MediaMTX on the Pi**

   ```bash
   curl -L https://github.com/bluenviron/mediamtx/releases/latest/download/mediamtx_linux_arm64v8.tar.gz \
     | tar xz -C /tmp
   sudo mv /tmp/mediamtx /usr/local/bin/
   sudo mv /tmp/mediamtx.yml /etc/mediamtx.yml
   ```

2. **Configure a `cam` path that publishes from libcamera (Pi Camera Module 3)**

   In `/etc/mediamtx.yml`:

   ```yaml
   paths:
     cam:
       source: rpiCamera
       rpiCameraWidth: 1280
       rpiCameraHeight: 720
       rpiCameraFPS: 30
   ```

   For a USB webcam use `source: rpiCameraUSB` or `source: publisher` and push
   from `ffmpeg` / `gst-launch-1.0`.

3. **Run MediaMTX** (or install as a systemd service):

   ```bash
   sudo mediamtx /etc/mediamtx.yml
   ```

   The WebRTC/WHEP server listens on port `8889` by default.

4. **Reach the Pi from the dashboard.** Make sure your machine can resolve the
   Pi (`ping pi55.local`). On macOS/Linux this works via mDNS out of the box;
   on Windows install Bonjour. Then either:

   - Copy `.env.example` to `.env` and edit `VITE_MEDIAMTX_URL`, or
   - Open the dashboard → **Settings** and edit the base URL/stream name. The
     values persist in `localStorage`.

5. **Browser security notes.** When the dashboard is served over HTTPS (e.g.
   Netlify), browsers block mixed-content fetches to `http://pi55.local:8889`.
   Either:

   - Run the dashboard locally (`npm run dev`) against the Pi, or
   - Front MediaMTX with TLS (Caddy/Nginx + Let's Encrypt internal CA, or a
     self-signed cert imported into the browser).

## Features

- **Live WHEP feed** with auto-reconnect, exponential backoff, and an aborted
  handshake when the user disables the stream or unmounts the view.
- **Snapshot Gallery** — captures the current video frame to a JPEG blob and
  persists it in IndexedDB via Dexie. Includes a lightbox and per-item
  download.
- **System Health Monitor** — Recharts sparklines for CPU / Temp / RAM. The
  current implementation is simulated; swap `useSystemMetrics` with a fetch
  to a Pi-side metrics endpoint to make it live.
- **Command Console** — a quick-action bar plus a typed REPL with a per-command
  registry. Mock implementations are clearly marked; each is a one-line swap
  to `fetch('/api/...')` once the Pi backend is in place.

## Scripts

```bash
npm run dev        # vite dev server
npm run build      # tsc -b && vite build
npm run preview    # preview the built bundle
npm run typecheck  # tsc --noEmit
```

## Deploying to Netlify

`netlify.toml` is included. Either drag-and-drop the `dist/` folder, or:

```bash
netlify deploy --build --prod
```

The build command is `npm run build` and the publish directory is `dist`. SPA
fallback to `index.html` is configured.

## Extending

- **Live metrics:** replace `nextPoint(...)` in `src/features/system/useSystemMetrics.ts`
  with a `fetch('/api/system')` polling loop (or a WebSocket subscription).
- **Real commands:** the `CommandConsole` dispatches each command id to a
  switch — swap each branch for an authenticated request to the Pi backend.
- **TURN for NAT traversal:** pass `iceServers` to `startWhepSession` if the
  client and Pi aren't on the same LAN.
