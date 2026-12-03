# Nxxithon 3D Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-viewport, Unseen Studio–inspired 3D portfolio website in Three.js (`React Three Fiber`) starring a procedural stylized 3D version of Nxxithon's character with tasteful programmer/creative-engineer accents, and push it to `https://github.com/Nxxithon/Portfolio_3D`.

**Architecture:** Vite + React + TypeScript hosts a full-screen `@react-three/fiber` WebGL canvas driven by Lenis smooth scroll and GSAP transitions. A pure camera-rig math module choreographs 4 chapters around a procedural cel-shaded 3D avatar (with dynamic Canvas face expressions), an atmospheric GLSL world with a subtle 3D holographic code pane, and 4 interactive shader project monoliths, paired with a minimal editorial HUD and slide-over case study drawer.

**Tech Stack:** Vite, React, TypeScript, Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP, Lenis, Vitest, Web Audio API.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-3d-design.md`

## Global Constraints

- Workspace: `d:\Portfolio`, Git remote: `https://github.com/Nxxithon/Portfolio_3D.git`
- Exact character palette: Skin `#d4a276`, Hair `#1d2331`, Ribbed Sweater `#181a1d`, Collared Shirt `#9ec1e3`, Denim `#4a6b8a`, Loafers & Messenger Bag `#141518`, Glasses `#222022`.
- Character proportions: ~7 heads tall (~1.78 Three.js world units), crossbody messenger bag slung over character's **left shoulder** resting at **left hip**, silver hoop accent on left ear, 3 expressions (`neutral`, `warmSmile`, `amusedSmirk`) + blink.
- Zero external `.glb`/`.gltf` models or external audio files; everything procedural/self-contained.
- DPR capped at `[1, 2]`; honor `prefers-reduced-motion`; include a WebGL fallback/error boundary.
- Audio muted by default; toggled explicitly by user interaction.
- Editorial craft: no eyebrow/kicker labels above headings, no gradient text, no emoji icons (use clean SVG), monospace reserved for real code/telemetry/coordinates, themed browser selection/scrollbar/focus rings.

## Review Focus

- **WebGL unavailable / context lost:** A browser without WebGL (or lost context) must render a clean fallback portfolio view with Nxxithon's bio, projects, and links instead of a blank screen — pinned in Task 5.
- **Out-of-bounds scroll progress (`< 0`, `> 1`, `NaN`):** Lenis overscroll or resize edge cases must never produce `NaN` camera coordinates — pinned in Task 5.
- **Invalid or rapid expression transitions:** Passing any expression ID or toggling rapidly must cleanly update the canvas texture without throwing or leaking GPU textures — pinned in Task 3.
- **Browser AudioContext autoplay block / missing Web Audio API:** Toggling audio before user gesture or in headless/unsupported environments must fail silently without crashing the app — pinned in Task 6.
- **Keyboard Escape & focus management in ProjectDrawer:** Pressing `Escape` or clicking the backdrop while a project is focused must close the drawer and release the camera cleanly back to the scroll rail — pinned in Task 6.

---

### Task 1: Project Scaffold, Git Initialization & Design Tokens

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `src/vite-env.d.ts`

**Interfaces:**
- Produces: Working Vite + React + TypeScript + Vitest toolchain, CSS custom properties (`--bg-void`, `--text-primary`, `--accent-shirt`, `--accent-skin`, `--font-display`, `--font-body`, `--font-mono`), and initialized Git repo with `origin` pointing to `https://github.com/Nxxithon/Portfolio_3D.git`.

- [ ] **Step 1: Initialize Git repository and remote**
  Run `git init -b main` and `git remote add origin https://github.com/Nxxithon/Portfolio_3D.git` in `d:\Portfolio`.
- [ ] **Step 2: Create project config and base files**
  Create `.gitignore`, `package.json` (with `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, and devDeps `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `@types/three`, `vitest`), `tsconfig.json`, `vite.config.ts`, `index.html` (loading `Syne`, `Space Grotesk`, `JetBrains Mono` from Google Fonts), `src/vite-env.d.ts`, `src/index.css` (design tokens, custom selection/scrollbar/focus rings, reduced-motion support), and minimal `src/main.tsx`.
- [ ] **Step 3: Install dependencies and verify toolchain**
  Run `npm install` and verify `npx tsc --noEmit` exits 0.
- [ ] **Step 4: Commit scaffold and spec/plan docs**
  `git add . && git commit -m "chore: scaffold Vite React Three.js portfolio project"`

---

### Task 2: Portfolio Data Model & Programmer Identity

**Files:**
- Create: `src/data/portfolio.ts`
- Test: `src/data/portfolio.test.ts`

**Interfaces:**
- Produces:
  - `export type AvatarExpression = 'neutral' | 'warmSmile' | 'amusedSmirk'`
  - `export interface ProjectItem { id: string; index: string; title: string; role: string; year: string; summary: string; challenge: string; stack: string[]; accentColor: string; secondaryColor: string; shaderVariant: 0 | 1 | 2 | 3; liveUrl: string; repoUrl: string }`
  - `export interface PortfolioData { handle: string; name: string; role: string; tagline: string; location: string; status: string; bio: string; codeSnippet: string[]; skills: { group: string; items: string[] }[]; projects: ProjectItem[]; links: { label: string; href: string }[] }`
  - `export const PORTFOLIO: PortfolioData`
  - `export const EXPRESSION_META: Record<AvatarExpression, { label: string; command: string }>`

- [ ] **Step 1: Write failing unit tests in `src/data/portfolio.test.ts`**
  Assert `PORTFOLIO.projects` has 4 unique IDs with distinct `shaderVariant` values (`0..3`), `EXPRESSION_META` covers all 3 expressions (`neutral`, `warmSmile`, `amusedSmirk`), and `PORTFOLIO.links` includes `https://github.com/Nxxithon/Portfolio_3D`.
- [ ] **Step 2: Run Vitest to confirm failure**
  Run: `npx vitest run src/data/portfolio.test.ts` — Expected: FAIL (module not found).
- [ ] **Step 3: Implement `src/data/portfolio.ts`**
  Populate clean, realistic creative-engineer starter content for **Nxxithon** with programmer-flavored `codeSnippet` lines and 4 distinct 3D/software projects, clearly commented for easy editing.
- [ ] **Step 4: Run Vitest to confirm pass**
  Run: `npx vitest run src/data/portfolio.test.ts` — Expected: PASS.
- [ ] **Step 5: Commit**
  `git add src/data/portfolio.ts src/data/portfolio.test.ts && git commit -m "feat: add typed portfolio data model and programmer identity"`

---

### Task 3: Stylized 3D Character (`StylizedAvatar`)

**Files:**
- Create: `src/scene/character/toonMaterials.ts`
- Create: `src/scene/character/faceTexture.ts`
- Create: `src/scene/character/StylizedAvatar.tsx`
- Test: `src/scene/character/faceTexture.test.ts`

**Interfaces:**
- Consumes: `AvatarExpression` from `src/data/portfolio.ts`
- Produces:
  - `CHARACTER_PALETTE` in `toonMaterials.ts` with exact spec hex values.
  - `createToonGradientMap(): THREE.DataTexture` and `createRibbedSweaterTexture(): THREE.CanvasTexture` in `toonMaterials.ts`.
  - `renderFaceToContext(ctx: CanvasRenderingContext2D, width: number, height: number, expression: AvatarExpression, blinkAmount: number): void` and `createFaceCanvasTexture(expression: AvatarExpression): { texture: THREE.CanvasTexture; update: (expression: AvatarExpression, blinkAmount: number) => void; dispose: () => void }` in `faceTexture.ts`.
  - `export function StylizedAvatar(props: { expression: AvatarExpression; scrollProgress: number; onCycleExpression: () => void; reducedMotion: boolean }): JSX.Element` in `StylizedAvatar.tsx`.

- [ ] **Step 1: Write failing unit tests in `src/scene/character/faceTexture.test.ts`**
  Mock a 2D canvas context and verify `renderFaceToContext` draws without error for all 3 expressions (`neutral`, `warmSmile`, `amusedSmirk`), clamps `blinkAmount` outside `[0, 1]`, and produces distinct draw paths for `warmSmile` (teeth fill) vs `neutral` vs `amusedSmirk`.
- [ ] **Step 2: Run Vitest to confirm failure**
  Run: `npx vitest run src/scene/character/faceTexture.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement `toonMaterials.ts` and `faceTexture.ts`**
  Implement exact turnaround palette, 3-step toon gradient texture, vertical-rib sweater texture, and high-res dynamic 2D canvas face renderer with clean disposal.
- [ ] **Step 4: Run Vitest to confirm pass**
  Run: `npx vitest run src/scene/character/faceTexture.test.ts` — Expected: PASS.
- [ ] **Step 5: Implement `StylizedAvatar.tsx`**
  Build the ~1.78-unit, 7-head stylized anime avatar in Three.js matching the turnaround sheet: sculpted head with dynamic face plane, layered off-center parted dark navy hair with bangs & nape coverage, 3D dark charcoal glasses, silver left-ear hoop, ribbed charcoal sweater with light blue collared shirt peeking at collar/cuffs/hem, relaxed denim jeans, chunky black loafers, and black crossbody messenger bag on the left shoulder/left hip, plus idle breathing, periodic blink, pointer-tracking head/eyes, and subtle inverted-hull cel outlines.
- [ ] **Step 6: Verify TypeScript compilation and commit**
  Run `npx tsc --noEmit` — Expected: exit 0.
  `git add src/scene/character && git commit -m "feat: build procedural stylized 3D character from turnaround sheet"`

---

### Task 4: Atmospheric World, Holographic Code Pane & 3D Project Monoliths

**Files:**
- Create: `src/scene/world/Atmosphere.tsx`
- Create: `src/scene/world/FloatingCodePane.tsx`
- Create: `src/scene/world/ProjectMonoliths.tsx`

**Interfaces:**
- Consumes: `ProjectItem`, `PORTFOLIO.codeSnippet` from `src/data/portfolio.ts`
- Produces:
  - `export function Atmosphere(props: { scrollProgress: number; reducedMotion: boolean }): JSX.Element`
  - `export function FloatingCodePane(props: { lines: string[]; scrollProgress: number; reducedMotion: boolean }): JSX.Element`
  - `export const MONOLITH_POSITIONS: ReadonlyArray<[number, number, number]>`
  - `export function ProjectMonoliths(props: { projects: ProjectItem[]; activeProjectId: string | null; hoveredProjectId: string | null; onHoverProject: (id: string | null) => void; onSelectProject: (id: string) => void; reducedMotion: boolean }): JSX.Element`

- [ ] **Step 1: Implement `Atmosphere.tsx`**
  Custom GLSL twilight gradient sky dome (`#0c0f16` zenith to subtle indigo/warm horizon), subtle technical coordinate-grid floor ring beneath the character, and pointer-reactive custom-shader particle field.
- [ ] **Step 2: Implement `FloatingCodePane.tsx`**
  Translucent dark-glass 3D IDE code panel with a high-DPI `CanvasTexture` rendering syntax-highlighted `PORTFOLIO.codeSnippet` (sky-blue `#9ec1e3` keywords, warm sand `#d4a276` strings), gently floating beside the avatar in the About chapter.
- [ ] **Step 3: Implement `ProjectMonoliths.tsx`**
  Arrange 4 floating 3D frames along a curved arc (`MONOLITH_POSITIONS`), each with a distinct custom GLSL procedural shader preview keyed by `shaderVariant`, thin metallic/glass border, smooth hover tilt & glow, and click selection.
- [ ] **Step 4: Verify TypeScript compilation and commit**
  Run `npx tsc --noEmit` — Expected: exit 0.
  `git add src/scene/world && git commit -m "feat: add GLSL atmosphere, 3D code pane, and interactive project monoliths"`

---

### Task 5: Camera Choreography, Scene Composition & WebGL Fallback

**Files:**
- Create: `src/scene/cameraMath.ts`
- Create: `src/scene/CameraRig.tsx`
- Create: `src/scene/Experience.tsx`
- Test: `src/scene/cameraMath.test.ts`

**Interfaces:**
- Consumes: `StylizedAvatar`, `Atmosphere`, `FloatingCodePane`, `ProjectMonoliths`, `MONOLITH_POSITIONS`, `PORTFOLIO`
- Produces:
  - `export interface CameraPose { position: [number, number, number]; target: [number, number, number] }`
  - `export function computeCameraPose(scrollProgress: number, focusedProjectIndex: number | null, isMobile: boolean): CameraPose`
  - `export function getChapterIndex(scrollProgress: number): number`
  - `export function Experience(props: { scrollProgress: number; expression: AvatarExpression; activeProjectId: string | null; hoveredProjectId: string | null; reducedMotion: boolean; onHoverProject: (id: string | null) => void; onSelectProject: (id: string) => void; onCycleExpression: () => void; onCameraTelemetry?: (coords: [number, number, number]) => void }): JSX.Element`

- [ ] **Step 1: Write failing unit tests in `src/scene/cameraMath.test.ts`**
  Test `computeCameraPose` across `0`, `0.33`, `0.66`, `1.0`, out-of-bounds (`-0.5`, `1.8`, `NaN`), focused project index (`0..3`), and `isMobile: true` (pulls camera Z further back); verify no `NaN` values are ever returned. Test `getChapterIndex` boundaries.
- [ ] **Step 2: Run Vitest to confirm failure**
  Run: `npx vitest run src/scene/cameraMath.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement `cameraMath.ts`, `CameraRig.tsx`, and `Experience.tsx`**
  Implement clamped Catmull-Rom / cubic waypoint interpolation, smooth damped R3F camera rig with pointer parallax and throttled telemetry callback, lighting rig (warm rim `#f2c6a0`, cool sky-blue fill `#9ec1e3`), and a React ErrorBoundary + WebGL availability check rendering a clean editorial fallback view when WebGL is unavailable.
- [ ] **Step 4: Run Vitest and TypeScript check**
  Run: `npx vitest run src/scene/cameraMath.test.ts && npx tsc --noEmit` — Expected: PASS.
- [ ] **Step 5: Commit**
  `git add src/scene && git commit -m "feat: add scroll-driven camera rig, scene composition, and WebGL fallback"`

---

### Task 6: Procedural Audio, Editorial HUD & App Integration

**Files:**
- Create: `src/audio/ambientAudio.ts`
- Create: `src/components/Preloader.tsx`
- Create: `src/components/CustomCursor.tsx`
- Create: `src/components/NavigationHud.tsx`
- Create: `src/components/ExpressionSwitcher.tsx`
- Create: `src/components/ChapterOverlay.tsx`
- Create: `src/components/ProjectDrawer.tsx`
- Create: `src/App.tsx`
- Test: `src/audio/ambientAudio.test.ts`

**Interfaces:**
- Consumes: `PORTFOLIO`, `EXPRESSION_META`, `Experience`, `getChapterIndex`
- Produces: Complete interactive portfolio application wired with Lenis smooth scroll, GSAP intro curtain, live camera telemetry HUD, expression switcher (`mood.set(...)`), keyboard-accessible project drawer (`Escape` to close), and muted-by-default procedural Web Audio controller.

- [ ] **Step 1: Write failing unit tests in `src/audio/ambientAudio.test.ts`**
  Verify `AmbientAudioController` starts muted (`isEnabled() === false`), safely handles missing `window.AudioContext` without throwing, and toggles cleanly.
- [ ] **Step 2: Run Vitest to confirm failure**
  Run: `npx vitest run src/audio/ambientAudio.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement `ambientAudio.ts` and confirm test passes**
  Run: `npx vitest run src/audio/ambientAudio.test.ts` — Expected: PASS.
- [ ] **Step 4: Implement UI components and `App.tsx`**
  Build `Preloader`, `CustomCursor`, `NavigationHud` (with live monospace camera coordinates and clean SVG audio toggle), `ExpressionSwitcher`, `ChapterOverlay` (editorial Unseen-style typography with zero eyebrow labels above headings), `ProjectDrawer` (with Escape key handler & backdrop close), and wire everything in `App.tsx` with Lenis smooth scroll and `prefers-reduced-motion` detection.
- [ ] **Step 5: Verify full test suite and production build**
  Run `npx vitest run && npm run build` — Expected: all tests PASS, Vite build succeeds with 0 errors.
- [ ] **Step 6: Commit**
  `git add src && git commit -m "feat: add editorial programmer HUD, procedural audio, and app integration"`

---

### Task 7: Verification & Push to GitHub (`Nxxithon/Portfolio_3D`)

**Files:**
- Modify: `README.md` (create clean README with local dev instructions & how to edit `src/data/portfolio.ts`)

- [ ] **Step 1: Create `README.md`**
  Document stack, quick start (`npm install`, `npm run dev`, `npm run build`), and how to customize `src/data/portfolio.ts`.
- [ ] **Step 2: Run full verification suite**
  Run `npx tsc --noEmit && npx vitest run && npm run build` and verify live dev server serves `index.html` cleanly.
- [ ] **Step 3: Commit README and push to GitHub**
  `git add README.md && git commit -m "docs: add portfolio README"`
  `git push -u origin main`
