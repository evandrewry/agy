import * as THREE from 'three';
import { getShadowMapResolution } from '@/engine/Renderer';
import { BeaconPickup } from '@/entities/BeaconPickup';
import type { Entity } from '@/entities/Entity';
import { PhysicsProp } from '@/entities/PhysicsProp';
import { PlayerController } from '@/entities/PlayerController';
import { ThirdPersonCamera } from '@/entities/ThirdPersonCamera';
import { PhysicsDebugRenderer } from '@/physics/PhysicsDebugRenderer';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { SceneContext, GameScene } from '@/scenes/GameScene';
import type { SceneStats, ShadowQuality, Vector3Like } from '@/types/game';

export class SandboxScene implements GameScene {
  readonly name = 'Daylight Courtyard Sandbox';
  readonly threeScene = new THREE.Scene();

  private readonly context: SceneContext;
  private readonly thirdPersonCamera = new ThirdPersonCamera();
  private readonly entities: Entity[] = [];
  private readonly props: PhysicsProp[] = [];
  private readonly beacons: BeaconPickup[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];

  private physics!: PhysicsWorld;
  private debugRenderer!: PhysicsDebugRenderer;
  private player!: PlayerController;
  private sunLight!: THREE.DirectionalLight;

  private jumpPadCenter = new THREE.Vector3(8, 0.08, 6);
  private jumpPadCooldown = 0;
  private jumpPadGlowMesh!: THREE.Mesh;
  private jumpPadGlowMaterial!: THREE.MeshStandardMaterial;

  private crateGeometry!: THREE.BoxGeometry;
  private crateMaterial!: THREE.MeshStandardMaterial;
  private sphereGeometry!: THREE.SphereGeometry;
  private sphereMaterial!: THREE.MeshStandardMaterial;

  private propCounter = 0;
  private beaconsCollected = 0;
  private unsubscribeSettings: (() => void) | null = null;
  private elapsedTime = 0;
  private disposed = false;

  constructor(context: SceneContext) {
    this.context = context;
  }

  get activeCamera(): THREE.Camera {
    return this.thirdPersonCamera.camera;
  }

  get wireframeVisible(): boolean {
    return this.debugRenderer?.visible ?? false;
  }

  get gravityScale(): number {
    return this.physics?.gravityScale ?? 1;
  }

  get cameraDistance(): number {
    return this.thirdPersonCamera.distance;
  }

  async load(): Promise<void> {
    const rapier = await initRapier();
    this.physics = new PhysicsWorld(rapier);

    this.setupAtmosphereAndLighting();
    this.buildSharedPropAssets();
    this.buildCourtyardEnvironment();
    this.buildCourseObstacles();
    this.buildPhysicsPlayground();
    this.buildBeacons();

    this.player = new PlayerController(this.physics, this.context.eventBus);
    this.threeScene.add(this.player.object3D);
    this.entities.push(this.player);

    // Populate Rapier's broadphase BVH so frame-0 camera raycasts see all colliders.
    this.physics.step(0);

    this.thirdPersonCamera.resetBehindTarget(this.player.position);
    this.debugRenderer = new PhysicsDebugRenderer(this.threeScene, false);

    this.applyShadowQuality(this.context.settingsStore.get().shadowQuality);
    this.unsubscribeSettings = this.context.settingsStore.subscribe((settings) => {
      this.applyShadowQuality(settings.shadowQuality);
    });
  }

  fixedUpdate(dt: number): void {
    const gravityY = this.physics.world.gravity.y;
    this.player.stepMovement(dt, this.context.input, this.thirdPersonCamera.yaw, gravityY);

    this.physics.step(dt);
    this.physics.syncMeshes();

    this.player.afterPhysicsStep(dt);

    for (const prop of this.props) {
      prop.fixedUpdate();
    }

    this.checkJumpPad(dt);
    this.checkBeacons();

    this.context.input.endFixedStep();
  }

  update(dt: number, alpha: number): void {
    this.elapsedTime += dt;

    for (const entity of this.entities) {
      entity.update?.(dt, alpha);
    }

    // Pulse jump pad surface gently.
    if (this.jumpPadGlowMaterial) {
      this.jumpPadGlowMaterial.emissiveIntensity = 0.55 + Math.sin(this.elapsedTime * 3.4) * 0.2;
    }

    this.thirdPersonCamera.update({
      dt,
      targetPosition: this.player.object3D.position,
      sprinting: this.player.isSprinting && this.context.stateManager.isPlaying,
      menuShowcase: this.context.stateManager.isMenu,
      input: this.context.input,
      settings: this.context.settingsStore.get(),
      physics: this.physics,
      playerCollider: this.player.collider,
    });

    this.debugRenderer.update(this.physics);
  }

  onResize(width: number, height: number): void {
    this.thirdPersonCamera.setAspect(width, height);
  }

  setWireframeVisible(visible: boolean): void {
    this.debugRenderer.setVisible(visible);
  }

  setGravityScale(scale: number): void {
    this.physics.setGravityScale(scale);
  }

  setCameraDistance(distance: number): void {
    this.thirdPersonCamera.setDistance(distance);
  }

  applyShadowQuality(quality: ShadowQuality): void {
    if (!this.sunLight) return;
    const resolution = getShadowMapResolution(quality);
    if (resolution <= 0) {
      this.sunLight.castShadow = false;
      return;
    }

    this.sunLight.castShadow = true;
    if (
      this.sunLight.shadow.mapSize.width !== resolution ||
      this.sunLight.shadow.mapSize.height !== resolution
    ) {
      this.sunLight.shadow.mapSize.set(resolution, resolution);
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }
  }

  spawnCrate(): void {
    const pos = this.computeSpawnAheadOfPlayer(2.6);
    this.addDynamicProp('crate', pos);
  }

  spawnSphere(): void {
    const pos = this.computeSpawnAheadOfPlayer(2.8);
    this.addDynamicProp('sphere', pos);
  }

  resetPlayer(): void {
    this.player.respawn();
    this.thirdPersonCamera.resetBehindTarget(this.player.position);
  }

  resetBeacons(): void {
    this.beaconsCollected = 0;
    for (const beacon of this.beacons) {
      beacon.reset();
    }
    this.context.eventBus.emit('beacon:reset', { total: this.beacons.length });
  }

  getStats(): SceneStats {
    const p = this.player.position;
    return {
      entityCount: this.entities.length,
      beaconsCollected: this.beaconsCollected,
      beaconsTotal: this.beacons.length,
      playerPosition: {
        x: Number(p.x.toFixed(2)),
        y: Number(p.y.toFixed(2)),
        z: Number(p.z.toFixed(2)),
      },
      playerSpeed: Number(this.player.horizontalSpeed.toFixed(2)),
      playerGrounded: this.player.isGrounded,
      physicsBodies: this.physics.bodyCount,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.unsubscribeSettings?.();
    this.unsubscribeSettings = null;

    this.debugRenderer?.dispose();

    for (const entity of this.entities) {
      entity.dispose();
    }
    this.entities.length = 0;
    this.props.length = 0;
    this.beacons.length = 0;

    for (const geo of this.ownedGeometries) {
      geo.dispose();
    }
    for (const mat of this.ownedMaterials) {
      mat.dispose();
    }
    this.ownedGeometries.length = 0;
    this.ownedMaterials.length = 0;

    this.physics?.dispose();
  }

  private setupAtmosphereAndLighting(): void {
    const skyHex = 0xcfe0ea;
    this.threeScene.background = new THREE.Color(skyHex);
    this.threeScene.fog = new THREE.FogExp2(skyHex, 0.0085);

    const hemi = new THREE.HemisphereLight(0xf3f8ff, 0x8f8371, 0.95);
    this.threeScene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    this.sunLight.position.set(22, 34, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.left = -32;
    this.sunLight.shadow.camera.right = 32;
    this.sunLight.shadow.camera.top = 32;
    this.sunLight.shadow.camera.bottom = -32;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 100;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    this.threeScene.add(this.sunLight);
  }

  private buildSharedPropAssets(): void {
    const crateTex = this.context.assets.createCrateTexture();
    this.crateGeometry = new THREE.BoxGeometry(1, 1, 1);
    this.crateMaterial = new THREE.MeshStandardMaterial({
      map: crateTex,
      roughness: 0.72,
      metalness: 0.05,
    });

    this.sphereGeometry = new THREE.SphereGeometry(0.55, 24, 18);
    this.sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0x3b6e78,
      roughness: 0.3,
      metalness: 0.35,
    });

    this.ownedGeometries.push(this.crateGeometry, this.sphereGeometry);
    this.ownedMaterials.push(this.crateMaterial, this.sphereMaterial);
  }

  private buildCourtyardEnvironment(): void {
    const floorTex = this.context.assets.createLimestoneTileTexture(14, 14);
    const stoneTex = this.context.assets.createArchitecturalStoneTexture(3, 1);

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0xd8d1c5,
      roughness: 0.8,
      metalness: 0.04,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x4b535e,
      roughness: 0.65,
      metalness: 0.15,
    });
    this.ownedMaterials.push(floorMat, wallMat, trimMat);

    // Main 56x56m courtyard floor (top sits at y = 0).
    this.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 28, y: 0.5, z: 28 }, floorMat);

    // Perimeter low walls (leave South-East overlook open for respawn testing).
    this.addStaticBox({ x: 0, y: 0.75, z: -27.5 }, { x: 28, y: 0.75, z: 0.5 }, wallMat);
    this.addStaticBox({ x: -27.5, y: 0.75, z: 0 }, { x: 0.5, y: 0.75, z: 27 }, wallMat);
    this.addStaticBox({ x: 27.5, y: 0.75, z: -4 }, { x: 0.5, y: 0.75, z: 23 }, wallMat);
    this.addStaticBox({ x: -11, y: 0.75, z: 27.5 }, { x: 17, y: 0.75, z: 0.5 }, wallMat);

    // Overlook warning curb along the open South-East edge.
    this.addStaticBox({ x: 16.5, y: 0.1, z: 27.4 }, { x: 11, y: 0.1, z: 0.45 }, trimMat);

    // West architectural colonnade (camera collision & landmark).
    for (let z = -12; z <= 12; z += 6) {
      this.addStaticBox({ x: -18, y: 2.3, z }, { x: 0.55, y: 2.3, z: 0.55 }, wallMat);
    }
    this.addStaticBox({ x: -18, y: 4.85, z: 0 }, { x: 0.85, y: 0.35, z: 13.5 }, trimMat);

    // Central courtyard plinth landmark.
    this.addStaticBox({ x: 0, y: 0.12, z: -4 }, { x: 2.6, y: 0.12, z: 2.6 }, trimMat);
  }

  private buildCourseObstacles(): void {
    const stepMat = new THREE.MeshStandardMaterial({
      color: 0xc8bfb0,
      roughness: 0.76,
      metalness: 0.04,
    });
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xb7ab97,
      roughness: 0.74,
      metalness: 0.06,
    });
    const steepMat = new THREE.MeshStandardMaterial({
      color: 0x4b535e,
      roughness: 0.55,
      metalness: 0.18,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xb85f3b,
      roughness: 0.6,
      metalness: 0.08,
    });
    this.ownedMaterials.push(stepMat, rampMat, steepMat, accentMat);

    // 1. 8-Step Staircase leading to West Terrace (autostep test).
    const stepCount = 8;
    const stepHeight = 0.22;
    const stepDepth = 0.7;
    for (let i = 0; i < stepCount; i++) {
      const h = (i + 1) * stepHeight;
      this.addStaticBox(
        { x: -10, y: h / 2, z: -4 - i * stepDepth },
        { x: 1.8, y: h / 2, z: stepDepth / 2 },
        stepMat,
      );
    }
    const terraceTopY = stepCount * stepHeight;
    this.addStaticBox(
      { x: -10, y: terraceTopY / 2, z: -12.5 },
      { x: 3.4, y: terraceTopY / 2, z: 3.4 },
      stepMat,
    );

    // 2. Walkable ~18 deg Ramp leading up to Mezzanine Deck (y = 3.2m).
    const rampRun = 10;
    const rampRise = 3.2;
    const rampAngle = Math.atan2(rampRise, rampRun);
    const rampLength = Math.hypot(rampRun, rampRise);
    const rampHalfThick = 0.15;
    this.addStaticBox(
      {
        x: 8,
        y: rampRise / 2 - rampHalfThick * Math.cos(rampAngle),
        z: -4 - rampHalfThick * Math.sin(rampAngle),
      },
      { x: 1.8, y: rampHalfThick, z: rampLength / 2 },
      rampMat,
      { x: rampAngle, y: 0, z: 0 },
    );

    // Mezzanine Deck at y = 3.2m.
    this.addStaticBox({ x: 10, y: 2.95, z: -13 }, { x: 5.2, y: 0.25, z: 4 }, stepMat);
    // Mezzanine architectural frame arch.
    this.addStaticBox({ x: 6.2, y: 4.9, z: -16.2 }, { x: 0.35, y: 1.7, z: 0.35 }, accentMat);
    this.addStaticBox({ x: 13.8, y: 4.9, z: -16.2 }, { x: 0.35, y: 1.7, z: 0.35 }, accentMat);
    this.addStaticBox({ x: 10, y: 6.75, z: -16.2 }, { x: 4.2, y: 0.3, z: 0.45 }, accentMat);

    // 3. Steep 48 deg slope (tests maxSlopeClimbAngle).
    const steepAngle = (48 * Math.PI) / 180;
    const steepLen = 5.2;
    const steepHalfThick = 0.15;
    const steepMidY = (steepLen / 2) * Math.sin(steepAngle);
    const steepMidZ = 1.5 - (steepLen / 2) * Math.cos(steepAngle);
    this.addStaticBox(
      {
        x: 13.5,
        y: steepMidY - steepHalfThick * Math.cos(steepAngle),
        z: steepMidZ - steepHalfThick * Math.sin(steepAngle),
      },
      { x: 1.5, y: steepHalfThick, z: steepLen / 2 },
      steepMat,
      { x: steepAngle, y: 0, z: 0 },
    );

    // 4. Stepping-Stone Platforms leading from Mezzanine to Apex Spire.
    this.addStaticBox({ x: 17.2, y: 3.05, z: -10.2 }, { x: 1.4, y: 0.22, z: 1.4 }, accentMat);
    this.addStaticBox({ x: 18.8, y: 3.9, z: -6.8 }, { x: 1.4, y: 0.22, z: 1.4 }, stepMat);
    this.addStaticBox({ x: 19, y: 4.78, z: -3 }, { x: 2.1, y: 0.22, z: 2.1 }, accentMat);

    // 5. Amber Jump Pad near South-East ramp entrance.
    const padBaseMat = new THREE.MeshStandardMaterial({
      color: 0x2c323b,
      roughness: 0.5,
      metalness: 0.4,
    });
    this.jumpPadGlowMaterial = new THREE.MeshStandardMaterial({
      color: 0xf4a236,
      emissive: 0xd97316,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.2,
    });
    this.ownedMaterials.push(padBaseMat, this.jumpPadGlowMaterial);

    this.addStaticBox(
      { x: this.jumpPadCenter.x, y: 0.08, z: this.jumpPadCenter.z },
      { x: 1.25, y: 0.08, z: 1.25 },
      padBaseMat,
    );

    const padSurfaceGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.08, 24);
    this.ownedGeometries.push(padSurfaceGeo);
    this.jumpPadGlowMesh = new THREE.Mesh(padSurfaceGeo, this.jumpPadGlowMaterial);
    this.jumpPadGlowMesh.position.set(this.jumpPadCenter.x, 0.19, this.jumpPadCenter.z);
    this.threeScene.add(this.jumpPadGlowMesh);
  }

  private buildPhysicsPlayground(): void {
    // 2x3 stacked pyramid of crates
    const cratePositions: Vector3Like[] = [
      { x: 4.5, y: 0.55, z: 13 },
      { x: 5.65, y: 0.55, z: 13 },
      { x: 6.8, y: 0.55, z: 13 },
      { x: 5.05, y: 1.6, z: 13 },
      { x: 6.2, y: 1.6, z: 13 },
      { x: 5.62, y: 2.65, z: 13 },
    ];
    for (const pos of cratePositions) {
      this.addDynamicProp('crate', pos);
    }

    // Pushable rolling spheres
    const spherePositions: Vector3Like[] = [
      { x: -4.2, y: 0.65, z: 12 },
      { x: -2.4, y: 0.65, z: 13.4 },
      { x: 1.6, y: 0.65, z: 14.5 },
    ];
    for (const pos of spherePositions) {
      this.addDynamicProp('sphere', pos);
    }
  }

  private buildBeacons(): void {
    const specs: Array<{ id: string; label: string; pos: Vector3Like }> = [
      { id: 'plaza', label: 'Plaza Core', pos: { x: 0, y: 0.24, z: -4 } },
      { id: 'stairs', label: 'Stairway Crest', pos: { x: -10, y: 1.76, z: -12.5 } },
      { id: 'mezzanine', label: 'Mezzanine Overlook', pos: { x: 10, y: 3.2, z: -13 } },
      { id: 'colonnade', label: 'West Colonnade', pos: { x: -18, y: 0, z: 4 } },
      { id: 'apex', label: 'Apex Spire', pos: { x: 19, y: 5.0, z: -3 } },
    ];

    specs.forEach((spec, idx) => {
      const beacon = new BeaconPickup(spec.id, spec.label, spec.pos, idx * 0.9);
      this.beacons.push(beacon);
      this.entities.push(beacon);
      this.threeScene.add(beacon.object3D);
    });
  }

  private addStaticBox(
    position: Vector3Like,
    halfExtents: Vector3Like,
    material: THREE.Material,
    rotationEuler?: Vector3Like,
  ): void {
    this.physics.createStaticBox(position, halfExtents, rotationEuler);
    const geo = new THREE.BoxGeometry(halfExtents.x * 2, halfExtents.y * 2, halfExtents.z * 2);
    this.ownedGeometries.push(geo);

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(position.x, position.y, position.z);
    if (rotationEuler) {
      mesh.rotation.set(rotationEuler.x, rotationEuler.y, rotationEuler.z);
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.threeScene.add(mesh);
  }

  private addDynamicProp(kind: 'crate' | 'sphere', position: Vector3Like): void {
    this.propCounter += 1;
    const prop = new PhysicsProp(this.physics, {
      id: `prop_${kind}_${this.propCounter}`,
      kind,
      position,
      geometry: kind === 'crate' ? this.crateGeometry : this.sphereGeometry,
      material: kind === 'crate' ? this.crateMaterial : this.sphereMaterial,
      halfExtent: 0.5,
      radius: 0.55,
    });
    this.props.push(prop);
    this.entities.push(prop);
    this.threeScene.add(prop.object3D);
  }

  private computeSpawnAheadOfPlayer(distance: number): Vector3Like {
    const yaw = this.thirdPersonCamera.yaw;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const p = this.player.position;
    return {
      x: p.x + forwardX * distance,
      y: p.y + 1.5,
      z: p.z + forwardZ * distance,
    };
  }

  private checkJumpPad(dt: number): void {
    if (this.jumpPadCooldown > 0) {
      this.jumpPadCooldown = Math.max(0, this.jumpPadCooldown - dt);
      return;
    }

    const p = this.player.position;
    const dx = p.x - this.jumpPadCenter.x;
    const dz = p.z - this.jumpPadCenter.z;
    const dy = p.y - 1.1;

    if (dx * dx + dz * dz <= 1.15 * 1.15 && Math.abs(dy) <= 0.65) {
      const bounceImpulse = 16.5;
      this.jumpPadCooldown = 0.35;
      this.player.applyVerticalImpulse(bounceImpulse);
      this.context.eventBus.emit('player:bounced', {
        position: { x: p.x, y: p.y, z: p.z },
        impulse: bounceImpulse,
      });
    }
  }

  private checkBeacons(): void {
    const interact = this.context.input.wasJustPressed('interact');
    const p = this.player.position;

    for (const beacon of this.beacons) {
      if (beacon.canCollect(p, interact)) {
        beacon.collect();
        this.beaconsCollected += 1;
        this.context.eventBus.emit('beacon:collected', {
          id: beacon.id,
          label: beacon.label,
          collected: this.beaconsCollected,
          total: this.beacons.length,
        });
      }
    }
  }
}
