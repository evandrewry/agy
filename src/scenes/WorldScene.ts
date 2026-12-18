import * as THREE from 'three';

import { CAMERA_CONFIG, PHYSICS_CONFIG } from '@/config/constants';
import { getShadowMapResolution } from '@/engine/Renderer';
import { type PhysicsPropKind } from '@/entities/PhysicsProp';
import { PlayerController } from '@/entities/PlayerController';
import { type MenuShowcaseRig, ThirdPersonCamera } from '@/entities/ThirdPersonCamera';
import { PhysicsDebugRenderer } from '@/physics/PhysicsDebugRenderer';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameScene, SceneContext } from '@/scenes/GameScene';
import { LandmarkSystem } from '@/systems/LandmarkSystem';
import { MusicZoneSystem } from '@/systems/MusicZoneSystem';
import { PhysicsPropSystem } from '@/systems/PhysicsPropSystem';
import { WaterShimmerSystem } from '@/systems/WaterShimmerSystem';
import type { SceneStats } from '@/types/game';
import { type Blueprint, child } from '@/world/core/Blueprint';
import { BlueprintBuilder } from '@/world/core/BlueprintBuilder';
import { InteractableSystem } from '@/world/core/InteractableSystem';
import type {
  LevelDefinition,
  LevelId,
  LevelModule,
  LevelMusicConfig,
} from '@/world/core/LevelDefinition';
import { MaterialLibrary } from '@/world/core/MaterialLibrary';
import { PrefabRegistry } from '@/world/core/PrefabRegistry';
import { ResourceTracker } from '@/world/core/ResourceTracker';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';
import { createSkyDomeTexture } from '@/world/textures/natureTextures';

export interface WorldSceneOptions {
  spawnId?: string;
  systems?: readonly WorldSystem[];
}

/**
 * Generic data-driven 3D GameScene runner that constructs any lazy-loaded LevelModule
 * using BlueprintBuilder (with static InstancedMesh batching), MaterialLibrary,
 * PrefabRegistry, InteractableSystem, and pluggable WorldSystem modules.
 */
export class WorldScene implements GameScene {
  readonly name: string;
  readonly threeScene = new THREE.Scene();
  readonly activeCamera: THREE.Camera;

  private readonly context: SceneContext;
  private readonly level: LevelDefinition;
  private readonly spawnId?: string;
  private readonly registry: PrefabRegistry;
  private readonly cameraController: ThirdPersonCamera;
  private readonly tracker = new ResourceTracker();
  private readonly materials: MaterialLibrary;
  private readonly builder: BlueprintBuilder;
  private readonly interactables: InteractableSystem;
  private readonly menuShowcaseRig: MenuShowcaseRig;

  private readonly landmarkSystem = new LandmarkSystem();
  private readonly propSystem = new PhysicsPropSystem();
  private readonly systems: readonly WorldSystem[];

  private physics!: PhysicsWorld;
  private debugRenderer!: PhysicsDebugRenderer;
  private player!: PlayerController;
  private sunLight!: THREE.DirectionalLight;
  private systemContext!: WorldSystemContext;

  private unsubscribeSettings: (() => void) | null = null;
  private unsubscribeState: (() => void) | null = null;

  constructor(context: SceneContext, levelModule: LevelModule, options: WorldSceneOptions = {}) {
    this.context = context;
    this.level = levelModule.level;
    this.spawnId = options.spawnId;
    this.name = this.level.name;

    this.cameraController = new ThirdPersonCamera();
    this.activeCamera = this.cameraController.camera;

    this.materials = new MaterialLibrary(this.tracker, levelModule.materialPacks);
    this.registry = new PrefabRegistry(levelModule.blueprintFactories);
    this.builder = new BlueprintBuilder(this.tracker, this.materials);
    this.interactables = new InteractableSystem(this.level.interactables, context.eventBus);

    this.systems = [
      new WaterShimmerSystem(),
      new MusicZoneSystem(),
      this.landmarkSystem,
      this.propSystem,
      ...(options.systems ?? []),
    ];

    this.menuShowcaseRig = {
      centerX: this.level.menuShowcaseRig.centerX,
      swayX: this.level.menuShowcaseRig.swayX,
      baseZ: this.level.menuShowcaseRig.baseZ,
      height: this.level.menuShowcaseRig.height,
      lookAt: new THREE.Vector3(
        this.level.menuShowcaseRig.lookAt[0],
        this.level.menuShowcaseRig.lookAt[1],
        this.level.menuShowcaseRig.lookAt[2],
      ),
    };

    this.threeScene.background = new THREE.Color(this.level.sky.backgroundColor);
    this.threeScene.fog = new THREE.FogExp2(this.level.sky.fogColor, this.level.sky.fogDensity);
  }

  get levelId(): LevelId {
    return this.level.id;
  }

  get musicConfig(): LevelMusicConfig | undefined {
    return this.level.music;
  }

  get wireframeVisible(): boolean {
    return this.debugRenderer ? this.debugRenderer.visible : false;
  }

  get gravityScale(): number {
    return this.physics ? this.physics.gravityScale : 1;
  }

  get cameraDistance(): number {
    return this.cameraController.distance;
  }

  async load(): Promise<void> {
    const rapier = await initRapier();
    this.physics = new PhysicsWorld(rapier);
    this.debugRenderer = new PhysicsDebugRenderer(this.threeScene, false);

    this.setupLighting();

    if (this.level.sky.usePixelSkyDome) {
      const skyTex = createSkyDomeTexture(this.tracker);
      const skyMat = this.tracker.trackMaterial(
        new THREE.MeshBasicMaterial({
          map: skyTex,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false,
        }),
      );
      const skyDome = new THREE.Mesh(
        this.tracker.trackGeometry(new THREE.SphereGeometry(this.level.sky.domeRadius, 20, 12)),
        skyMat,
      );
      skyDome.renderOrder = -1;
      this.threeScene.add(skyDome);
    }

    const levelBlueprint: Blueprint = {
      name: `${this.level.id}_Root`,
      children: this.level.placements.map((placement) =>
        child(
          this.registry.get(placement.blueprintId),
          placement.pos,
          placement.rot,
          placement.scale,
        ),
      ),
    };

    const built = this.builder.build(levelBlueprint, this.physics);
    this.threeScene.add(built.root);
    this.builder.buildStaticColliders(this.level.boundaryColliders, this.physics);

    const spawn =
      (this.spawnId ? this.level.spawnPoints?.[this.spawnId] : undefined) ?? this.level.playerSpawn;
    const [sx, sy, sz] = spawn.position;
    this.player = new PlayerController(
      this.physics,
      this.context.eventBus,
      { x: sx, y: sy, z: sz },
      spawn.yaw,
    );
    this.threeScene.add(this.player.object3D);
    this.cameraController.resetBehindTarget(
      this.player.position,
      spawn.cameraYaw,
      undefined,
      spawn.cameraDistance,
    );

    this.systemContext = {
      scene: this.threeScene,
      physics: this.physics,
      level: this.level,
      tracker: this.tracker,
      materials: this.materials,
      taggedMeshes: built.taggedMeshes,
      eventBus: this.context.eventBus,
      worldState: this.context.worldState,
      getPlayerPosition: () => this.player.position,
    };

    for (const system of this.systems) {
      system.init?.(this.systemContext);
    }

    // Sync Rapier broadphase BVH before initial frame camera raycasts
    this.physics.step(0);

    this.unsubscribeSettings = this.context.settingsStore.subscribe((settings) => {
      this.applyShadowResolution(settings.shadowQuality);
    });
    this.unsubscribeState = this.context.eventBus.on('game:stateChanged', ({ current }) => {
      if (current !== 'playing') {
        this.interactables.clearPrompt();
      }
    });
  }

  fixedUpdate(dt: number): void {
    const playing = this.context.stateManager.isPlaying;
    if (!playing) {
      this.interactables.clearPrompt();
      return;
    }

    const gravityY = PHYSICS_CONFIG.gravityY * this.physics.gravityScale;
    this.player.stepMovement(dt, this.context.input, this.cameraController.yaw, gravityY);

    this.physics.step(dt);
    this.physics.syncMeshes();
    this.player.afterPhysicsStep(dt);

    const interactPressed = this.context.input.wasJustPressed('interact');
    for (const system of this.systems) {
      system.fixedUpdate?.(dt, this.systemContext, interactPressed);
    }
    this.interactables.update(dt, this.player.position, interactPressed);
  }

  update(dt: number, alpha: number): void {
    this.player.update(dt, alpha);

    for (const system of this.systems) {
      system.update?.(dt, alpha, this.systemContext);
    }

    if (this.debugRenderer.visible) {
      this.debugRenderer.update(this.physics);
    }

    this.cameraController.update({
      dt,
      targetPosition: this.player.position,
      sprinting: this.player.isSprinting,
      menuShowcase: this.context.stateManager.state === 'menu',
      menuShowcaseRig: this.menuShowcaseRig,
      input: this.context.input,
      settings: this.context.settingsStore.get(),
      physics: this.physics,
      playerCollider: this.player.collider,
    });
  }

  onResize(width: number, height: number): void {
    this.cameraController.setAspect(width, height);
  }

  getStats(): SceneStats {
    const pos = this.player.position;
    return {
      entityCount: 1 + this.landmarkSystem.totalCount + this.propSystem.count,
      physicsBodies: this.physics.bodyCount,
      playerPosition: { x: pos.x, y: pos.y, z: pos.z },
      playerSpeed: this.player.horizontalSpeed,
      playerGrounded: this.player.isGrounded,
      beaconsCollected: this.landmarkSystem.collectedCount,
      beaconsTotal: this.landmarkSystem.totalCount,
    };
  }

  setWireframeVisible(visible: boolean): void {
    this.debugRenderer.setVisible(visible);
    if (visible) {
      this.debugRenderer.update(this.physics);
    }
  }

  setGravityScale(scale: number): void {
    this.physics.setGravityScale(scale);
  }

  setCameraDistance(distance: number): void {
    this.cameraController.setDistance(
      THREE.MathUtils.clamp(distance, CAMERA_CONFIG.minDistance, CAMERA_CONFIG.maxDistance),
    );
  }

  spawnCrate(): void {
    this.spawnProp('crate');
  }

  spawnSphere(): void {
    this.spawnProp('sphere');
  }

  private spawnProp(kind: PhysicsPropKind): void {
    this.propSystem.spawnNearPlayer(kind, this.player.position);
  }

  resetPlayer(): void {
    this.player.respawn();
    this.cameraController.resetBehindTarget(this.player.position);
  }

  teleportPlayer(
    x: number,
    y: number,
    z: number,
    yaw?: number,
    pitch?: number,
    distance?: number,
  ): void {
    this.player.respawn({ x, y, z }, true);
    this.cameraController.resetBehindTarget(this.player.position, yaw, pitch, distance);
  }

  resetBeacons(): void {
    this.landmarkSystem.reset();
  }

  dispose(): void {
    this.unsubscribeSettings?.();
    this.unsubscribeSettings = null;
    this.unsubscribeState?.();
    this.unsubscribeState = null;

    this.interactables.clearPrompt();

    for (const system of this.systems) {
      system.dispose?.();
    }

    this.sunLight?.shadow.map?.dispose();
    if (this.sunLight?.shadow) {
      this.sunLight.shadow.map = null;
    }

    this.player?.dispose();
    this.debugRenderer?.dispose();
    this.tracker.disposeAll();
    this.physics?.dispose();
  }

  private setupLighting(): void {
    const l = this.level.lighting;
    const hemi = new THREE.HemisphereLight(l.hemiSky, l.hemiGround, l.hemiIntensity);
    this.threeScene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(l.sunColor, l.sunIntensity);
    this.sunLight.position.set(l.sunPos[0], l.sunPos[1], l.sunPos[2]);
    this.sunLight.target.position.set(l.sunTarget[0], l.sunTarget[1], l.sunTarget[2]);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.left = -l.shadowBounds;
    this.sunLight.shadow.camera.right = l.shadowBounds;
    this.sunLight.shadow.camera.top = l.shadowBounds;
    this.sunLight.shadow.camera.bottom = -l.shadowBounds;
    this.sunLight.shadow.camera.near = l.shadowNear;
    this.sunLight.shadow.camera.far = l.shadowFar;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.03;

    this.applyShadowResolution(this.context.settingsStore.get().shadowQuality);
    this.threeScene.add(this.sunLight);
    this.threeScene.add(this.sunLight.target);

    const skyFill = new THREE.DirectionalLight(l.fillColor, l.fillIntensity);
    skyFill.position.set(l.fillPos[0], l.fillPos[1], l.fillPos[2]);
    this.threeScene.add(skyFill);
  }

  private applyShadowResolution(quality: 'low' | 'medium' | 'high' | 'off'): void {
    if (!this.sunLight) return;
    const size = getShadowMapResolution(quality);
    if (size > 0 && (this.sunLight.shadow.mapSize.width !== size || !this.sunLight.shadow.map)) {
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
      this.sunLight.shadow.mapSize.set(size, size);
      this.sunLight.shadow.needsUpdate = true;
    }
  }
}
