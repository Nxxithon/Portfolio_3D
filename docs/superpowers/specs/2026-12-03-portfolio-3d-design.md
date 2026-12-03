# Nxxithon — 3D Interactive Portfolio Design Spec

**Date:** 2026-12-03  
**Repository:** `https://github.com/Nxxithon/Portfolio_3D`  
**Workspace:** `d:\Portfolio`  
**Inspiration:** [Unseen Studio®](https://unseen.co/)  

---

## 1. Intent & Why

Build a signature, full-viewport 3D interactive portfolio website for **Nxxithon** using Three.js, inspired by the atmospheric craft and fluid camera choreography of Unseen Studio. Instead of a conventional flat portfolio, visitors step directly into a stylized 3D world starring a procedural 3D version of Nxxithon's character (built from the provided character turnaround sheet) and glide through curated projects along a choreographed camera path.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Experience-first presentation:** The 3D WebGL scene leads from the first frame; UI overlays stay minimal, editorial, and recessive so the 3D world breathes.
- **Faithful stylized 3D character built in Three.js:** Construct Nxxithon's avatar procedurally from the turnaround sheet, capturing:
  - **Proportions:** Realistic-stylized anime proportions (~7 heads tall, lean build, normalized to ~1.78 Three.js world units tall so camera framing is consistent across chapters).
  - **Palette:** Skin `#d4a276`, Hair `#1d2331`, Ribbed Sweater `#181a1d`, Collared Shirt `#9ec1e3`, Denim `#4a6b8a`, Loafers & Messenger Bag `#141518`, Glasses `#222022`.
  - **Head, Hair & Accessories:** Medium-length layered dark navy-black hair parted slightly off-center with soft curved bangs framing the temples and layered tapered coverage at the nape; dark charcoal rectangular-rounded glasses; small silver earring accent on the left ear.
  - **Outfit & Silhouette:** Ribbed charcoal-black crewneck sweater (with procedural vertical-rib texture) pushed slightly up the forearms; light sky-blue collared shirt peeking at the pointed collar, rolled cuffs, and bottom hem (front and back); relaxed straight-leg blue denim jeans with subtle lighter thigh/knee wash; chunky black leather loafers; and a matte black crossbody messenger bag slung over the **character's left shoulder** resting at the **left hip**.
  - **Shading:** Stylized cel/toon look (`MeshToonMaterial` with custom 3-step gradient map + subtle inverted-hull outline and rim lighting) that echoes the clean illustrated feel of the turnaround sheet.
  - **Facial Rendering & Expressions:** High-resolution dynamic 2D Canvas face texture mapped cleanly to the front of the head (with separate 3D glasses mesh in front) supporting periodic blinking and live switching between the sheet's three expressions:
    - **Neutral:** Relaxed straight brows, calm forward eyes, subtle closed horizontal mouth.
    - **Warm Smile:** Softly raised brows, bright eyes, open friendly smile showing upper teeth.
    - **Amused Smirk:** One slightly arched brow, confident slightly narrowed eyes, asymmetric upward-tilted closed smirk.
  - **Life & interactivity:** Subtle breathing and weight-shift idle motion, pointer-tracking head and eye gaze, smooth pose/angle transitions across scroll chapters, and interactive expression switching.
- **Unseen Studio–inspired 3D world & choreography:**
  - Deep atmospheric twilight-editorial backdrop (`#0c0f16`) with a custom GLSL gradient sky dome, soft distance fog, warm golden-hour rim light (`#f2c6a0`) and cool sky-blue fill (`#9ec1e3`) tuned to complement the character's palette.
  - Custom-shader drifting particle field reacting subtly to cursor movement and scroll velocity.
  - Four choreographed camera chapters driven by smooth scroll (Lenis + GSAP):
    1. **01 / Intro (Hero):** Full-figure framing of the stylized character with bold kinetic display typography and scroll cue.
    2. **02 / Selected Works:** Camera glides along a curved gallery rail past 4 interactive 3D project monoliths with custom shader artwork previews; hovering tilts and illuminates a monolith (and shifts the character to a warm smile), clicking focuses the camera and opens an editorial case-study drawer.
    3. **03 / About & Craft:** Camera orbits closer to the character for a 3/4 portrait view with interactive expression controls (Neutral / Warm Smile / Amused Smirk) and concise skills/bio overlay.
    4. **04 / Contact:** Wide atmospheric outro framing with direct contact and GitHub/social links.
  - **Editorial HUD & programmer-styled sensory polish:** Custom magnetic cursor (desktop), minimal corner navigation with chapter jump links, loading curtain preloader, tasteful **creative-programmer telemetry** (`JetBrains Mono` camera coordinates, `~/works` path tags, subtle syntax-accented code labels, and a translucent floating 3D holographic code/terminal pane in the scene), plus an optional **Sound On/Off** toggle powered by procedural Web Audio API (muted by default; soft ambient harmonic pad + subtle hover clicks, zero external audio assets).
- **Easy customization:** All personal details (display name, role, bio, skills, projects, social links) live in a single typed file `src/data/portfolio.ts` with polished starter content ready for Nxxithon to edit.
- **Git workflow:** Initialize Git in `d:\Portfolio`, link remote `https://github.com/Nxxithon/Portfolio_3D`, make clean atomic commits, and push.

### Non-Goals
- No backend server, database, CMS, or server-side contact form.
- No external `.glb`/`.gltf` model downloads or paid third-party media assets.
- No WASD/first-person walking game controls or rigid-body physics simulation.

### Anti-Goals
- No cluttered floating SaaS cards or generic purple-neon glow templates that obscure the 3D scene.
- No frame drops or janky scroll (cap DPR at `[1, 2]`, keep draw calls lean, honor `prefers-reduced-motion`).
- No silent blank screen if WebGL fails (include a clean WebGL fallback / error boundary).

---

## 3. Approaches Considered

| Approach | Summary | Tradeoffs | Decision |
|---|---|---|---|
| **1. Vite + React + Three.js (`@react-three/fiber` + `@react-three/drei`) + GSAP + Lenis** | Full-viewport R3F canvas with procedural 3D character and shaders, paired with React editorial overlays and `src/data/portfolio.ts`. | Slightly larger bundle than vanilla JS, but cleanest architecture for combining complex 3D scenes with polished case-study UI and easy future edits. | **Selected** |
| **2. Pure Vanilla Three.js + Vite + TypeScript + GSAP** | Raw `THREE.WebGLRenderer` and hand-wired DOM overlays. | Leanest bundle, but maintaining interactive drawers, navigation state, and responsive overlays is much more verbose. | Rejected |
| **3. Hybrid 2.5D Turnaround Planes + 3D World** | Layered 2D sprites sliced from the turnaround sheet inside a 3D environment. | Preserves 2D line art 1:1, but snaps between discrete angles instead of rotating smoothly in true 3D. | Rejected |

---

## 4. Technical Architecture

### Stack
- **Build & Language:** Vite + React + TypeScript
- **3D & Shaders:** `three`, `@react-three/fiber`, `@react-three/drei`
- **Motion & Scroll:** `gsap`, `lenis`
- **Styling:** Custom CSS with design tokens (editorial display serif/sans + crisp monospace via Google Fonts)

### Directory Structure
```text
d:\Portfolio\
├── docs/superpowers/specs/
│   └── 2026-12-03-portfolio-3d-design.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── data/
    │   └── portfolio.ts            # Editable identity, chapters, projects, skills, links
    ├── audio/
    │   └── ambientAudio.ts         # Procedural Web Audio pad & subtle UI hover ticks
    ├── scene/
    │   ├── Experience.tsx          # R3F Canvas, ErrorBoundary, lighting rig, scene composition
    │   ├── CameraRig.tsx           # Scroll-driven camera rail, pointer parallax, project focus
    │   ├── character/
    │   │   ├── StylizedAvatar.tsx  # Procedural 3D character from turnaround sheet
    │   │   ├── faceTexture.ts      # Dynamic 2D Canvas face texture (3 expressions + blink)
    │   │   └── toonMaterials.ts    # Shared palette, toon gradient ramp, outline material
    │   └── world/
    │       ├── Atmosphere.tsx      # Custom GLSL sky dome, studio ground ring, particles
    │       └── ProjectMonoliths.tsx# 4 interactive 3D project frames with procedural shaders
    └── components/
        ├── Preloader.tsx           # Minimal Unseen-style intro curtain
        ├── NavigationHud.tsx       # Top/bottom corner HUD, chapter dots, audio toggle
        ├── CustomCursor.tsx        # Magnetic ring cursor with hover label
        ├── ChapterOverlay.tsx      # Scroll-synced editorial typography per chapter
        ├── ExpressionSwitcher.tsx  # Interactive Neutral / Warm Smile / Amused Smirk pills
        └── ProjectDrawer.tsx       # Slide-over editorial case study panel on project click
```

### Key Interactive Flows
1. **Scroll Choreography:** Lenis provides silky inertial scrolling over a 4-section scroll container (`400vh`); normalized scroll progress `0..1` drives `CameraRig` smoothly between the 4 chapter camera/target waypoints while the character smoothly turns and reacts.
2. **Project Selection:** Clicking any 3D monolith (or its HUD label) locks the camera onto that monolith, switches the character's expression to `warmSmile`, and slides open `ProjectDrawer` with overview, role, tech stack, and links. Closing the drawer releases the camera smoothly back to the scroll rail.
3. **Character Interaction:** Moving the pointer steers the character's head/eyes gently toward the cursor; clicking the character or using `ExpressionSwitcher` cycles through `neutral`, `warmSmile`, and `amusedSmirk`.

---

## 5. What's Left to the Builder

- Exact typography pairing (e.g., Cormorant Garamond / Syne + Space Grotesk + JetBrains Mono), spacing scale, and motion easing curves.
- Exact 3D coordinates for camera waypoints, monolith placements along the rail, and mobile responsive camera pullback.
- Exact GLSL shader uniforms for the atmospheric sky dome, particle field, and each of the 4 procedural project preview artworks.
- Polished starter portfolio copy in `src/data/portfolio.ts` tailored for a creative developer / 3D web engineer named **Nxxithon**, clearly commented so it can be edited in minutes.
