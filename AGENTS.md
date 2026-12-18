# Project Guardrails & Engineering Standards — 10 Barclay Street 3D

Follow these repository conventions for every change in `/home/antigravity/evandrewry/agy`.

## 1. Declarative 3D World Architecture

Keep the 3D scene data modular and declarative under `src/world/`, leaving runtime execution generic in [`src/scenes/WorldScene.ts`](src/scenes/WorldScene.ts) and pluggable runtime systems in `src/systems/`:

- **Reusable props** (trees, lamps, cars, benches, fixtures): `src/world/prefabs/<Name>.ts`
- **Buildings, landmarks, street segments, rooms, tunnels**: `src/world/buildings/<Name>.ts`
- **Procedural pixel textures**: domain modules under `src/world/textures/` (`sharedArchitecturalTextures.ts`, `barclayTextures.ts`, `woolworthTextures.ts`, `civicEastTextures.ts`, `streetTextures.ts`, `natureTextures.ts`)
- **Material packs**: register texture/material factories inside domain packs under `src/world/materials/` (`sharedMaterials.ts`, `barclayMaterials.ts`, `woolworthMaterials.ts`, `civicEastMaterials.ts`) and compose pack types in [`src/world/core/MaterialLibrary.ts`](src/world/core/MaterialLibrary.ts) (`MaterialId` is derived via type-only imports and re-exported from [`src/world/core/Blueprint.ts`](src/world/core/Blueprint.ts); use `SIGN_FINISH` and `PART_TAG` constants)
- **Zone packs & registries**: group blueprints + material packs into lazy-loadable bundles under `src/world/packs/` (`sharedProps.pack.ts`, `barclayExterior.pack.ts`, …) registered in [`src/world/levels/LevelRegistry.ts`](src/world/levels/LevelRegistry.ts); keep `BlueprintId` derived via type-only pack imports in [`src/world/core/PrefabRegistry.ts`](src/world/core/PrefabRegistry.ts)
- **Levels, interiors & underground zones**: register `LEVEL_ID` / `BUILDING_ID` constants in [`src/world/core/LevelDefinition.ts`](src/world/core/LevelDefinition.ts) and declare `zoneKind`, named `spawnPoints`, placements, lighting, landmarks, interactables (`targetLevel`/`targetSpawn`), and boundary colliders in `src/world/levels/<id>.level.ts`
- **Modular runtime systems & state**: author gameplay behaviors (NPCs, doors, traffic, landmarks, water) as [`WorldSystem`](src/world/core/WorldSystem.ts) modules under `src/systems/` and persist cross-zone progress in [`WorldStateStore`](src/engine/WorldStateStore.ts)

**Strict Rule**: Never write imperative Three.js scene builders or import `three` or `@dimforge/rapier3d-compat` inside `src/world/prefabs/`, `src/world/buildings/`, or `src/world/levels/`. Always compose `Blueprint` records with helper constructors (`box`, `cylinder`, `cone`, `plane`, `octahedron`, `dodecahedron`, `trianglePrism`, `pointedArch`, `collider`, `pointLight`, `halo`, `child`).

## 2. Art Direction (_Queen's Domain_ Retro Pixel-Art)

- Generate textures on low-resolution pixel canvases (`32x32`, `48x48`, `64x64`, `128x40`) via [`src/world/core/PixelArtCanvas.ts`](src/world/core/PixelArtCanvas.ts) (`ditherRect`, `stippleRect`, `finalizePixelTexture` with nearest-neighbor filtering).
- Use `flatShading: true`, emissive dusk window maps, additive pixel glow halos, faceted low-poly geometry, and the 360p Bayer-dithered `RetroPostProcess` pass.
- Avoid smooth untextured primitives ("Roblox" look) or high-resolution blurred gradients.

## 3. UI & DOM Standards

- Author all HUD, menus, settings modals, toasts, and debug views as Preact TSX components under `src/ui/`, state-driven via `EventBus` and `SettingsStore`.
- Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `querySelector`, or `querySelectorAll` anywhere in `src/` (enforced by ESLint). Use JSX templates, component refs, or direct root mount IDs in `src/main.ts`.

## 4. Physics, Memory & Bundling

- `BlueprintBuilder` automatically batches repeated untagged static geometry/material parts into `THREE.InstancedMesh` draw calls and tracks geometries, materials, textures, and instanced batches in `ResourceTracker` so zone transitions dispose all GPU memory cleanly.
- Declare static colliders inside `Blueprint.colliders` so `BlueprintBuilder` automatically transforms centers, scales half-extents, and composes nested rotations into Rapier world space.
- Keep walkable pedestrian paths unobstructed (for example, Public Plaza Park north entrance at `z = -9.75`, 10 Barclay Street colonnade, St. Peter's granite steps) and cover them in `src/__tests__/WorldArchitecture.test.ts`.
- Keep `WorldScene` and level modules (`loadLevelModule` in `src/world/levels/LevelRegistry.ts`) dynamically imported in `src/engine/GameApp.ts` so Rapier WASM and per-zone packs stay lazy-loaded in async chunks.

## 5. Verification & Release Workflow

Use a 3-tier verification pyramid so checks stay fast and spend zero unnecessary agent quota:

1. **Tier 1 — Always (~3s, 0 browser quota)**:
   ```bash
   npm run format && npm run format:check && npm run check && npm run build:pages
   ```
   Enforces Prettier formatting, TypeScript strictness, ESLint DOM/architecture bans, Vitest blueprint/material/walkability guards, and async bundle splitting.
2. **Tier 2 — Headless Playwright Smoke & Visual Check (~15s, 0 browser-subagent quota)**:
   Run after runtime, gameplay, UI, or rendering changes against `http://localhost:5173`:
   ```bash
   npm run qa:smoke
   ```
   Pass `--screenshots-dir <artifact-dir>/qa` when verifying visual/layout/shader changes and inspect the PNG frames with `view_file`.
3. **Tier 3 — Interactive Browser Subagent (Rare)**:
   Reserve the `browser` subagent strictly for interactive pointer-lock/orbit feel or ad-hoc visual inspection that headless Playwright cannot cover.
4. **Release**: Once verified, commit to `main`, push to `origin/main`, and watch the `Deploy to GitHub Pages` GitHub Actions workflow until `conclusion: success`.

## Project Skills

- **Adding 3D content, textures, materials, buildings, or levels**: [.agents/skills/add-world-content/SKILL.md](.agents/skills/add-world-content/SKILL.md)
- **Running verification, browser QA, and GitHub Pages deployment**: [.agents/skills/verify-and-deploy/SKILL.md](.agents/skills/verify-and-deploy/SKILL.md)
