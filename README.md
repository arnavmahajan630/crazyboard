# Cure.AI Health Portal (Vite + React + TypeScript + Tailwind)

This project was migrated from a static HTML/CSS/JS implementation into a modular Vite app with route-based modules, shared UI primitives, and a simulated real-time data engine.

## What Was Migrated

- Legacy static files were preserved in `legacy/`:
  - `legacy/index.html`
  - `legacy/styles.css`
  - `legacy/app.js`
- New app foundation:
  - Vite + React + TypeScript
  - Tailwind CSS with semantic design tokens in `src/styles/tokens.css`
  - Persistent app shell with sidebar and top header
  - Route modules:
    - `/dashboard`
    - `/insights`
    - `/patients`
    - `/appointments`
    - `/resources`
    - `/notifications`
    - `/settings`

## Architecture

- `src/app/`: shell, router composition, startup bootstrap
- `src/components/ui/`: reusable Tailwind + CVA components
- `src/components/layout/`: sidebar and header
- `src/components/charts/`: reusable chart and map components
- `src/features/`: route-level module pages
- `src/services/`: API contracts and deterministic mock API
- `src/store/`: Zustand store, refresh loops, stale detection, user preferences
- `src/types/`: public data contracts
- `src/styles/`: design tokens + global styles

## Realtime and Dynamic Refresh

- Auto-refresh runs per module with route-specific intervals.
- Manual refresh is available globally and on each module panel.
- Stale data is detected when no update arrives after `2x interval`.
- Live event notifications are surfaced via in-app toast.

## Settings Persistence (No Auth)

- Saved in browser storage only:
  - default route
  - refresh interval
  - animation mode (`full`, `reduced`, `off`)
  - notification threshold
  - display density

## Scripts

- `npm run dev` - start development server
- `npm run build` - type-check + production build
- `npm run preview` - preview production bundle
- `npm run test` - run unit/component tests
- `npm run test:e2e` - run Playwright smoke test

## Deployment

### Netlify

`netlify.toml` contains SPA fallback rewrite:

- `/* -> /index.html (200)`

### Vercel

`vercel.json` contains SPA rewrite:

- `/(.*) -> /index.html`

## Testing Coverage (Initial)

- Unit tests: format utilities
- Store tests: animation mode + notification unread sync
- Component tests:
  - patient drawer interaction
  - settings animation preference update
- E2E smoke test: key route navigation and rendering

## Module Ownership Map

- Dashboard: `src/features/dashboard`
- Insights: `src/features/insights`
- Patients: `src/features/patients`
- Appointments: `src/features/appointments`
- Resources: `src/features/resources`
- Notifications: `src/features/notifications`
- Settings: `src/features/settings`

## Future Backend Integration Notes

- Replace `mockApi` implementation in `src/services/mockApi.ts` with real transport (REST/GraphQL/WebSocket).
- Keep `PortalApi` contract in `src/services/portalApi.ts` stable to minimize UI impact.
- Add auth middleware and protected routes in a separate phase (explicitly out of current scope).
