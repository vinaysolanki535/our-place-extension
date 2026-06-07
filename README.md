# OurPlace — Chrome Extension (Manifest V3)

Production-grade Chrome Extension scaffold. The **Side Panel is the primary
application UI**. This repo is **setup only** — no features yet.

## Tech Stack

| Concern   | Choice                                            |
| --------- | ------------------------------------------------- |
| UI        | React 18 + TypeScript                             |
| Build     | Vite 5 + `@crxjs/vite-plugin` (MV3 manifest, HMR) |
| Styling   | Tailwind CSS 3 (CSS-variable theming, dark mode)  |
| State     | Zustand                                           |
| Realtime  | Socket.io Client                                  |
| Media     | LiveKit Client                                    |
| Animation | Framer Motion                                     |
| Quality   | ESLint + Prettier + strict `tsc`                  |

## Prerequisites

- Node.js **>= 18.18** (Node 20 LTS recommended)

## Getting Started

```bash
cd chrome-extension
npm install
cp .env.example .env   # fill in your URLs

npm run dev            # Vite dev server + HMR for extension contexts
npm run build          # type-check + production build -> dist/
```

### Load the unpacked extension

1. Run `npm run dev` (or `npm run build`).
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. **Load unpacked** → select the `dist/` folder.
5. Click the toolbar icon (or pin it) to open the **Side Panel**.

> In dev mode the build output lives in `dist/` and supports HMR. Re-run
> `Load unpacked` once; subsequent changes hot-reload.

## Scripts

| Script                | Description                      |
| --------------------- | -------------------------------- |
| `npm run dev`         | Dev server with HMR              |
| `npm run build`       | Type-check then production build |
| `npm run build:watch` | Rebuild on change (no HMR)       |
| `npm run typecheck`   | `tsc --noEmit`                   |
| `npm run lint`        | ESLint (zero warnings allowed)   |
| `npm run lint:fix`    | ESLint autofix                   |
| `npm run format`      | Prettier write                   |
| `npm run clean`       | Remove `dist/`                   |

## Architecture

```
chrome-extension/
├─ manifest.config.ts        # Typed MV3 manifest → emitted as dist/manifest.json
├─ vite.config.ts            # Vite + CRXJS + React, path aliases
├─ tailwind.config.ts        # Theme tokens (CSS-variable driven)
└─ src/
   ├─ background/            # MV3 service worker + typed message router
   ├─ content/              # Content script bridge (page ↔ extension)
   ├─ sidepanel/            # PRIMARY UI (React app)
   ├─ popup/                # Lightweight launcher → opens side panel
   ├─ providers/            # App-wide React providers (theme, bootstrap)
   ├─ hooks/                # Reusable React hooks
   ├─ stores/               # Zustand stores (app, connection)
   ├─ services/             # Singletons: socket, livekit, chrome APIs
   ├─ lib/                  # cn(), logger, storage, messaging helpers
   ├─ constants/            # config (env), static constants
   ├─ types/                # Shared + message contract types
   ├─ styles/               # Tailwind entry + theme variables
   └─ assets/icons/         # Extension icons
```

### Conventions

- **Path aliases**: `@/` (→ `src/`), `@background`, `@content`, `@sidepanel`,
  `@popup`, `@hooks`, `@stores`, `@services`, `@lib`, `@constants`,
  `@providers` (see `vite.config.ts` + `tsconfig.json`). Types are imported via
  `@/types/*` (a dedicated `@types` alias is avoided — it collides with
  TypeScript's `@types/*` package resolution).
- **Messaging**: all cross-context messages are a typed discriminated union in
  `src/types/messages.ts`, routed by `src/background/router.ts`.
- **Config**: read env via `@constants/config` (`config.*`), never
  `import.meta.env` directly. Only `VITE_`-prefixed vars are exposed.
- **Logging**: use `createLogger(scope)` instead of raw `console.*`; level is
  controlled by `VITE_LOG_LEVEL`.

## Next Steps (features go here)

- Wire `socketService.connect()` / `livekitService.connect()` from a provider.
- Build feature UI inside `src/sidepanel/`.
- Add feature-scoped Zustand stores alongside the existing ones.
