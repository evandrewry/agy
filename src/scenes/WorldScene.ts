import * as THREE from 'three';

import { CAMERA_CONFIG, PHYSICS_CONFIG } from '@/config/constants';
import { getShadowMapResolution } from '@/engine/Renderer';
import { BeaconPickup } from '@/entities/BeaconPickup';
import { PhysicsProp, type PhysicsPropKind } from '@/entities/PhysicsProp';
import { PlayerController } from '@/entities/PlayerController';
import { type MenuShowcaseRig, ThirdPersonCamera } from '@/entities/ThirdPersonCamera';
import { PhysicsDebugRenderer } from '@/physics/PhysicsDebugRenderer';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameScene, SceneContext } from '@/scenes/GameScene';
import type { SceneStats } from '@/types/game';
import { type Blueprint, child, PART_TAG } from '@/world/core/Blueprint';
import { BlueprintBuilder } from '@/world/core/BlueprintBuilder';
import { InteractableSystem } from '@/world/core/InteractableSystem';
import type { LevelDefinition } from '@/world/core/LevelDefinition';
import { MaterialLibrary } from '@/world/core/MaterialLibrary';
import { defaultPrefabRegistry, type PrefabRegistry } from '@/world/core/PrefabRegistry';
import { ResourceTracker } from '@/world/core/ResourceTracker';
import { createSkyDomeTexture } from '@/world/textures/natureTextures';

/**
 * Generic data-driven 3D GameScene runner that constructs any LevelDefinition
 * using BlueprintBuilder, MaterialLibrary, PrefabRegistry, and InteractableSystem.
 */
export class WorldScene implements GameScene {
  readonly name: string;
  readonly threeScene = new THREE.Scene();
  readonly activeCamera: THREE.Camera;

  private readonly context: SceneContext;
  private readonly level: LevelDefinition;
  private readonly registry: PrefabRegistry;
  private readonly cameraController: ThirdPersonCamera;
  private readonly tracker = new ResourceTracker();
  private readonly materials: MaterialLibrary;
  private readonly builder: BlueprintBuilder;
  private readonly interactables: InteractableSystem;
  private readonly menuShowcaseRig: MenuShowcaseRig;

  private physics!: PhysicsWorld;
  private debugRenderer!: PhysicsDebugRenderer;
  private player!: PlayerController;
  private sunLight!: THREE.DirectionalLight;

  private readonly beacons: BeaconPickup[] = [];
  private readonly props: PhysicsProp[] = [];
  private waterMeshes: THREE.Mesh[] = [];

  private propGeometry!: THREE.BufferGeometry;
  private sphereGeometry!: THREE.BufferGeometry;
  private crateMaterial!: THREE.MeshStandardMaterial;
  private sphereMaterial!: THREE.MeshStandardMaterial;

  private unsubscribeSettings: (() => void) | null = null;
  private unsubscribeState: (() => void) | null = null;
  private elapsedTime = 0;
  private collectedCount = 0;
  private propCounter = 0;

  constructor(
    context: SceneContext,
    level: LevelDefinition,
    registry: PrefabRegistry = defaultPrefabRegistry,
  ) {
    this.context = context;
    this.level = level;
    this.registry = registry;
    this.name = level.name;

    this.cameraController = new ThirdPersonCamera();
    this.activeCamera = this.cameraController.camera;

    this.materials = new MaterialLibrary(this.tracker);
    this.builder = new BlueprintBuilder(this.tracker, this.materials);
    this.interactables = new InteractableSystem(level.interactables, context.eventBus);

    this.menuShowcaseRig = {
      centerX: level.menuShowcaseRig.centerX,
      swayX: level.menuShowcaseRig.swayX,
      baseZ: level.menuShowcaseRig.baseZ,
      height: level.menuShowcaseRig.height,
      lookAt: new THREE.Vector3(
        level.menuShowcaseRig.lookAt[0],
        level.menuShowcaseRig.lookAt[1],
        level.menuShowcaseRig.lookAt[2],
      ),
    };

    this.threeScene.background = new THREE.Color(level.sky.backgroundColor);
    this.threeScene.fog = new THREE.FogExp2(level.sky.fogColor, level.sky.fogDensity);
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
    this.waterMeshes = built.taggedMeshes.get(PART_TAG.water) ?? [];
    this.builder.buildStaticColliders(this.level.boundaryColliders, this.physics);

    const [sx, sy, sz] = this.level.playerSpawn.position;
    this.player = new PlayerController(
      this.physics,
      this.context.eventBus,
      { x: sx, y: sy, z: sz },
      this.level.playerSpawn.yaw,
    );
    this.threeScene.add(this.player.object3D);
    this.cameraController.resetBehindTarget(this.player.position);

    this.buildLandmarks();
    this.buildInitialProps();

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
    for (const prop of this.props) {
      prop.fixedUpdate();
    }
    this.physics.syncMeshes();
    this.player.afterPhysicsStep(dt);

    const interactPressed = this.context.input.wasJustPressed('interact');
    this.checkLandmarks(interactPressed);
    this.interactables.update(dt, this.player.position, interactPressed);
  }

  update(dt: number, alpha: number): void {
    this.elapsedTime += dt;
    this.player.update(dt, alpha);

    for (const beacon of this.beacons) {
      beacon.update(dt);
    }

    const shimmer = 1 + Math.sin(this.elapsedTime * 2.6) * 0.015;
    for (const waterMesh of this.waterMeshes) {
      waterMesh.scale.set(shimmer, 1, shimmer);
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
      entityCount: 1 + this.beacons.length + this.props.length,
      physicsBodies: this.physics.bodyCount,
      playerPosition: { x: pos.x, y: pos.y, z: pos.z },
      playerSpeed: this.player.horizontalSpeed,
      playerGrounded: this.player.isGrounded,
      beaconsCollected: this.collectedCount,
      beaconsTotal: this.beacons.length,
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
    const dropPos = this.player.position.clone().add(new THREE.Vector3(0, 2.2, 0));
    const offsetAngle = (this.propCounter % 8) * (Math.PI * 0.25);
    dropPos.x += Math.cos(offsetAngle) * 1.4;
    dropPos.z += Math.sin(offsetAngle) * 1.4;

    this.propCounter += 1;
    const prop = new PhysicsProp(this.physics, {
      id: `spawned_${kind}_${this.propCounter}`,
      kind,
      position: { x: dropPos.x, y: dropPos.y, z: dropPos.z },
      geometry: kind === 'crate' ? this.propGeometry : this.sphereGeometry,
      material: kind === 'crate' ? this.crateMaterial : this.sphereMaterial,
      halfExtent: 0.45,
      radius: 0.45,
    });
    this.props.push(prop);
    this.threeScene.add(prop.object3D);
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
    this.collectedCount = 0;
    for (const beacon of this.beacons) {
      beacon.reset();
    }
    this.context.eventBus.emit('beacon:reset', { total: this.beacons.length });
  }

  dispose(): void {
    this.unsubscribeSettings?.();
    this.unsubscribeSettings = null;
    this.unsubscribeState?.();
    this.unsubscribeState = null;

    this.interactables.clearPrompt();

    for (const beacon of this.beacons) {
      beacon.dispose();
    }
    this.beacons.length = 0;

    for (const prop of this.props) {
      prop.dispose();
    }
    this.props.length = 0;
    this.waterMeshes = [];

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

  private buildLandmarks(): void {
    for (const def of this.level.landmarks) {
      const beacon = new BeaconPickup(
        def.id,
        def.label,
        { x: def.position[0], y: def.position[1], z: def.position[2] },
        def.phase,
      );
      this.beacons.push(beacon);
      this.threeScene.add(beacon.object3D);
    }
  }

  private buildInitialProps(): void {
    this.propGeometry = this.tracker.trackGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9));
    this.sphereGeometry = this.tracker.trackGeometry(new THREE.IcosahedronGeometry(0.45, 0));
    this.crateMaterial = this.materials.get('woodCrate') as THREE.MeshStandardMaterial;
    this.sphereMaterial = this.materials.get('dynamicSphere') as THREE.MeshStandardMaterial;

    for (const spec of this.level.initialProps) {
      this.propCounter += 1;
      const prop = new PhysicsProp(this.physics, {
        id: spec.id,
        kind: spec.kind,
        position: { x: spec.position[0], y: spec.position[1], z: spec.position[2] },
        geometry: spec.kind === 'crate' ? this.propGeometry : this.sphereGeometry,
        material: spec.kind === 'crate' ? this.crateMaterial : this.sphereMaterial,
        halfExtent: 0.45,
        radius: 0.45,
      });
      this.props.push(prop);
      this.threeScene.add(prop.object3D);
    }
  }

  private checkLandmarks(interactPressed: boolean): void {
    const playerPos = this.player.position;
    for (const beacon of this.beacons) {
      if (beacon.canCollect(playerPos, interactPressed)) {
        beacon.collect();
        this.collectedCount += 1;
        this.context.eventBus.emit('beacon:collected', {
          id: beacon.id,
          label: beacon.label,
          collected: this.collectedCount,
          total: this.beacons.length,
        });
      }
    }
  }
}
