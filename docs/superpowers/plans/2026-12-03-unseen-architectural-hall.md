# Unseen Studio Architectural Hall & Courtyard Pass — Living Walkthrough

**Date:** 2026-12-03  
**Repo:** `https://github.com/Nxxithon/Portfolio_3D`  
**Live Browser Reference:** `https://unseen.co/` (`Index`) & `https://unseen.co/projects/`  
**Status:** Complete (All checks passed)  

Based on direct browser inspection of `unseen.co` and `unseen.co/projects/`, this upgrade replaces the dark space backdrop with Unseen Studio's signature **luminous alabaster & sunlit-plaster architectural hall** (extruded 3D rounded arch colonnades, stepped courtyard staircase, rippling reflective water, iridescent pearl sphere, 3D fluttering butterflies, radial edge chromatic aberration + film grain, and Unseen's editorial serif/sans UI with pill filters) while keeping Nxxithon's **3D Voxel Character** and beloved **live-typing `scene.ts` code panel** front and center.

Each box is checked `[x]` only after its automated test/build check passes.

---

## Phase 1 — Project Categories, Fonts & Butterfly Flight Math
- [x] Update `index.html` to load `Cormorant Garamond` (300, 300 italic, 500 italic) alongside `Space Grotesk` and `JetBrains Mono`.
- [x] Extend `src/data/portfolio.ts` (`ProjectItem.category`: `'WebGL' | 'Frontend' | 'Systems'`) + `PROJECT_CATEGORIES` for the Unseen pill filter bar, and update `src/data/portfolio.test.ts`.
- [x] Create `src/scene/world/butterflyMath.ts` + `src/scene/world/butterflyMath.test.ts` — pure deterministic upward-drifting & looping flight solver for fluttering hall butterflies.
- [x] **Check 1:** `npx vitest run src/data/portfolio.test.ts src/scene/world/butterflyMath.test.ts` passes.

## Phase 2 — 3D Architectural Colonnade, Sunlit Stairs, Rippling Water & Iridescent Pearl
- [x] Create `src/scene/world/UnseenArchitecture.tsx`:
  - Symmetrical left & right extruded 3D rounded-arch colonnades (`THREE.ExtrudeGeometry`) fading into luminous gallery fog.
  - Central sunlit stepped plaster staircase plinth beneath Nxxithon's 3D voxel character.
  - Custom GLSL rippling reflective courtyard water plane surrounding the plinth and colonnade bases.
  - Signature pearlescent thin-film iridescent sphere resting on the courtyard ledge.
- [x] Update `src/scene/world/Atmosphere.tsx` — smooth warm sunlit-blush (`Index`) to cool silver-alabaster (`Projects`) sky gradient dome.
- [x] **Check 2:** `npx tsc --noEmit` passes.

## Phase 3 — 3D Fluttering Butterflies, Lens Chromatic Aberration & Scene Wiring
- [x] Create `src/scene/world/FlutteringButterflies.tsx` — 38 instanced 3D butterflies with custom GLSL wing-flapping vertex shader (`sin(uTime * speed + phase) * abs(x)`) drifting upward through the hall.
- [x] Upgrade `src/scene/PostEffects.tsx` — add radial edge `ChromaticAberration` (`radialModulation`, `modulationOffset`), crisp film `Noise` grain, soft `Vignette`, and gentle `Bloom` tuned for the bright alabaster palette.
- [x] Update `src/scene/Experience.tsx`, `src/scene/cameraMath.ts`, and `src/scene/world/ProjectMonoliths.tsx` — sunlit directional shadows, alabaster fog color blending, and filter-aware 3D project frames.
- [x] **Check 3:** `npx tsc --noEmit` passes.

## Phase 4 — Unseen Editorial Alabaster UI, Filter Pills & Waveform Audio Button
- [x] Overhaul `src/index.css` — alabaster/off-black editorial tokens, mixed serif-italic + grotesk display typography (`Engineering the unexpected`), Unseen pill filter bar, 2-column project showcase with `1px` hairlines & `↘` arrows, inertia cursor ring, and high-contrast drawer.
- [x] Update `src/components/NavigationHud.tsx` — `nxxithon studio®` sans+serif wordmark top-left, `Index / Projects / About / Contact` + white circular `••` menu button top-right, and Unseen's iconic bottom-left `48×48` circular black audio button (5 vertical waveform bars when active, 5 dots when muted).
- [x] Update `src/components/ChapterOverlay.tsx` & `src/App.tsx` — Unseen Hero CTA (`View selected work ↘`), `Selected Projects` centered header + working category pill filter bar with superscript counts.
- [x] **Check 4:** `npm test` (8 files, 21/21 passed) + `npm run build` pass with 0 errors.

## Phase 5 — Final Secret Scan & Git Commit
- [x] Run secret scan across `src/` and `docs/` (0 hits).
- [x] Commit all changes cleanly on `main`.
