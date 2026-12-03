# Cinematic Unseen-Style Pass — Living Walkthrough

**Date:** 2026-12-03  
**Repo:** `https://github.com/Nxxithon/Portfolio_3D`  
**Reference:** [Unseen Studio](https://unseen.co/)  
**Status:** Complete (All checks passed)  

Goal: make the scene feel like Unseen Studio — big liquid iridescent sculptures drifting in the background, a cinematic lens (bloom, grain, vignette, subtle chromatic aberration), scroll-velocity-reactive motion, and a signature intro where the voxel character assembles itself. The code panel stays (user favorite) and gets a live typing effect.

Each box is checked `[x]` only after its check passes.

---

## Phase 1 — Packages & Motion Store
- [x] Install `@react-three/postprocessing` + `postprocessing`.
- [x] Create `src/scene/motionStore.ts` — shared, render-free store for smoothed scroll velocity (`setScrollVelocity`, `getScrollVelocity`) fed by Lenis.
- [x] Create `src/scene/motionStore.test.ts` — clamps NaN/huge values, decays toward 0.
- [x] **Check 1:** `npx vitest run src/scene/motionStore.test.ts` passes.

## Phase 2 — Iridescent Background Sculptures
- [x] Create `src/scene/world/BackgroundSculptures.tsx` — 4 large noise-displaced liquid blobs + 1 slow torus-knot ribbon with custom GLSL thin-film iridescence (fresnel + spectral shift), drifting, pointer-reactive, and scroll-velocity-reactive.
- [x] Remove the cheap horizon `gridHelper` from `Atmosphere.tsx`.
- [x] **Check 2:** `npx tsc --noEmit` passes.

## Phase 3 — Signature Voxel Assembly Intro
- [x] Create `src/scene/character/voxelAssembly.ts` — pure `computeAssemblyOffset(progress, seed, cellY)` that scatters voxels and eases them into place, staggered bottom-to-top.
- [x] Create `src/scene/character/voxelAssembly.test.ts` — offset is ~0 at progress 1, non-zero at 0, always finite.
- [x] Wire assembly into `StylizedAvatar.tsx` `VoxelPart` (animates only during intro, then stops updating).
- [x] Add camera intro dolly-in in `CameraRig.tsx`.
- [x] **Check 3:** `npx vitest run src/scene/character/` passes.

## Phase 4 — Cinematic Lens & Lighting
- [x] Add `src/scene/PostEffects.tsx` — Bloom, film Noise grain, Vignette.
- [x] Add drei `Environment` with procedural `Lightformer`s (no network assets) for glossy reflections.
- [x] Upgrade `ProjectMonoliths.tsx` — scroll-velocity wave bend + RGB-split on hover.
- [x] **Check 4:** `npx tsc --noEmit` passes.

## Phase 5 — Code Panel Upgrade (user favorite)
- [x] `FloatingCodePane.tsx` — live typing animation with blinking caret, soft glow edge, loops gently.
- [x] **Check 5:** `npm test` (7 files, 20/20 passed) + `npm run build` pass.

## Phase 6 — Ship Checks
- [x] Secret scan over `src/` and `docs/` (0 hits).
- [x] Commit on `main`.
