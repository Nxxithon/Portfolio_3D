# 2.5D Action Character Sheet & Camera Fix — Living Walkthrough

**Date:** 2026-12-04  
**Repo:** `https://github.com/Nxxithon/Portfolio_3D`  
**Status:** Complete (All checks passed)  

Goal:
1. Fix the camera bug where scrolling into `Selected Projects` (`Chapter 1`) zoomed straight into the character's face (`[0, 1.68, 1.25]`). Keep a comfortable `z >= 3.05m` architectural framing across all chapters and step the avatar politely to the side during `Selected Projects`.
2. Wire the newly generated companion **2.5D Action & Emotion Sheet** (`oak-action-sheet.jpg`: `WAVE`, `PRESENT`, `DEV MODE`, `THINKING` + `FOCUSED`, `EXCITED`, `PLAYFUL WINK`) alongside the original sheet (`oak-chill-reference.jpg`) so the 2.5D character changes poses and emotions dynamically based on visitor actions.
3. Set **2.5D Illustrated** as the default hero character and add a compact `2.5D | Voxel` toggle in `NavigationHud.tsx`.

Each box is checked `[x]` only after its automated test/build check passes.

---

## Phase 1 — Stage Action Sheet & Measure Exact Pixel Bounding Boxes
- [x] Copy `nxxithon_action_sheet_spaced_1796347037852.jpg` to `src/scene/character/oak-action-sheet.jpg`.
- [x] Measure exact pixel dimensions and bounding boxes for `WAVE`, `PRESENT`, `DEV MODE`, `THINKING`, and reaction heads (`FOCUSED`, `EXCITED`, `PLAYFUL WINK`), including clean mask separation between `DEV MODE`'s laptop tip and `THINKING`'s sleeve.

## Phase 2 — Fix `Selected Projects` Camera Trajectory (`cameraMath.ts`)
- [x] Update `CHAPTER_WAYPOINTS` in `src/scene/cameraMath.ts` so `Chapter 1 (Selected Projects)` sweeps along a wide architectural colonnade vista (`z = 3.45`) instead of ramming `[0, 1.68, 1.25]` into the character's face, and `Chapter 2 (About)` keeps a clean medium-full framing (`z = 3.35`) showing the laptop `DEV MODE` pose + `scene.ts` code panel.
- [x] Add regression assertion in `src/scene/cameraMath.test.ts` verifying the camera never approaches closer than `3.0m` in Z during normal scroll (`0..1`).
- [x] **Check 1:** `npx vitest run src/scene/cameraMath.test.ts` passes.

## Phase 3 — Multi-Pose & Multi-Reaction 2.5D Character (`IllustratedAvatar.tsx`)
- [x] Extend `AvatarExpression` in `src/data/portfolio.ts` with `'focused'` and `'excited'` (`neutral`, `warmSmile`, `amusedSmirk`, `focused`, `excited`, `playfulWink`) and `AvatarPose` (`'chill' | 'wave' | 'present' | 'devMode' | 'thinking'`).
- [x] Add `resolveAvatarPose` state-machine helper + unit tests in `src/scene/character/illustratedAvatarMotion.ts` & `illustratedAvatarMotion.test.ts` mapping visitor actions (greeting, hovering/viewing projects, category filtering, About dev-mode, Contact) to poses.
- [x] Enhance `src/scene/character/illustratedAvatarArt.ts` (+ tests) with optional polygon exclusion / soft alpha edge anti-aliasing so `DEV MODE` and `THINKING` slice cleanly with zero paper fringe or sleeve overlap.
- [x] Upgrade `src/scene/character/IllustratedAvatar.tsx` to render all 5 poses with smooth spring micro-bounce transitions, breathing idle motion, stage X-offset during `Selected Projects`, and all 6 expressions.
- [x] **Check 2:** `npx vitest run src/scene/character/` passes.

## Phase 4 — Default 2.5D Mode + `2.5D | Voxel` HUD Toggle
- [x] Make **2.5D Illustrated** the default mode in `src/App.tsx` (while still supporting `?avatar=voxel` and a live `2.5D | Voxel` pill toggle in `src/components/NavigationHud.tsx`).
- [x] Wire filter-pill clicks (`thinking` + `focused`), project hover/select (`present` + `amusedSmirk` / `excited`), `Say hi` / avatar clicks (`wave` + `warmSmile` / `playfulWink`), `About` (`devMode`), and `Contact` (`wave`).
- [x] **Check 3:** Full test suite (`npm test` — 10 files, 28/28 passed) + production build (`npm run build`) pass cleanly.
