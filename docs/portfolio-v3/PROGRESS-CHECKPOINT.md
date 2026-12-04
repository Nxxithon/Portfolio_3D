# Portfolio Split-Versions — Saved Progress Checkpoint

**Last Updated:** 2026-12-04  
**Architecture Decision:** **Split Standalone Versions** (NO fusion — each concept gets its own dedicated, full-commitment 10/10 build).

---

## Overall Roadmap Status

| Version | Concept | Spec & Walkthrough Docs | Current Status |
|---|---|---|---|
| **Version 1 (Active in `src/App.tsx`)** | **Modern Henry Heffernan Workstation & Live Multi-Window OS** | [`1.0`](./1.0-henry-heffernan-modern-our-style.md) · [`1.1`](./1.1-henry-heffernan-walkthrough-plan-bugfix.md) | **COMPLETE & LIVE** (`src/v1-heffernan/`) — Ready for user review & tuning |
| **Version 2 (Next Standalone Build)** | **Lusion / Igloo Inc. Refractive Crystal & Fluid Curl-Noise World** | [`2.0`](./2.0-lusion-igloo-our-style.md) · [`2.1`](./2.1-lusion-igloo-walkthrough-plan-bugfix.md) | Core shader/crystal primitives staged in `src/v3/lusion/`; full standalone scene queued after Version 1 sign-off |
| **Version 3 (Third Standalone Build)** | **`MeshPortalMaterial` Dimensional Worlds Showcase** | [`3.0`](./3.0-mesh-portal-material-our-style.md) · [`3.1`](./3.1-mesh-portal-walkthrough-plan-bugfix.md) | Core portal primitives staged in `src/v3/portals/`; full standalone scene queued after Version 2 |

---

## Version 1 Summary (`src/v1-heffernan/`)
- **2-Step Boot Flow:** Black workstation self-check modal (`START WORKSTATION` / `Enter without audio`) → Isometric studio overview (`"Click anywhere to begin _"`) → Seated Desk Cam.
- **Full 3D Studio & Props:** Cyclorama studio floor + `ContactShadows`, chamfered desk + 3-drawer cabinet, rolling ergonomic chair, glass-side PC tower with glowing GPU & spinning fans, 3D routed cables behind monitors/PC, speakers, potted plant, steaming mug, developer sticky note, Nxxithon's rectangular glasses & crossbody messenger bag, 65% `MechanicalKeyboard` (reacts to real typing), and vertical live-typing `scene.ts` `CodeMonitor`.
- **Camera Modes:** `DESK` (seated with subtle head parallax), `OS` (tight monitor zoom), `CodeZoom` (click vertical `scene.ts` display), and `360° ORBIT` (`OrbitControls` around the entire desk & rear cables).
- **Multi-Window `NxxithonOS` (`1120×640` via Sibling `<Html portal>`):** Rendered visibly and clickably right inside the 3D Ultrawide OLED monitor (fixing R3F v9 `<canvas>` fallback occlusion), featuring 5 desktop shortcut icons, 1:1 cursor-scaled draggable/minimizable/maximizable windows, Start Menu + Taskbar + live clock, OLED glass glare/vignette overlay, **Lusion / Igloo-styled `Portfolio.app`** (interactive curl-particle hero, Selected Works with category pills & case studies, Identity & Art with `<SheetCropImage>` 2D Anime Action/Reaction poses, Stack architecture, Signal contact), **`CodeStudio.ts`** IDE (`scene.ts`, `lusionGlass.glsl`, `projects.json`), **`Terminal.sh`** CLI, **`Nxxordle`** playable dev Wordle, and **`Specs.info`**.
- **Layered Foley Audio (`FoleyAudioEngine`):** Startup chord chime, workstation hum bed, `mouseDown` + `mouseUp` clicks, and 6 randomized mechanical keystroke pitches.
