# Entrepreneurship Journey — AR Experience

An interactive Vite + React web app that lets visitors explore an entrepreneur's journey through body hotspots and a scrollable timeline.

## Features

- **WebAR Shape Scanner** — Turn on camera; OpenCV.js detects triangle, rectangle, or circle shapes in real time
- **Shape → Founder mapping**:
  - △ Triangle → Marcus Chen
  - ▭ Rectangle → Arjun Patel
  - ● Circle → Sarah Lim
- **AR profile popup** — When a shape is detected, the matching founder appears as an overlay on the camera feed
- **3 founder profiles** with full entrepreneurship journey (hover body zones)
- **Futuristic UI** — Dark glassmorphism, neon glow, mobile phone frame

## How to use the scanner

1. Click **Turn On Camera** and allow browser camera permission
2. Hold a **bold printed or drawn shape** (triangle, rectangle, or circle) in view
3. When detected, an AR popup shows the founder — click **Enter AR Journey**
4. Hover body zones to explore Vision → Impact

> Works best with high-contrast shapes on white paper, good lighting, and a steady hand.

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
