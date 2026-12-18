# 10 Barclay Street — Lower Manhattan 3D

Walkable 3D browser streetscape set along **Barclay Street** between **Broadway** and **Church Street** in Lower Manhattan, powered by **Three.js**, **Rapier3D** fixed-timestep physics, **Preact (TSX)** UI, **TypeScript**, and **Vite**.

## Featured Block & Architectural Landmarks

- **10 Barclay Street (Barclay Tower — South Side)** — Walkable 3-story limestone colonnade on polished granite plinths, cast-bronze diamond lattice frieze, 3 glowing amber hexagonal lantern chandeliers, dark brushed-bronze revolving doors with brushed-gold `10` numerals, teal mosaic pedestal fountain alcove, projecting bay-window shaft, and 56-story pale warm cream precast setbacks.
- **22 Barclay Street (St. Peter's Roman Catholic Church)** — 1836 Greek Revival Quincy granite temple-front with 5 climbable granite steps, black wrought-iron handrails, 6 Ionic columns, triangular pediment with gold cross, and Church Street perimeter yard fence.
- **225 Broadway (Transportation Building)** — 1927 Renaissance Revival tan-buff brick and limestone tower anchoring the southeast Broadway corner.
- **Four Seasons Hotel New York Downtown / 30 Park Place (27 Barclay St — North Side)** — 82-story Robert A.M. Stern Indiana limestone tower with curved cantilevered bronze-and-glass marquee, 3 angled flags, and **CUT by Wolfgang Puck** burgundy fabric awnings and sidewalk café umbrellas.
- **Through-Block Public Plaza Park (`99 Church St`)** — Granite-paved urban park arranged in three ascending north-to-south terraces connected by centered LED-lit steps and walkable ADA ramps: a South Third translucent glass-shingle fountain, Bertoia café sets, and sleek black granite bench; a Middle Third with dual semi-circular under-lit wood-slat benches and landscaped alcoves; and a North Third crowned by a raised glass-and-steel cascading water table beneath Honey Locust trees and cantilevered boom-arm light poles.
- **The Woolworth Building (`1–15 Barclay St / 233 Broadway`)** — Cass Gilbert's Neo-Gothic glazed ivory terracotta landmark featuring flat-headed dark-bronze ground storefronts and portals beneath a pierced quatrefoil frieze and 2nd-floor Tudor arches along Barclay Street and Park Place, Broadway triple Gothic arches, a 3-story limestone & Boston-ivy west plaza wall with South Barclay parking garage (`30 Park Place Annex`), four horizontal west light-court sky-ties uniting the twin 30-story copper-gabled wings, and a 60-story square cathedral tower topped by flying buttresses, gargoyles, and a verdigris-gold spire.
- **East of Broadway — City Hall Park, Park Row & Brooklyn Bridge** — Cross Broadway into walkable bluestone-paved **City Hall Park** featuring the 1871 **Jacob Wrey Mould Fountain**, **New York City Hall** portico & clock cupola, **Nathan Hale** statue, and **Liberty Pole**, framed east by historic **Park Row** landmarks (`15 Park Row` twin copper cupolas, `25 Park Row`, `33 Park Row`, red-brick `38 Park Row` Potter Building, and Romanesque `41 Park Row`) with the distant gothic-arched towers and suspension cables of the **Brooklyn Bridge** rising beyond.
- **Church Street Western Bookend** — 90 Church Street, 100 Church Street, 7 WTC, and One World Trade Center across Church Street.

## Controls

| Action                                       | Keyboard / Mouse                              | Controller (Xbox / PlayStation)          |
| -------------------------------------------- | --------------------------------------------- | ---------------------------------------- |
| Move / Sprint                                | `WASD` / `Arrow Keys`, hold `Shift` to sprint | `Left Stick`, hold `RT` / `L3` to sprint |
| Jump                                         | `Space` (with coyote time & jump buffer)      | `A` / `Cross`                            |
| Look Around                                  | Click viewport to lock mouse or drag mouse    | `Right Stick`                            |
| Zoom                                         | Mouse Wheel                                   | `LB` / `RB` (`L1` / `R1`)                |
| Interact (Landmarks / 10 Barclay Lobby Door) | `E`                                           | `X` / `Square`                           |
| Pause / Start / Back                         | `Esc`                                         | `Start` (`Menu`/`Options`), `B`/`Circle` |
| Debug Inspector                              | `F3` or `` ` ``                               | `Back` / `View` / `Share`                |
| Physics Collider Wireframe                   | `P`                                           | —                                        |
| Toggle Controls Bar                          | `H`                                           | `Y` / `Triangle`                         |
| Menu Navigation                              | Tab / Click / Enter                           | `D-Pad` / `Left Stick`, `A` Confirm      |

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
│   ├── GameScene.ts # Scene lifecycle contract & context interface
│   └── WorldScene.ts# Data-driven LevelDefinition runner & interactable host
├── world/
│   ├── core/        # Blueprint schema, MaterialLibrary, BlueprintBuilder, PrefabRegistry, InteractableSystem
│   ├── textures/    # Procedural pixel-art textures (architectural, street, nature)
│   ├── prefabs/     # Reusable 3D object prefabs (trees, lamps, cars, bikes, benches, chandeliers, doors)
│   ├── buildings/   # Declarative Manhattan landmark & streetscape blueprints
│   └── levels/      # Level manifests (barclayExterior.level.ts)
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

# Production builds & headless smoke QA
npm run build
npm run build:pages
npm run preview:pages
npm run qa:smoke
```

## Architecture & Agent Guardrails

Repository conventions are enforced across three layers:

1. **Workspace Rules ([`AGENTS.md`](AGENTS.md))** — Documents the declarative `src/world/` Blueprint architecture, _Queen's Domain_ low-res pixel-art standards, Preact TSX UI conventions, Rapier physics/memory lifecycle, and tiered verification + GitHub Pages deploy workflow.
2. **Project Skills (`.agents/skills/`)** — Step-by-step runbooks for [`add-world-content`](.agents/skills/add-world-content/SKILL.md) and [`verify-and-deploy`](.agents/skills/verify-and-deploy/SKILL.md).
3. **Automated ESLint, Vitest & Headless Smoke Validation** — [`eslint.config.js`](eslint.config.js) bans `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`querySelector`/`querySelectorAll` in `src/` and blocks direct `three` / `rapier` imports inside `src/world/{prefabs,buildings,levels}/`; [`src/__tests__/WorldArchitecture.test.ts`](src/__tests__/WorldArchitecture.test.ts) validates every registered blueprint, `MaterialId`, tagged water mesh, and walkable Rapier entrance path; and [`scripts/qa-smoke.py`](scripts/qa-smoke.py) (`npm run qa:smoke`) runs fast headless WebGL/gameplay smoke checks and optional visual frame captures without spending LLM browser-subagent quota.
