import * as THREE from 'three';

import { CAMERA_CONFIG, PHYSICS_CONFIG } from '@/config/constants';
import { getShadowMapResolution } from '@/engine/Renderer';
import { type PhysicsPropKind } from '@/entities/PhysicsProp';
import { PlayerController } from '@/entities/PlayerController';
import { type MenuShowcaseRig, ThirdPersonCamera } from '@/entities/ThirdPersonCamera';
import { PhysicsDebugRenderer } from '@/physics/PhysicsDebugRenderer';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameScene, SceneContext } from '@/scenes/GameScene';
import { InteriorStreamingSystem } from '@/systems/InteriorStreamingSystem';
import { LandmarkSystem } from '@/systems/LandmarkSystem';
import { MusicZoneSystem } from '@/systems/MusicZoneSystem';
import { PhysicsPropSystem, type PropSnapshot } from '@/systems/PhysicsPropSystem';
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

const INTERIOR_FOG_MAX_DENSITY = 0.0028;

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
  private readonly interiorStreaming: InteriorStreamingSystem;
  private readonly propSystem: PhysicsPropSystem;
  private readonly systems: readonly WorldSystem[];

  private physics!: PhysicsWorld;
  private debugRenderer!: PhysicsDebugRenderer;
  private player!: PlayerController;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private skyFillLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;
  private systemContext!: WorldSystemContext;
  private lastEmittedPrompt: string | null = null;

  private readonly targetColorA = new THREE.Color();
  private readonly targetColorB = new THREE.Color();
  private readonly targetColorC = new THREE.Color();
  private readonly targetFogColor = new THREE.Color();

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
    this.interactables = new InteractableSystem(this.level.interactables, context.eventBus, false);
    this.interiorStreaming = new InteriorStreamingSystem({
      emitPrompts: false,
      getExteriorBeaconStats: () => ({
        collected: this.landmarkSystem.collectedCount,
        total: this.landmarkSystem.totalCount,
      }),
    });
    this.propSystem = new PhysicsPropSystem({
      emitPrompts: false,
      host: {
        getPosition: () => this.player.position,
        getRenderPosition: () => this.player.renderPosition,
        getVelocity: () => this.player.linearVelocity,
        getFacingYaw: () => this.player.yaw,
        getCarryBounceY: () => this.player.carryBounceY,
        getCollider: () => this.player?.collider,
        setCarrying: (carrying) => this.player?.setCarrying(carrying),
        onThrow: () => this.player?.onThrow(),
      },
    });

    this.systems = [
      new WaterShimmerSystem(),
      this.interiorStreaming,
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
    this.fog = new THREE.FogExp2(this.level.sky.fogColor, this.level.sky.fogDensity);
    this.threeScene.fog = this.fog;
  }

  get levelId(): LevelId {
    return this.interiorStreaming.activeLevelId ?? this.level.id;
  }

  get activeLevelName(): string {
    return this.interiorStreaming.activeLevelName ?? this.name;
  }

  get loadedInteriors(): readonly LevelId[] {
    return this.interiorStreaming.loadedInteriorIds;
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
      taggedGroups: built.taggedGroups,
      eventBus: this.context.eventBus,
      worldState: this.context.worldState,
      getPlayerPosition: () => this.player.position,
      getMusicCueOverride: () => this.interiorStreaming.getActiveMusicOverride(),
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
        this.interiorStreaming.clearPrompt();
        this.propSystem.clearPrompt();
        this.setInteractPrompt(null);
      }
    });
  }

  fixedUpdate(dt: number): void {
    const playing = this.context.stateManager.isPlaying;
    if (!playing) {
      this.interactables.clearPrompt();
      this.interiorStreaming.clearPrompt();
      this.propSystem.clearPrompt();
      this.setInteractPrompt(null);
      return;
    }

    const gravityY = PHYSICS_CONFIG.gravityY * this.physics.gravityScale;
    this.player.stepMovement(dt, this.context.input, this.cameraController.yaw, gravityY);

    this.physics.step(dt);
    this.physics.syncMeshes();
    this.player.afterPhysicsStep(dt);

    const interactPressed = this.context.input.wasJustPressed('interact');
    const dropPressed = this.context.input.wasJustPressed('drop');
    const playerPos = this.player.position;

    // Arbitrate a single interaction owner so door & crate prompts never fight each other.
    let winner: 'prop' | 'door' | 'interactable' | null = null;
    if (this.propSystem.isHolding) {
      winner = 'prop';
    } else {
      const propCand = this.propSystem.getInteractCandidate(playerPos, this.player.yaw);
      const doorCand = this.interiorStreaming.getDoorPromptCandidate(playerPos);
      const intCand = this.interactables.findClosest(playerPos);
      let bestDist = Infinity;

      if (doorCand && doorCand.distance < bestDist) {
        bestDist = doorCand.distance;
        winner = 'door';
      }
      if (intCand && intCand.distance < bestDist) {
        bestDist = intCand.distance;
        winner = 'interactable';
      }
      if (propCand && propCand.distance < bestDist) {
        winner = 'prop';
      }
    }

    const propInteract = winner === 'prop' && interactPressed;
    const doorInteract = winner === 'door' && interactPressed;
    const interactableInteract = winner === 'interactable' && interactPressed;

    for (const system of this.systems) {
      if (system === this.propSystem) {
        this.propSystem.fixedUpdate(dt, this.systemContext, propInteract, dropPressed);
      } else if (system === this.interiorStreaming) {
        this.interiorStreaming.fixedUpdate(dt, this.systemContext, doorInteract);
      } else {
        system.fixedUpdate?.(dt, this.systemContext, interactPressed);
      }
    }
    this.interactables.update(dt, playerPos, interactableInteract);

    let nextPrompt: string | null = null;
    if (this.propSystem.isHolding) {
      nextPrompt = this.propSystem.activePrompt;
    } else {
      const propCandPost = this.propSystem.getInteractCandidate(playerPos, this.player.yaw);
      const doorCandPost = this.interiorStreaming.getDoorPromptCandidate(playerPos);
      const intCandPost = this.interactables.findClosest(playerPos);
      let bestDist = Infinity;

      if (doorCandPost && doorCandPost.distance < bestDist) {
        bestDist = doorCandPost.distance;
        nextPrompt = doorCandPost.prompt;
      }
      if (intCandPost && intCandPost.distance < bestDist) {
        bestDist = intCandPost.distance;
        nextPrompt = intCandPost.item.prompt;
      }
      if (propCandPost && propCandPost.distance < bestDist) {
        nextPrompt = propCandPost.prompt;
      }
    }
    this.setInteractPrompt(nextPrompt);
  }

  update(dt: number, alpha: number): void {
    this.player.update(dt, alpha);

    for (const system of this.systems) {
      system.update?.(dt, alpha, this.systemContext);
    }

    this.updateLightingAndFogBlend(dt);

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
    const interiorStats = this.interiorStreaming.activeBeaconStats;
    return {
      entityCount:
        1 +
        this.landmarkSystem.totalCount +
        this.interiorStreaming.mountedBeaconCount +
        this.propSystem.count,
      physicsBodies: this.physics.bodyCount,
      playerPosition: { x: pos.x, y: pos.y, z: pos.z },
      playerSpeed: this.player.horizontalSpeed,
      playerGrounded: this.player.isGrounded,
      beaconsCollected: interiorStats
        ? interiorStats.collected
        : this.landmarkSystem.collectedCount,
      beaconsTotal: interiorStats ? interiorStats.total : this.landmarkSystem.totalCount,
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

  getPropState(): { heldPropId: string | null; props: PropSnapshot[] } {
    return {
      heldPropId: this.propSystem.heldPropId,
      props: this.propSystem.getPropSnapshots(),
    };
  }

  resetPlayer(): void {
    this.propSystem.releaseHeldInPlace();
    this.player.respawn();
    this.interiorStreaming.syncForPosition(this.player.position);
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
    this.propSystem.releaseHeldInPlace();
    this.player.respawn({ x, y, z }, true);
    this.interiorStreaming.syncForPosition(this.player.position);
    this.cameraController.resetBehindTarget(this.player.position, yaw, pitch, distance);
  }

  resetBeacons(): void {
    this.interiorStreaming.resetAllLandmarks();
    this.landmarkSystem.reset();
  }

  dispose(): void {
    this.unsubscribeSettings?.();
    this.unsubscribeSettings = null;
    this.unsubscribeState?.();
    this.unsubscribeState = null;

    this.interactables.clearPrompt();
    this.interiorStreaming.clearPrompt();
    this.propSystem.clearPrompt();
    this.setInteractPrompt(null);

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

  private setInteractPrompt(text: string | null): void {
    if (this.lastEmittedPrompt === text) return;
    this.lastEmittedPrompt = text;
    this.context.eventBus.emit('interact:prompt', { text });
  }

  private updateLightingAndFogBlend(dt: number): void {
    if (!this.hemiLight || !this.sunLight || !this.skyFillLight || !this.fog) return;
    const activeInterior = this.interiorStreaming.activeLevelDefinition;
    const targetLighting = activeInterior ? activeInterior.lighting : this.level.lighting;
    const targetFogColorHex = activeInterior
      ? activeInterior.sky.fogColor
      : this.level.sky.fogColor;
    const targetFogDensity = activeInterior
      ? Math.min(INTERIOR_FOG_MAX_DENSITY, activeInterior.sky.fogDensity)
      : this.level.sky.fogDensity;

    const blend = 1 - Math.exp(-3.5 * Math.max(0, dt));

    this.targetColorA.setHex(targetLighting.hemiSky);
    this.hemiLight.color.lerp(this.targetColorA, blend);
    this.targetColorB.setHex(targetLighting.hemiGround);
    this.hemiLight.groundColor.lerp(this.targetColorB, blend);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      this.hemiLight.intensity,
      targetLighting.hemiIntensity,
      blend,
    );

    this.targetColorC.setHex(targetLighting.sunColor);
    this.sunLight.color.lerp(this.targetColorC, blend);
    this.sunLight.intensity = THREE.MathUtils.lerp(
      this.sunLight.intensity,
      targetLighting.sunIntensity,
      blend,
    );

    this.targetColorA.setHex(targetLighting.fillColor);
    this.skyFillLight.color.lerp(this.targetColorA, blend);
    this.skyFillLight.intensity = THREE.MathUtils.lerp(
      this.skyFillLight.intensity,
      targetLighting.fillIntensity,
      blend,
    );

    this.targetFogColor.setHex(targetFogColorHex);
    this.fog.color.lerp(this.targetFogColor, blend);
    this.fog.density = THREE.MathUtils.lerp(this.fog.density, targetFogDensity, blend);
  }

  private setupLighting(): void {
    const l = this.level.lighting;
    this.hemiLight = new THREE.HemisphereLight(l.hemiSky, l.hemiGround, l.hemiIntensity);
    this.threeScene.add(this.hemiLight);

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

    this.skyFillLight = new THREE.DirectionalLight(l.fillColor, l.fillIntensity);
    this.skyFillLight.position.set(l.fillPos[0], l.fillPos[1], l.fillPos[2]);
    this.threeScene.add(this.skyFillLight);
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
