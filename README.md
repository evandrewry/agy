# 10 Barclay Street — Lower Manhattan 3D

Walkable 3D browser streetscape set along **Barclay Street** between **Broadway** and **Church Street** in Lower Manhattan, powered by **Three.js**, **Rapier3D** fixed-timestep physics, **Preact (TSX)** UI, **TypeScript**, and **Vite**.

## Featured Block & Architectural Landmarks

- **10 Barclay Street (Barclay Tower — South Side)** — Walkable 3-story limestone colonnade on polished granite plinths, cast-bronze diamond lattice frieze, 3 glowing amber hexagonal lantern chandeliers, dark brushed-bronze revolving doors with brushed-gold `10` numerals, teal mosaic pedestal fountain alcove, projecting bay-window shaft, and 56-story pale warm cream precast setbacks.
- **22 Barclay Street (St. Peter's Roman Catholic Church)** — 1836 Greek Revival Quincy granite temple-front with 5 climbable granite steps, black wrought-iron handrails, 6 Ionic columns, triangular pediment with gold cross, and Church Street perimeter yard fence.
- **225 Broadway (Transportation Building)** — 1927 Renaissance Revival tan-buff brick and limestone tower anchoring the southeast Broadway corner.
- **Four Seasons Hotel New York Downtown / 30 Park Place (27 Barclay St — North Side)** — 82-story Robert A.M. Stern Indiana limestone tower with curved cantilevered bronze-and-glass marquee, 3 angled flags, and **CUT by Wolfgang Puck** burgundy fabric awnings and sidewalk café umbrellas.
- **Through-Block Public Plaza Park (`99 Church St`)** — Unobstructed granite-paved urban park featuring raised cast-stone planters with boxwood and Honey Locust trees, white Bertoia chairs and bistro tables, wood-slat benches with warm under-bench lighting, 4 brushed-steel cantilevered light standards, and a swirling translucent glass-shingle fountain sculpture.
- **The Woolworth Building (`1–15 Barclay St / 233 Broadway`)** — Cass Gilbert's Neo-Gothic glazed ivory terracotta landmark with triple pointed Gothic entrance arches, continuous beveled vertical piers, gold-on-cobalt-blue spandrels, corner pinnacles, and verdigris green copper pyramidal spire.
- **Broadway & Church Street Bookends** — City Hall Park lawn, fence, and City Hall cupola east across Broadway; 90 Church Street, 100 Church Street, 7 WTC, and One World Trade Center across Church Street.

## Controls

| Action                                       | Input                                         |
| -------------------------------------------- | --------------------------------------------- |
| Move / Sprint                                | `WASD` / `Arrow Keys`, hold `Shift` to sprint |
| Jump                                         | `Space` (with coyote time & jump buffer)      |
| Look Around                                  | Click viewport to lock mouse or drag mouse    |
| Zoom                                         | Mouse Wheel                                   |
| Interact (Landmarks / 10 Barclay Lobby Door) | `E`                                           |
| Pause / Menu                                 | `Esc`                                         |
| Debug Inspector                              | `F3` or `` ` ``                               |
| Physics Collider Wireframe                   | `P`                                           |
| Toggle Controls Bar                          | `H`                                           |

## Project Structure

```text
src/
├── audio/           # Web Audio synthesized foley, ambience, and gain buses
├── config/          # Engine constants, keybindings, sky/camera settings
├── engine/          # GameApp orchestrator, Renderer, GameLoop, SceneManager, SettingsStore
├── entities/        # PlayerController (Rapier kinematic capsule), ThirdPersonCamera, BeaconPickup, PhysicsProp
├── input/           # Keyboard, mouse pointer-lock/drag, gamepad input manager
├── physics/         # Rapier3D initialization, colliders, raycasts, wireframe visualizer
├── scenes/
│   ├── GameScene.ts
│   ├── BarclayExteriorScene.ts
│   └── barclay/
│       ├── ResourceTracker.ts
│       ├── BarclayTextures.ts
│       ├── buildBarclayTower.ts
│       ├── buildNorthSide.ts
│       ├── buildSouthAndBackdrop.ts
│       └── buildStreetscape.ts
├── styles/          # Main dark glassmorphic HUD & menu styles
├── types/           # EventBus, GameState, telemetry, settings TypeScript contracts
├── ui/              # Preact TSX HUD, title/pause menus, settings, DebugInspector, toasts
└── utils/           # Math helpers and typed EventBus
```

## Development & Production Scripts

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Format & lint / typecheck / test
npm run format
npm run format:check
npm run check

# Production builds (root or GitHub Pages subpath)
npm run build
npm run build:pages
npm run preview:pages
```
