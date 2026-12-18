---
name: add-world-content
description: >-
  Use this skill when adding or modifying 3D props, buildings, interiors, pixel-art textures,
  materials, landmarks, interactable portals/doors, or level definitions in the Barclay Street 3D game.
---

# Adding Modular World Content

Follow this workflow whenever extending the 3D world so geometry deduplication, nested physics transforms, pixel-art styling, and GPU cleanup remain automatic.

## 1. Textures & Materials (If New Visual Surfaces Are Needed)

1. Add crisp low-res procedural pixel-art canvas helpers (`32x32`, `48x48`, or `64x64` using `ditherRect`, `stippleRect`, `finalizePixelTexture`) to the matching module under `src/world/textures/`:
   - Buildings, stone, metal, awnings, signage: `src/world/textures/architecturalTextures.ts`
   - Roadway, vehicles, street props, glows: `src/world/textures/streetTextures.ts`
   - Foliage, bark, grass, water, sky: `src/world/textures/natureTextures.ts`
2. Register its factory function inside `createMaterialFactories()` in `src/world/core/MaterialLibrary.ts` (use `flatShading: true` and nearest-filtered pixel textures). The `MaterialId` union is derived automatically from `createMaterialFactories` and re-exported by `src/world/core/Blueprint.ts`.
3. For bespoke signage with metallic marquee styling, set `finish: SIGN_FINISH.marquee` on `SignSpec`.

## 2. Author Declarative Blueprints (No Direct Three.js or Rapier Imports)

- **Reusable props**: create `src/world/prefabs/<PropName>.ts` exporting `create<PropName>Blueprint(): Blueprint`.
- **Buildings, landmarks, interiors**: create `src/world/buildings/<BuildingName>.ts` exporting `create<BuildingName>Blueprint(): Blueprint`.

Use only helpers from `@/world/core/Blueprint`:

- Meshes: `box`, `cylinder`, `cone`, `plane`, `octahedron`, `dodecahedron`, `trianglePrism`, `pointedArch`
- Tags: set `tag: PART_TAG.water` (adding new keys to `PART_TAG` as needed) on animated meshes queried by `WorldScene`
- Physics: declare static AABBs/OBBs via `collider(center, halfExtents, rot?)` in local blueprint space so `BlueprintBuilder` handles nested placement rotation/scale automatically
- Lighting & Glows: use `pointLight(...)` and `halo(...)`
- Composition: nest reusable prefabs via `child(subBlueprint, pos?, rot?, scale?)`

> ESLint forbids importing `'three'` or `'@dimforge/rapier3d-compat'` inside `src/world/prefabs/`, `src/world/buildings/`, and `src/world/levels/`.

## 3. Register & Place in a Level

1. Add the kebab-case factory entry to `BLUEPRINT_FACTORIES` in `src/world/core/PrefabRegistry.ts` (`BlueprintId` is derived automatically from its keys).
2. Register any new `LEVEL_ID` or `BUILDING_ID` constants in `src/world/core/LevelDefinition.ts` and add a `LevelPlacement` entry (and optional `landmarks`, `interactables`, `initialProps`, or `boundaryColliders`) in `src/world/levels/barclayExterior.level.ts` or a new `src/world/levels/<levelId>.level.ts`.
3. Keep walkable doorways, sidewalks, plazas, and steps unobstructed.

## 4. Validate & Update Architectural Tests

1. Add or update assertions in `src/__tests__/WorldArchitecture.test.ts` (for example, raycast walkability checks for any new entrance or interior doorway).
2. Run:
   ```bash
   npm run format:check && npm run check
   ```
3. Verify `WorldArchitecture.test.ts` validates all `BLUEPRINT_FACTORIES`, `MaterialId` references, and walkability paths with zero errors.
