import * as THREE from 'three';

import { CAMERA_CONFIG, PHYSICS_CONFIG, PLAYER_CONFIG } from '@/config/constants';
import { getShadowMapResolution } from '@/engine/Renderer';
import { BeaconPickup } from '@/entities/BeaconPickup';
import { PhysicsProp, type PhysicsPropKind } from '@/entities/PhysicsProp';
import { PlayerController } from '@/entities/PlayerController';
import { type MenuShowcaseRig, ThirdPersonCamera } from '@/entities/ThirdPersonCamera';
import { PhysicsDebugRenderer } from '@/physics/PhysicsDebugRenderer';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameScene, SceneContext } from '@/scenes/GameScene';
import { createSkyDomeTexture, createWoodSlatTexture } from '@/scenes/barclay/BarclayTextures';
import { buildBarclayTower } from '@/scenes/barclay/buildBarclayTower';
import { buildNorthSide } from '@/scenes/barclay/buildNorthSide';
import { buildSouthAndBackdrop } from '@/scenes/barclay/buildSouthAndBackdrop';
import { buildStreetscape } from '@/scenes/barclay/buildStreetscape';
import { ResourceTracker } from '@/scenes/barclay/ResourceTracker';
import type { SceneStats } from '@/types/game';

const LANDMARK_DOOR_PROMPT = 'Press E · Enter 10 Barclay Lobby (Interior Coming Soon)';

export class BarclayExteriorScene implements GameScene {
  readonly name = '10 Barclay Street — Exterior';
  readonly threeScene = new THREE.Scene();
  readonly activeCamera: THREE.Camera;

  private readonly context: SceneContext;
  private readonly cameraController: ThirdPersonCamera;
  private readonly tracker = new ResourceTracker();

  private physics!: PhysicsWorld;
  private debugRenderer!: PhysicsDebugRenderer;
  private player!: PlayerController;
  private sunLight!: THREE.DirectionalLight;

  private readonly beacons: BeaconPickup[] = [];
  private readonly props: PhysicsProp[] = [];

  private lobbyDoorCenter = new THREE.Vector3(0, 0.16, 12.45);
  private barclayFountainWater: THREE.Mesh | null = null;
  private plazaFountainWater: THREE.Mesh | null = null;

  private readonly menuShowcaseRig: MenuShowcaseRig = {
    centerX: 0,
    swayX: 11.0,
    baseZ: -6.2,
    height: 6.2,
    lookAt: new THREE.Vector3(0, 11.5, 12.5),
  };

  private propGeometry!: THREE.BufferGeometry;
  private sphereGeometry!: THREE.BufferGeometry;
  private crateMaterial!: THREE.MeshStandardMaterial;
  private sphereMaterial!: THREE.MeshStandardMaterial;

  private unsubscribeSettings: (() => void) | null = null;
  private unsubscribeState: (() => void) | null = null;
  private elapsedTime = 0;
  private activeDoorPrompt = false;
  private doorInteractCooldown = 0;
  private collectedCount = 0;
  private propCounter = 0;

  constructor(context: SceneContext) {
    this.context = context;
    this.cameraController = new ThirdPersonCamera();
    this.activeCamera = this.cameraController.camera;

    this.threeScene.background = new THREE.Color(0x524b59);
    this.threeScene.fog = new THREE.FogExp2(0x6d616b, 0.0044);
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
      this.tracker.trackGeometry(new THREE.SphereGeometry(460, 20, 12)),
      skyMat,
    );
    skyDome.renderOrder = -1;
    this.threeScene.add(skyDome);

    const worldGroup = new THREE.Group();
    worldGroup.name = 'Barclay_Street_District';
    this.threeScene.add(worldGroup);

    const barclayResult = buildBarclayTower(worldGroup, this.physics, this.tracker);
    this.lobbyDoorCenter.copy(barclayResult.lobbyDoorCenter);
    this.barclayFountainWater = barclayResult.waterMesh;

    const northResult = buildNorthSide(worldGroup, this.physics, this.tracker);
    this.plazaFountainWater = northResult.plazaWaterMesh;

    buildSouthAndBackdrop(worldGroup, this.physics, this.tracker);
    buildStreetscape(worldGroup, this.physics, this.tracker);

    this.player = new PlayerController(
      this.physics,
      this.context.eventBus,
      PLAYER_CONFIG.spawnPosition,
      0,
    );
    this.threeScene.add(this.player.object3D);
    this.cameraController.resetBehindTarget(this.player.position);

    this.buildLandmarks();
    this.buildInitialSidewalkProps();

    // Sync Rapier broadphase BVH before initial frame camera raycasts
    this.physics.step(0);

    this.unsubscribeSettings = this.context.settingsStore.subscribe((settings) => {
      this.applyShadowResolution(settings.shadowQuality);
    });
    this.unsubscribeState = this.context.eventBus.on('game:stateChanged', ({ current }) => {
      if (current !== 'playing') {
        this.activeDoorPrompt = false;
      }
    });
  }

  fixedUpdate(dt: number): void {
    const playing = this.context.stateManager.isPlaying;
    if (!playing) {
      if (this.activeDoorPrompt) {
        this.activeDoorPrompt = false;
        this.context.eventBus.emit('interact:prompt', { text: null });
      }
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

    if (this.doorInteractCooldown > 0) {
      this.doorInteractCooldown = Math.max(0, this.doorInteractCooldown - dt);
    }

    this.checkLandmarks();
    this.checkLobbyDoor();
  }

  update(dt: number, alpha: number): void {
    this.elapsedTime += dt;
    this.player.update(dt, alpha);

    for (const beacon of this.beacons) {
      beacon.update(dt);
    }

    const shimmer = 1 + Math.sin(this.elapsedTime * 2.6) * 0.015;
    if (this.barclayFountainWater) {
      this.barclayFountainWater.scale.set(shimmer, 1, shimmer);
    }
    if (this.plazaFountainWater) {
      this.plazaFountainWater.scale.set(shimmer, 1, shimmer);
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

    for (const beacon of this.beacons) {
      beacon.dispose();
    }
    this.beacons.length = 0;

    for (const prop of this.props) {
      prop.dispose();
    }
    this.props.length = 0;

    this.player?.dispose();
    this.debugRenderer?.dispose();
    this.tracker.disposeAll();
    this.physics?.dispose();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0x8fa4cc, 0x3b2f2e, 0.9);
    this.threeScene.add(hemi);

    // Warm low-angle dusk sun casting dramatic canyons & illuminating 10 Barclay colonnade
    this.sunLight = new THREE.DirectionalLight(0xffbe7b, 2.35);
    this.sunLight.position.set(56, 46, -42);
    this.sunLight.target.position.set(0, 0, 4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.left = -58;
    this.sunLight.shadow.camera.right = 58;
    this.sunLight.shadow.camera.top = 58;
    this.sunLight.shadow.camera.bottom = -58;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 190;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.03;

    this.applyShadowResolution(this.context.settingsStore.get().shadowQuality);
    this.threeScene.add(this.sunLight);
    this.threeScene.add(this.sunLight.target);

    const skyFill = new THREE.DirectionalLight(0x6882ad, 0.65);
    skyFill.position.set(-48, 30, 44);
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
    const landmarkDefs = [
      {
        id: '10-barclay-colonnade',
        label: '10 Barclay Colonnade',
        x: 0,
        y: 0.2,
        z: 11.4,
        phase: 0.0,
      },
      {
        id: 'four-seasons-plaza',
        label: 'Four Seasons Plaza Park',
        x: -1.5,
        y: 0.2,
        z: -15.2,
        phase: 1.2,
      },
      {
        id: 'four-seasons-portico',
        label: 'Four Seasons Hotel Portico',
        x: -26.0,
        y: 0.18,
        z: -8.2,
        phase: 2.4,
      },
      {
        id: 'woolworth-arcade',
        label: 'Woolworth Gothic Arcade',
        x: 31.0,
        y: 0.18,
        z: -8.4,
        phase: 3.6,
      },
      {
        id: 'st-peters-portico',
        label: "St. Peter's Church Portico",
        x: -32.5,
        y: 1.08,
        z: 13.8,
        phase: 4.8,
      },
    ];

    for (const def of landmarkDefs) {
      const beacon = new BeaconPickup(
        def.id,
        def.label,
        { x: def.x, y: def.y, z: def.z },
        def.phase,
      );
      this.beacons.push(beacon);
      this.threeScene.add(beacon.object3D);
    }
  }

  private buildInitialSidewalkProps(): void {
    const crateTex = createWoodSlatTexture(this.tracker, 1, 1);
    this.propGeometry = this.tracker.trackGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9));
    this.sphereGeometry = this.tracker.trackGeometry(new THREE.IcosahedronGeometry(0.45, 0));
    this.crateMaterial = this.tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: crateTex,
        roughness: 0.84,
        metalness: 0.04,
        flatShading: true,
      }),
    );
    this.sphereMaterial = this.tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xc26527,
        roughness: 0.65,
        metalness: 0.16,
        flatShading: true,
      }),
    );

    const crateSpots = [
      { x: 18.2, y: 0.65, z: 6.8 },
      { x: 19.3, y: 0.65, z: 6.9 },
      { x: 18.7, y: 1.55, z: 6.85 },
      { x: -19.5, y: 0.65, z: 7.2 },
    ];
    for (const spot of crateSpots) {
      this.propCounter += 1;
      const crate = new PhysicsProp(this.physics, {
        id: `delivery_crate_${this.propCounter}`,
        kind: 'crate',
        position: spot,
        geometry: this.propGeometry,
        material: this.crateMaterial,
        halfExtent: 0.45,
      });
      this.props.push(crate);
      this.threeScene.add(crate.object3D);
    }
  }

  private checkLandmarks(): void {
    const playerPos = this.player.position;
    const interactPressed = this.context.input.wasJustPressed('interact');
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

  private checkLobbyDoor(): void {
    const playerPos = this.player.position;
    const dx = playerPos.x - this.lobbyDoorCenter.x;
    const dz = playerPos.z - this.lobbyDoorCenter.z;
    const nearDoor = dx * dx + dz * dz <= 3.1 * 3.1;

    if (nearDoor !== this.activeDoorPrompt) {
      this.activeDoorPrompt = nearDoor;
      this.context.eventBus.emit('interact:prompt', {
        text: nearDoor ? LANDMARK_DOOR_PROMPT : null,
      });
    }

    if (
      nearDoor &&
      this.doorInteractCooldown <= 0 &&
      this.context.input.wasJustPressed('interact')
    ) {
      this.doorInteractCooldown = 0.6;
      this.context.eventBus.emit('door:interacted', {
        buildingId: '10-barclay',
        label: '10 Barclay Street Lobby',
      });
    }
  }
}
