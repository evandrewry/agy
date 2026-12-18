# Agy 3D Sandbox

A modular, scalable 3D browser game foundation built with **Three.js**, **Rapier3D** (WASM physics), **TypeScript**, and **Vite**.

## Quick Start

```bash
npm install
npm run dev
```

## Available Scripts

| Script                  | Description                                                          |
| ----------------------- | -------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite development server                                    |
| `npm run build`         | Type-check (`tsc --noEmit`) and compile the production bundle        |
| `npm run build:pages`   | Compile production bundle configured for GitHub Pages (`/agy/` base) |
| `npm run build:debug`   | Compile production bundle with sourcemaps enabled                    |
| `npm run preview`       | Preview the compiled production bundle locally                       |
| `npm run preview:pages` | Preview the `/agy/` subpath production build locally on port `4173`  |
| `npm run typecheck`     | Run TypeScript strict type-checking                                  |
| `npm run lint`          | Lint source files with ESLint                                        |
| `npm run format:check`  | Check formatting with Prettier                                       |
| `npm run test`          | Run unit tests in Vitest                                             |
| `npm run check`         | Run `typecheck`, `lint`, `test`, and `build` together                |

## Production Build & GitHub Pages Deployment

The project is pre-configured for zero-config static deployment to **GitHub Pages**:

1. **Automated Deployment (`.github/workflows/deploy.yml`)**:
   - Pushes to `main` automatically run formatting, typechecking, linting, unit tests, compile `dist/` with the exact Pages base path detected by `actions/configure-pages@v5`, and publish via `actions/deploy-pages@v4`.
   - One-time repository setup on GitHub: open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
   - Works seamlessly whether hosted at `https://<user>.github.io/agy/` or switched to a custom domain (`/`).
2. **Local Subpath Compilation & Preview Parity**:
   ```bash
   npm run build:pages
   npm run preview:pages
   ```
   - Sourcemaps are omitted from default production builds (`dist/`) to keep static deployment lean; use `npm run build:debug` if you need production sourcemaps.
   - `public/.nojekyll` prevents Jekyll from filtering `_`/asset directories, and `public/404.html` handles missing subpaths gracefully.
   - Heavy 3D scene & Rapier3D physics chunks are lazy-loaded after the instant `#boot-loader` screen paints.

## Controls

- **Move**: `W A S D` or Arrow keys (or Gamepad left stick)
- **Sprint**: `Shift`
- **Jump**: `Space` (includes coyote time & jump input buffering)
- **Look / Orbit**: Click viewport for pointer lock, or drag with mouse (or Gamepad right stick)
- **Zoom**: Mouse wheel
- **Interact**: `E` (beacons also auto-collect on contact)
- **Debug Inspector**: `F3` or `` ` ``
- **Physics Wireframe**: `P`
- **Toggle Controls Bar**: `H`
- **Pause / Settings**: `Esc`

## Project Architecture

```text
src/
├── config/
│   ├── assets.ts                # Subpath-safe resolveAssetUrl() helper (uses BASE_URL)
│   └── constants.ts             # Tunable player, camera, physics, and input binding constants
├── types/                       # Shared TypeScript interfaces & typed EventBus event map
├── engine/
│   ├── EventBus.ts              # Decoupled typed pub/sub event bus
│   ├── GameStateManager.ts      # State machine ('boot' | 'menu' | 'playing' | 'paused')
│   ├── SettingsStore.ts         # Persisted user preferences in localStorage
│   ├── GameLoop.ts              # Fixed-timestep (60 Hz) accumulator loop + render interpolation
│   ├── Renderer.ts              # WebGL2 renderer wrapper, context recovery, tone mapping, shadows
│   ├── AssetManager.ts          # Cached GLTF & texture loaders + procedural surface textures
│   ├── SceneManager.ts          # Active scene lifecycle & GPU/physics teardown
│   └── GameApp.ts               # Top-level bootstrap wiring all subsystems together
├── input/InputManager.ts        # Action-mapped keyboard, pointer lock, drag-orbit, wheel, gamepad
├── physics/
│   ├── PhysicsWorld.ts          # Rapier3D WASM world, rigid body helpers, raycasting, mesh sync
│   └── PhysicsDebugRenderer.ts  # Live Three.js wireframe overlay from Rapier debug buffers
├── audio/AudioManager.ts        # Web Audio API master/sfx/music buses + procedural synth SFX
├── entities/
│   ├── Entity.ts                # Common Entity lifecycle contract
│   ├── PlayerController.ts      # Kinematic character controller + articulated explorer mesh
│   ├── ThirdPersonCamera.ts     # Smooth follow/orbit camera with wall-collision raycasting
│   ├── PhysicsProp.ts           # Dynamic crates & spheres synced with Rapier rigid bodies
│   └── BeaconPickup.ts          # Floating collectible beacons
├── scenes/
│   ├── GameScene.ts             # Scene interface & shared context
│   └── SandboxScene.ts          # Sunlit test courtyard with stairs, ramps, jump pad, and props
├── ui/
│   ├── UIManager.ts             # Title overlay, HUD, Pause/Settings modal, toasts, error fallback
│   └── DebugOverlay.ts          # Collapsible live FPS, draw call, physics, & tuning inspector
└── main.ts                      # DOM bootstrap entry point & boot loader dismissal
```

## How to Extend

### 1. Add a New Level or Scene

1. Create a class implementing `GameScene` in `src/scenes/` (copy `SandboxScene.ts` as a starting template).
2. Implement `load()`, `fixedUpdate(dt)`, `update(dt, alpha)`, `onResize(w, h)`, `getStats()`, and `dispose()`.
3. Load it from `GameApp` using `await this.sceneManager.loadScene(new MyLevelScene(context))` — `SceneManager` automatically disposes the previous scene's Three.js resources and Rapier world before mounting the new one.

### 2. Load a `.glb` / `.gltf` 3D Model

Place models inside `public/models/` (for example `public/models/tree.glb`), then load and instantiate them via `AssetManager`. Both `AssetManager` and `AudioManager` automatically resolve relative paths against `import.meta.env.BASE_URL` so subpath deployments on GitHub Pages work automatically:

```ts
const treeMesh = await this.context.assets.loadGLTF('models/tree.glb');
treeMesh.position.set(4, 0, -6);
treeMesh.traverse((child) => {
  if (child instanceof THREE.Mesh) {
    child.castShadow = true;
    child.receiveShadow = true;
  }
});
this.threeScene.add(treeMesh);
```

### 3. Add a New Entity or Physics Prop

1. Implement `Entity` in `src/entities/`.
2. Create its Rapier body/collider via `PhysicsWorld` (`createDynamicBox`, `createDynamicSphere`, or `createStaticBox`) and register it with `physics.registerBodyMeshSync(body, mesh)`.
3. Add it to the scene's `entities` list and remove/dispose its body, geometry, and material inside `dispose()`.

### 4. Add a New Input Action & Sound Effect

1. Add the action name to `InputAction` and `DEFAULT_BINDINGS` in `src/config/constants.ts`.
2. Read `input.isPressed('myAction')` or `input.wasJustPressed('myAction')` inside `fixedUpdate(dt)`.
3. Add a new event to `GameEvents` (`src/types/events.ts`), emit it from your entity/scene, and trigger a buffer or synth sound on `AudioManager` inside `GameApp`.
