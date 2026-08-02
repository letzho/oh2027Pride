# Entrepreneurship Journey — AR Experience

An interactive Vite + React web app that lets visitors explore an entrepreneur's journey through body hotspots and a scrollable timeline.

## Features

- **3 founder profiles** — Arjun Patel, Marcus Chen, Sarah Lim (using `boy1.png`, `boy2.png`, `girl1.png`)
- **Hover/tap interaction** — Desktop: hover a body zone to see explanation inline. Mobile: tap for a full-screen page per stage
- **No timeline panel** — All information appears directly at the point of interaction
- **Futuristic UI** — Dark glassmorphism, scanlines, grid background, and color-coded neon selection effects

## Modular Structure

Each feature lives in its own sub-module folder with co-located JS and CSS:

```
src/modules/
  NeonGrid/           → Background effects
  ProfileSelector/    → Profile picker screen
  JourneyExperience/  → Main layout orchestrator
  BodyHotspots/       → AR phone view + clickable zones
  HotspotLabel/       → Compact floating stage labels
  StagePopover/       → Desktop hover explanation card
  StageFullPage/      → Mobile full-screen stage page
  Timeline/           → (legacy, unused)
  TimelineItem/       → (legacy, unused)
```

Each folder contains:
- `ComponentName.jsx` — React component
- `ComponentName.module.css` — Scoped styles
- `index.js` — Clean re-export

Profile data is in `src/data/profiles.js`. Stage colors and hotspot positions are in `src/data/journeyStages.js`.

## Run

```bash
cd entrepreneurship-journey
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```
