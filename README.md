# Nxxithon — 3D Interactive Portfolio

An Unseen Studio–inspired 3D portfolio built with **Three.js**, **React Three Fiber**, **TypeScript**, **GSAP**, and **Lenis**, featuring a procedural stylized 3D character built from Nxxithon's turnaround sheet and a creative-programmer aesthetic.

## Highlights

- **Procedural Stylized 3D Avatar (`src/scene/character/StylizedAvatar.tsx`):** Built directly in Three.js with cel/toon shading, inverted-hull outlines, parted dark navy hair, 3D glasses, silver left-ear hoop, ribbed charcoal sweater, light blue collared shirt (collar, rolled cuffs, hem), relaxed blue denim, chunky black loafers, and left-shoulder crossbody messenger bag. Supports idle breathing, pointer-tracking head gaze, natural blinking, and live switching between **Neutral**, **Warm Smile**, and **Amused Smirk**.
- **Unseen-Style WebGL World (`src/scene/world/`):** Custom GLSL twilight gradient sky dome, subtle coordinate-grid studio floor rings, pointer-reactive particle field, translucent 3D holographic IDE code pane, and 4 interactive GLSL shader project monoliths.
- **Smooth Camera Choreography (`src/scene/cameraMath.ts`):** Four scroll-driven chapters (`~/intro`, `~/works`, `~/about`, `~/contact`) powered by Lenis, plus smooth camera focus when inspecting any project.
- **Programmer Editorial HUD (`src/components/`):** Live monospace camera telemetry, `mood.set(...)` expression controls, magnetic cursor, Escape-accessible case-study drawer, WebGL fallback view, and a muted-by-default procedural Web Audio API soundscape.

## Quick Start

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local Vite development server
- `npm test` — Run Vitest unit tests
- `npm run build` — Type-check and build production bundle

## Customizing Your Content

Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to update your name, bio, floating 3D code snippet, skills, projects, and contact links.
