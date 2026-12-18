---
name: add-world-content
description: >-
  Use this skill when adding or modifying 3D props, buildings, interiors, pixel-art textures,
  materials, landmarks, interactable portals/doors, or level definitions in the Barclay Street 3D game.
---

# Adding Modular World Content

Follow this workflow whenever extending the 3D world so geometry deduplication, automatic `InstancedMesh` batching, nested physics transforms, pixel-art styling, and GPU cleanup remain automatic.

## 1. Textures & Material Packs (If New Visual Surfaces Are Needed)

1. Add crisp low-res procedural pixel-art canvas helpers (`32x32`, `48x48`, or `64x64` using `ditherRect`, `stippleRect`, `finalizePixelTexture`) to the matching domain module under `src/world/textures/`:
   - Shared stone, brick glass, windows, bronze, copper: `src/world/textures/sharedArchitecturalTextures.ts`
   - Barclay corridor / Plaza / Four Seasons / WTC: `src/world/textures/barclayTextures.ts`
   - Woolworth terracotta & tracery: `src/world/textures/woolworthTextures.ts`
   - City Hall Park, Park Row, Brooklyn Bridge: `src/world/textures/civicEastTextures.ts`
   - Roadway, vehicles, street props, glows: `src/world/textures/streetTextures.ts`
   - Foliage, bark, grass, water, sky: `src/world/textures/natureTextures.ts`
2. Register new material factories in the matching module under `src/world/materials/` (`sharedMaterials.ts`, `barclayMaterials.ts`, `woolworthMaterials.ts`, `civicEastMaterials.ts`, or a new zone material pack). Include any new pack type in `MaterialId` inside `src/world/core/MaterialLibrary.ts` (via `import type`, never a runtime import) and include its pack factory in the level's `materialPacks`.
3. For bespoke signage with metallic marquee styling, set `finish: SIGN_FINISH.marquee` on `SignSpec`.

## 2. Author Declarative Blueprints (No Direct Three.js or Rapier Imports)

- **Reusable props**: create `src/world/prefabs/<PropName>.ts` exporting `create<PropName>Blueprint(): Blueprint`.
- **Buildings, landmarks, interiors, tunnels**: create `src/world/buildings/<BuildingName>.ts` exporting `create<BuildingName>Blueprint(): Blueprint`.

Use only helpers from `@/world/core/Blueprint`:

- Meshes: `box`, `cylinder`, `cone`, `plane`, `octahedron`, `dodecahedron`, `trianglePrism`, `pointedArch`
- Tags: set `tag: PART_TAG.water` (adding new keys to `PART_TAG` as needed) on animated meshes queried by `WorldSystem` modules; untagged static parts are automatically batched into `THREE.InstancedMesh`
- Physics: declare static AABBs/OBBs via `collider(center, halfExtents, rot?)` in local blueprint space so `BlueprintBuilder` handles nested placement rotation/scale automatically
- Lighting & Glows: use `pointLight(...)` and `halo(...)`
- Composition: nest reusable prefabs via `child(subBlueprint, pos?, rot?, scale?)`

> ESLint forbids importing `'three'` or `'@dimforge/rapier3d-compat'` inside `src/world/prefabs/`, `src/world/buildings/`, and `src/world/levels/`.

## 3. Register Zone Packs & Levels

1. Add reusable cross-zone prop factories to `SHARED_PROP_BLUEPRINTS` in `src/world/packs/sharedProps.pack.ts` or zone-specific blueprints to `src/world/packs/<zone>.pack.ts` (`export const <ZONE>_BLUEPRINTS = { ... } satisfies Record<string, () => Blueprint>`), and union its type into `BlueprintId` in `src/world/core/PrefabRegistry.ts`.
2. Register `LEVEL_ID` / `BUILDING_ID` constants in `src/world/core/LevelDefinition.ts`.
3. Define `LevelDefinition` (`zoneKind`, `playerSpawn`, optional named `spawnPoints`, `placements`, `lighting`, `landmarks`, `interactables` with optional `targetLevel`/`targetSpawn`, `boundaryColliders`) in `src/world/levels/<id>.level.ts`.
4. Bundle `{ level, materialPacks, blueprintFactories }` as a `LevelModule` in `src/world/packs/<zone>.pack.ts` and register a lazy `import()` loader in `LEVEL_LOADERS` inside `src/world/levels/LevelRegistry.ts`.
5. For new gameplay mechanics (NPCs, quests, interior logic), add a `WorldSystem` module under `src/systems/` and read/write cross-zone state in `WorldStateStore`.

## 4. Validate & Update Architectural Tests

1. Add or update assertions in `src/__tests__/WorldArchitecture.test.ts` (for example, raycast walkability checks for any new entrance, interior doorway, or underground tunnel, plus checking the new pack's material & blueprint coverage).
2. Run:
   ```bash
   npm run format:check && npm run check
   ```
3. Verify `WorldArchitecture.test.ts` validates all blueprints, `MaterialId` references, `InstancedMesh` batching, and walkability paths with zero errors.
