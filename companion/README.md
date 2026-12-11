# E Series Companion (PWA)

Phone-only E Series Companion for Northwork E1 (Part D of the Spec). Sync Notes & Lists, pair and name devices, manage E Series Cloud billing, connectors, and backup.

**Product posture:** E Series Companion is not a desktop website app. Marketing lives at `/`; app routes require a phone browser (or `?force_phone=1` for local testing). Platform is source-available / closed — see `/developer`.

## Stack

- Vite + React 19 + TypeScript (strict)
- React Router 7
- Light theme CSS tokens (`--ink`, `--muted`, `--surface`, `--card`, `--accent`, `--danger`, `--border`)
- Service worker shell cache (`public/sw.js`) for A2HS offline open
- IndexedDB mutation queue (`src/lib/queue.ts`) — cleared on logout

## Requirements

- Node 20+
- E Series Cloud API on `VITE_API_BASE` (default `http://localhost:8787`)

## Setup

```bash
cd companion
npm install
npm run dev
```

Dev server: **http://localhost:5173**

```bash
npm run build    # typecheck + production build
npm run preview  # serve dist on 5173
```

## Environment

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE` | `http://localhost:8787` | Cloud API origin |

Create `.env.local` if needed:

```
VITE_API_BASE=http://localhost:8787
```

All API calls use `credentials: 'include'` (httpOnly session cookie).

## Design system

- Tokens in `src/styles/tokens.css`; components and utilities in `src/styles/global.css`.
- Shared components: `components/Icon.tsx` (icon set on the same 24-unit grid as the device
  icons), `components/ui.tsx` (`PageHeader`, `Group`/`Row` grouped lists, `EmptyState`,
  `Badge`, `SkeletonList`), `components/Nav.tsx` (icon tab bar: Home · Notes · Lists · E1 ·
  Account).
- Build new screens from these rather than ad-hoc panels and buttons.

## Brand

- Word mark: **Northwork E1** (E Series); app name **E Series Companion**; OS **FrostOS**
- Subscription product: **E Series Cloud** only (never “Connect” or “Pocket Cloud”)
- Typography: Source Serif 4 (display) + DM Sans (UI)
- Accent: deep forest green on soft warm light surface

## Routes

See Spec §5 / `IMPLEMENTATION.md`.

## Structure

```
src/
  pages/          # One screen per Spec route
  components/     # Layout, nav, A2HS, shared UI
  lib/
    api.ts        # Cloud REST client
    auth.tsx      # Session + entitlement context
    queue.ts      # IndexedDB mutation queue
    types.ts
    utils.ts
  styles/         # tokens.css + global.css
public/
  manifest.webmanifest
  sw.js
  icons/
```
