import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '@/config/constants';
import type { EventBus } from '@/engine/EventBus';
import type { InputManager } from '@/input/InputManager';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { Entity } from './Entity';
import { createPlayerTextures } from './PlayerTextures';

function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function shortestAngleDiff(from: number, to: number): number {
  const twoPi = Math.PI * 2;
  let diff = (to - from) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  if (diff < -Math.PI) diff += twoPi;
  return diff;
}

export class PlayerController implements Entity {
  readonly id = 'player';
  readonly object3D: THREE.Group;
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;

  private readonly controller: RAPIER.KinematicCharacterController;
  private readonly eventBus: EventBus<GameEvents>;
  private readonly spawnPoint: THREE.Vector3;

  private readonly prevPosition = new THREE.Vector3();
  private readonly currPosition = new THREE.Vector3();
  private readonly velocity = new THREE.Vector3();

  private readonly visualRoot = new THREE.Group();
  private readonly torsoGroup = new THREE.Group();
  private readonly leftArmPivot = new THREE.Group();
  private readonly rightArmPivot = new THREE.Group();
  private readonly leftLegPivot = new THREE.Group();
  private readonly rightLegPivot = new THREE.Group();
  private readonly braidRootPivot = new THREE.Group();
  private readonly braidMidPivot = new THREE.Group();
  private readonly braidTipPivot = new THREE.Group();
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];

  private facingYaw: number;
  private readonly initialFacingYaw: number;
  private grounded = false;
  private sprinting = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private footstepTimer = 0;
  private walkPhase = 0;
  private idleTime = 0;
  private squashScaleY = 1;
  private peakFallSpeed = 0;

  constructor(
    physics: PhysicsWorld,
    eventBus: EventBus<GameEvents>,
    spawnPosition: Vector3Like = PLAYER_CONFIG.spawnPosition,
    initialFacingYaw = 0,
  ) {
    this.eventBus = eventBus;
    this.initialFacingYaw = initialFacingYaw;
    this.facingYaw = initialFacingYaw;
    this.spawnPoint = new THREE.Vector3(spawnPosition.x, spawnPosition.y, spawnPosition.z);

    const { body, collider } = physics.createKinematicCapsule(
      spawnPosition,
      PLAYER_CONFIG.capsuleHalfHeight,
      PLAYER_CONFIG.capsuleRadius,
    );
    this.body = body;
    this.collider = collider;

    this.controller = physics.createCharacterController(PLAYER_CONFIG.characterOffset);
    this.controller.enableAutostep(
      PLAYER_CONFIG.autostepMaxHeight,
      PLAYER_CONFIG.autostepMinWidth,
      true,
    );
    this.controller.enableSnapToGround(PLAYER_CONFIG.snapToGroundDistance);
    this.controller.setApplyImpulsesToDynamicBodies(true);
    this.controller.setCharacterMass(65);
    this.controller.setMaxSlopeClimbAngle(PLAYER_CONFIG.maxSlopeAngleRad);
    this.controller.setMinSlopeSlideAngle(PLAYER_CONFIG.minSlopeSlideAngleRad);

    this.object3D = new THREE.Group();
    this.object3D.name = 'Player';
    this.prevPosition.copy(this.spawnPoint);
    this.currPosition.copy(this.spawnPoint);
    this.object3D.position.copy(this.spawnPoint);

    this.buildCharacterMesh();
  }

  get position(): THREE.Vector3 {
    return this.currPosition;
  }

  get horizontalSpeed(): number {
    return Math.hypot(this.velocity.x, this.velocity.z);
  }

  get isGrounded(): boolean {
    return this.grounded;
  }

  get isSprinting(): boolean {
    return this.sprinting;
  }

  /**
   * Computes character movement before PhysicsWorld.step(dt).
   */
  stepMovement(dt: number, input: InputManager, cameraYaw: number, gravityY: number): void {
    this.prevPosition.copy(this.currPosition);

    const move = input.getMoveVector();
    const hasMoveInput = Math.hypot(move.x, move.y) > 0.05;
    this.sprinting = input.isPressed('sprint') && hasMoveInput;
    const maxSpeed = this.sprinting ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed;

    // Camera-relative planar basis derived from camera yaw.
    const forwardX = -Math.sin(cameraYaw);
    const forwardZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);

    const wishX = forwardX * move.y + rightX * move.x;
    const wishZ = forwardZ * move.y + rightZ * move.x;
    const wishLen = Math.hypot(wishX, wishZ);
    const dirX = wishLen > 1e-4 ? wishX / wishLen : 0;
    const dirZ = wishLen > 1e-4 ? wishZ / wishLen : 0;

    const targetVx = dirX * maxSpeed * Math.min(1, wishLen);
    const targetVz = dirZ * maxSpeed * Math.min(1, wishLen);

    const accel = this.grounded
      ? hasMoveInput
        ? PLAYER_CONFIG.groundAcceleration
        : PLAYER_CONFIG.groundDeceleration
      : hasMoveInput
        ? PLAYER_CONFIG.airAcceleration
        : PLAYER_CONFIG.airDeceleration;

    this.velocity.x = moveToward(this.velocity.x, targetVx, accel * dt);
    this.velocity.z = moveToward(this.velocity.z, targetVz, accel * dt);

    if (input.wasJustPressed('jump')) {
      this.jumpBufferTimer = PLAYER_CONFIG.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.grounded) {
      this.coyoteTimer = PLAYER_CONFIG.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.velocity.y = PLAYER_CONFIG.jumpSpeed;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashScaleY = 1.18;
      this.eventBus.emit('player:jumped', {
        position: { x: this.currPosition.x, y: this.currPosition.y, z: this.currPosition.z },
      });
    }

    if (this.grounded && this.velocity.y <= 0) {
      this.velocity.y = -2.0;
    } else {
      const gravMultiplier = this.velocity.y < 0 ? PLAYER_CONFIG.fallGravityMultiplier : 1.0;
      this.velocity.y += gravityY * gravMultiplier * dt;
      this.velocity.y = Math.max(this.velocity.y, -42);
    }

    if (!this.grounded && this.velocity.y < 0) {
      this.peakFallSpeed = Math.max(this.peakFallSpeed, -this.velocity.y);
    }

    const desiredDelta = {
      x: this.velocity.x * dt,
      y: this.velocity.y * dt,
      z: this.velocity.z * dt,
    };

    this.controller.computeColliderMovement(this.collider, desiredDelta);
    const resolved = this.controller.computedMovement();

    // Detect ceiling bump when ascending.
    if (this.velocity.y > 0 && desiredDelta.y > 0.001 && resolved.y < desiredDelta.y * 0.3) {
      this.velocity.y = 0;
    }

    const pos = this.body.translation();
    this.body.setNextKinematicTranslation({
      x: pos.x + resolved.x,
      y: pos.y + resolved.y,
      z: pos.z + resolved.z,
    });

    if (hasMoveInput) {
      const targetYaw = Math.atan2(dirX, dirZ);
      const diff = shortestAngleDiff(this.facingYaw, targetYaw);
      this.facingYaw += diff * Math.min(1, 14 * dt);
    }
  }

  /**
   * Synchronizes position & grounded state after PhysicsWorld.step(dt).
   */
  afterPhysicsStep(dt: number): void {
    const pos = this.body.translation();
    this.currPosition.set(pos.x, pos.y, pos.z);

    if (this.currPosition.y < PLAYER_CONFIG.respawnBelowY) {
      this.respawn();
      return;
    }

    const wasGrounded = this.grounded;
    this.grounded = this.controller.computedGrounded();

    if (!wasGrounded && this.grounded) {
      this.velocity.y = 0;
      this.squashScaleY = 0.82;
      this.eventBus.emit('player:landed', {
        position: { x: pos.x, y: pos.y, z: pos.z },
        impactSpeed: this.peakFallSpeed,
      });
      this.peakFallSpeed = 0;
    } else if (this.grounded) {
      this.peakFallSpeed = 0;
    }

    const speed = this.horizontalSpeed;
    if (this.grounded && speed > 1.2) {
      const interval = this.sprinting
        ? PLAYER_CONFIG.footstepIntervalSprint
        : PLAYER_CONFIG.footstepIntervalWalk;
      this.footstepTimer += dt;
      if (this.footstepTimer >= interval) {
        this.footstepTimer -= interval;
        this.eventBus.emit('player:step', {
          position: { x: pos.x, y: pos.y, z: pos.z },
          sprinting: this.sprinting,
        });
      }
    } else {
      this.footstepTimer = 0;
    }
  }

  applyVerticalImpulse(vy: number): void {
    this.velocity.y = Math.max(this.velocity.y, vy);
    this.grounded = false;
    this.coyoteTimer = 0;
    this.squashScaleY = 1.24;
  }

  respawn(target: Vector3Like = this.spawnPoint, silent = false): void {
    this.body.setTranslation({ x: target.x, y: target.y, z: target.z }, true);
    this.body.setNextKinematicTranslation({ x: target.x, y: target.y, z: target.z });
    this.prevPosition.set(target.x, target.y, target.z);
    this.currPosition.set(target.x, target.y, target.z);
    this.object3D.position.copy(this.currPosition);
    this.velocity.set(0, 0, 0);
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.peakFallSpeed = 0;
    this.facingYaw = this.initialFacingYaw;
    if (!silent) {
      this.eventBus.emit('player:respawned', {
        position: { x: target.x, y: target.y, z: target.z },
      });
    }
  }

  update(dt: number, alpha: number): void {
    this.object3D.position.lerpVectors(this.prevPosition, this.currPosition, alpha);
    this.visualRoot.rotation.y = this.facingYaw;
    this.idleTime += dt;

    // Procedural walk/run limb swing, squash-stretch recovery & 3-segment braid motion.
    const speed = this.horizontalSpeed;
    const speedRatio = Math.min(1, speed / PLAYER_CONFIG.sprintSpeed);
    const relax = Math.min(1, 12 * dt);
    const braidLerp = Math.min(1, 10 * dt);

    if (this.grounded && speed > 0.4) {
      this.walkPhase += dt * (4.5 + speedRatio * 9.0);
      const swing = Math.sin(this.walkPhase) * (0.28 + speedRatio * 0.48);
      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.leftArmPivot.rotation.x = -swing * 0.85;
      this.rightArmPivot.rotation.x = swing * 0.85;
      this.torsoGroup.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.04 * speedRatio;

      const strideLift = Math.abs(Math.sin(this.walkPhase)) * 0.14 * speedRatio;
      const rootPitch = 0.34 + speedRatio * 0.62 + strideLift;
      this.braidRootPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.x,
        rootPitch,
        braidLerp,
      );
      this.braidMidPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.x,
        0.12 * speedRatio + strideLift * 0.6,
        braidLerp,
      );
      this.braidTipPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.x,
        0.16 * speedRatio,
        braidLerp,
      );

      const whipBase = 0.1 + 0.18 * speedRatio;
      this.braidRootPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.z,
        Math.cos(this.walkPhase - 0.3) * whipBase * 0.65,
        braidLerp,
      );
      this.braidMidPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.z,
        Math.cos(this.walkPhase - 1.1) * whipBase,
        braidLerp,
      );
      this.braidTipPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.z,
        Math.cos(this.walkPhase - 1.9) * whipBase * 1.25,
        braidLerp,
      );
    } else if (!this.grounded) {
      this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(
        this.leftLegPivot.rotation.x,
        0.32,
        8 * dt,
      );
      this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(
        this.rightLegPivot.rotation.x,
        -0.25,
        8 * dt,
      );
      this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(
        this.leftArmPivot.rotation.x,
        -0.45,
        8 * dt,
      );
      this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(
        this.rightArmPivot.rotation.x,
        -0.45,
        8 * dt,
      );

      const airLift = THREE.MathUtils.clamp(0.42 - this.velocity.y * 0.06, 0.12, 1.25);
      this.braidRootPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.x,
        airLift,
        braidLerp,
      );
      this.braidMidPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.x,
        airLift * 0.25,
        braidLerp,
      );
      this.braidTipPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.x,
        airLift * 0.2,
        braidLerp,
      );
      this.braidRootPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.z,
        0,
        braidLerp,
      );
      this.braidMidPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.z,
        0,
        braidLerp,
      );
      this.braidTipPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.z,
        0,
        braidLerp,
      );
    } else {
      this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, 0, relax);
      this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, 0, relax);
      this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, 0, relax);
      this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, 0, relax);
      this.torsoGroup.position.y = THREE.MathUtils.lerp(this.torsoGroup.position.y, 0, relax);

      const breeze = Math.sin(this.idleTime * 1.6) * 0.03;
      this.braidRootPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.x,
        0.3,
        braidLerp,
      );
      this.braidMidPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.x,
        -0.14,
        braidLerp,
      );
      this.braidTipPivot.rotation.x = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.x,
        -0.08,
        braidLerp,
      );
      this.braidRootPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidRootPivot.rotation.z,
        breeze * 0.5,
        braidLerp,
      );
      this.braidMidPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidMidPivot.rotation.z,
        breeze,
        braidLerp,
      );
      this.braidTipPivot.rotation.z = THREE.MathUtils.lerp(
        this.braidTipPivot.rotation.z,
        breeze * 1.3,
        braidLerp,
      );
    }

    this.squashScaleY = THREE.MathUtils.lerp(this.squashScaleY, 1, relax);
    const invXZ = 1 / Math.sqrt(Math.max(0.5, this.squashScaleY));
    this.visualRoot.scale.set(invXZ, this.squashScaleY, invXZ);
  }

  dispose(): void {
    this.object3D.removeFromParent();
    for (const geo of this.ownedGeometries) {
      geo.dispose();
    }
    for (const mat of this.ownedMaterials) {
      mat.dispose();
    }
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.ownedGeometries.length = 0;
    this.ownedMaterials.length = 0;
    this.ownedTextures.length = 0;
  }

  private buildCharacterMesh(): void {
    // Capsule center sits at y=0, boots touch exact footLevelY = -(halfHeight + radius) = -0.93.
    const footLevelY = -(PLAYER_CONFIG.capsuleHalfHeight + PLAYER_CONFIG.capsuleRadius);
    this.visualRoot.name = 'HeroineVisualRoot';
    this.visualRoot.position.set(0, footLevelY, 0);
    this.object3D.add(this.visualRoot);

    const textures = createPlayerTextures();
    this.ownedTextures.push(...textures.all);

    const tankMat = new THREE.MeshStandardMaterial({
      map: textures.tankTop,
      roughness: 0.78,
      metalness: 0.04,
      flatShading: true,
    });
    const shortsMat = new THREE.MeshStandardMaterial({
      map: textures.shorts,
      roughness: 0.84,
      metalness: 0.03,
      flatShading: true,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      map: textures.skin,
      roughness: 0.74,
      metalness: 0.02,
      flatShading: true,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      map: textures.hair,
      roughness: 0.7,
      metalness: 0.04,
      flatShading: true,
    });
    const headMat = new THREE.MeshStandardMaterial({
      map: textures.head,
      roughness: 0.7,
      metalness: 0.02,
      flatShading: true,
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      map: textures.leather,
      roughness: 0.72,
      metalness: 0.1,
      flatShading: true,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      map: textures.boots,
      roughness: 0.78,
      metalness: 0.08,
      flatShading: true,
    });
    const sockMat = new THREE.MeshStandardMaterial({
      color: 0xe6e1d6,
      roughness: 0.88,
      metalness: 0.02,
      flatShading: true,
    });
    const gloveMat = new THREE.MeshStandardMaterial({
      color: 0x241c17,
      roughness: 0.8,
      metalness: 0.08,
      flatShading: true,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9aa4e,
      roughness: 0.36,
      metalness: 0.72,
      flatShading: true,
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      roughness: 0.42,
      metalness: 0.65,
      flatShading: true,
    });
    const hairTieMat = new THREE.MeshStandardMaterial({
      color: 0x9e2b2b,
      roughness: 0.76,
      metalness: 0.04,
      flatShading: true,
    });
    this.ownedMaterials.push(
      tankMat,
      shortsMat,
      skinMat,
      hairMat,
      headMat,
      leatherMat,
      bootMat,
      sockMat,
      gloveMat,
      brassMat,
      gunmetalMat,
      hairTieMat,
    );

    const shortsLegGeo = new THREE.CylinderGeometry(0.088, 0.078, 0.16, 7);
    const bareLegGeo = new THREE.CylinderGeometry(0.072, 0.052, 0.36, 7);
    const sockGeo = new THREE.CylinderGeometry(0.06, 0.058, 0.075, 7);
    const bootShaftGeo = new THREE.CylinderGeometry(0.059, 0.065, 0.18, 7);
    const bootFootGeo = new THREE.BoxGeometry(0.105, 0.08, 0.19);
    const thighStrapGeo = new THREE.CylinderGeometry(0.077, 0.075, 0.036, 7);
    const holsterGeo = new THREE.BoxGeometry(0.045, 0.13, 0.075);
    const pistolGripGeo = new THREE.BoxGeometry(0.032, 0.075, 0.045);

    const shortsHipGeo = new THREE.CylinderGeometry(0.135, 0.172, 0.17, 8);
    const beltGeo = new THREE.CylinderGeometry(0.146, 0.15, 0.065, 8);
    const buckleGeo = new THREE.BoxGeometry(0.068, 0.056, 0.028);
    const pouchGeo = new THREE.BoxGeometry(0.065, 0.07, 0.045);
    const tankWaistGeo = new THREE.CylinderGeometry(0.138, 0.122, 0.18, 8);
    const tankUpperGeo = new THREE.CylinderGeometry(0.168, 0.138, 0.24, 8);
    const chestBevelGeo = new THREE.CylinderGeometry(0.115, 0.125, 0.13, 6);
    const neckGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.1, 6);

    const packBodyGeo = new THREE.BoxGeometry(0.22, 0.26, 0.11);
    const packFlapGeo = new THREE.BoxGeometry(0.23, 0.075, 0.125);
    const packClaspGeo = new THREE.BoxGeometry(0.045, 0.045, 0.02);
    const strapGeo = new THREE.BoxGeometry(0.036, 0.26, 0.21);

    const shoulderGeo = new THREE.DodecahedronGeometry(0.062, 0);
    const upperArmGeo = new THREE.CylinderGeometry(0.054, 0.046, 0.22, 6);
    const forearmGeo = new THREE.CylinderGeometry(0.046, 0.038, 0.21, 6);
    const gloveGeo = new THREE.CylinderGeometry(0.043, 0.041, 0.09, 6);
    const fingertipsGeo = new THREE.CylinderGeometry(0.034, 0.028, 0.04, 6);

    const headGeo = new THREE.CylinderGeometry(0.135, 0.112, 0.25, 8);
    const hairCrownGeo = new THREE.DodecahedronGeometry(0.155, 0);
    const hairWispGeo = new THREE.BoxGeometry(0.038, 0.14, 0.055);
    const hairTieUpperGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.032, 6);
    const braidUpperGeo = new THREE.CylinderGeometry(0.046, 0.04, 0.19, 5);
    const braidMidGeo = new THREE.CylinderGeometry(0.04, 0.032, 0.19, 5);
    const braidLowerGeo = new THREE.CylinderGeometry(0.031, 0.02, 0.15, 5);
    const hairTieLowerGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.025, 6);
    const braidTasselGeo = new THREE.ConeGeometry(0.024, 0.075, 5);

    this.ownedGeometries.push(
      shortsLegGeo,
      bareLegGeo,
      sockGeo,
      bootShaftGeo,
      bootFootGeo,
      thighStrapGeo,
      holsterGeo,
      pistolGripGeo,
      shortsHipGeo,
      beltGeo,
      buckleGeo,
      pouchGeo,
      tankWaistGeo,
      tankUpperGeo,
      chestBevelGeo,
      neckGeo,
      packBodyGeo,
      packFlapGeo,
      packClaspGeo,
      strapGeo,
      shoulderGeo,
      upperArmGeo,
      forearmGeo,
      gloveGeo,
      fingertipsGeo,
      headGeo,
      hairCrownGeo,
      hairWispGeo,
      hairTieUpperGeo,
      braidUpperGeo,
      braidMidGeo,
      braidLowerGeo,
      hairTieLowerGeo,
      braidTasselGeo,
    );

    const createPart = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number],
      rot?: [number, number, number],
      scale?: [number, number, number],
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Articulated legs, dual thigh holsters, rolled socks & combat boots grounded cleanly at y=0
    this.leftLegPivot.position.set(-0.105, 0.74, 0);
    this.rightLegPivot.position.set(0.105, 0.74, 0);

    const populateLeg = (legPivot: THREE.Group, side: -1 | 1): void => {
      legPivot.add(
        createPart(shortsLegGeo, shortsMat, [0, -0.07, 0], [0, Math.PI, 0]),
        createPart(bareLegGeo, skinMat, [0, -0.31, 0]),
        createPart(sockGeo, sockMat, [0, -0.5, 0]),
        createPart(bootShaftGeo, bootMat, [0, -0.62, 0], [0, Math.PI, 0]),
        createPart(bootFootGeo, bootMat, [0, -0.7, 0.035]),
      );

      const holsterGroup = new THREE.Group();
      holsterGroup.name = side < 0 ? 'LeftHolster' : 'RightHolster';
      holsterGroup.add(
        createPart(thighStrapGeo, leatherMat, [0, -0.19, 0]),
        createPart(holsterGeo, leatherMat, [side * 0.082, -0.2, 0.005]),
        createPart(pistolGripGeo, gunmetalMat, [side * 0.084, -0.13, -0.025], [-0.35, 0, 0]),
      );
      legPivot.add(holsterGroup);
    };

    populateLeg(this.leftLegPivot, -1);
    populateLeg(this.rightLegPivot, 1);
    this.visualRoot.add(this.leftLegPivot, this.rightLegPivot);

    // Sculpted waist/torso, khaki pelvis, brass-buckled utility belt & leather field backpack
    this.torsoGroup.name = 'HeroineTorso';
    this.torsoGroup.position.set(0, 0, 0);
    this.visualRoot.add(this.torsoGroup);

    const backpackGroup = new THREE.Group();
    backpackGroup.name = 'HeroineBackpack';
    backpackGroup.add(
      createPart(packBodyGeo, leatherMat, [0, 1.09, -0.17]),
      createPart(packFlapGeo, leatherMat, [0, 1.21, -0.172]),
      createPart(packClaspGeo, brassMat, [0, 1.16, -0.235]),
      createPart(strapGeo, leatherMat, [-0.105, 1.16, -0.03]),
      createPart(strapGeo, leatherMat, [0.105, 1.16, -0.03]),
    );

    this.torsoGroup.add(
      createPart(shortsHipGeo, shortsMat, [0, 0.78, 0], [0, Math.PI, 0], [1.06, 1.0, 0.82]),
      createPart(beltGeo, leatherMat, [0, 0.855, 0], undefined, [1.07, 1.0, 0.86]),
      createPart(buckleGeo, brassMat, [0, 0.855, 0.132]),
      createPart(pouchGeo, leatherMat, [-0.125, 0.84, -0.09]),
      createPart(pouchGeo, leatherMat, [0.125, 0.84, -0.09]),
      createPart(tankWaistGeo, tankMat, [0, 0.96, 0], [0, Math.PI, 0], [1.02, 1.0, 0.78]),
      createPart(tankUpperGeo, tankMat, [0, 1.15, 0], [0, Math.PI, 0], [1.08, 1.0, 0.78]),
      createPart(chestBevelGeo, tankMat, [0, 1.12, 0.065], [0, Math.PI, 0], [1.12, 1.0, 0.65]),
      createPart(neckGeo, skinMat, [0, 1.3, 0]),
      backpackGroup,
    );

    // Sleeveless bare arms with dark fingerless tactical gloves
    this.leftArmPivot.position.set(-0.215, 1.22, 0);
    this.leftArmPivot.rotation.z = 0.07;
    this.rightArmPivot.position.set(0.215, 1.22, 0);
    this.rightArmPivot.rotation.z = -0.07;

    const populateArm = (armPivot: THREE.Group): void => {
      armPivot.add(
        createPart(shoulderGeo, skinMat, [0, -0.02, 0]),
        createPart(upperArmGeo, skinMat, [0, -0.13, 0]),
        createPart(forearmGeo, skinMat, [0, -0.33, 0]),
        createPart(gloveGeo, gloveMat, [0, -0.46, 0]),
        createPart(fingertipsGeo, skinMat, [0, -0.52, 0]),
      );
    };

    populateArm(this.leftArmPivot);
    populateArm(this.rightArmPivot);
    this.torsoGroup.add(this.leftArmPivot, this.rightArmPivot);

    // Face rotated PI so canvas center faces +Z, faceted crown, parted temple wisps & 3-segment braid
    this.torsoGroup.add(
      createPart(headGeo, headMat, [0, 1.46, 0], [0, Math.PI, 0]),
      createPart(hairCrownGeo, hairMat, [0, 1.56, -0.02], undefined, [1.02, 0.78, 1.08]),
      createPart(hairWispGeo, hairMat, [-0.118, 1.49, 0.075], [0, 0, -0.16]),
      createPart(hairWispGeo, hairMat, [0.118, 1.49, 0.075], [0, 0, 0.16]),
    );

    this.braidRootPivot.name = 'HeroineBraidRoot';
    this.braidRootPivot.position.set(0, 1.47, -0.155);
    this.braidRootPivot.rotation.x = 0.3;
    this.braidRootPivot.add(
      createPart(hairTieUpperGeo, hairTieMat, [0, 0, 0]),
      createPart(braidUpperGeo, hairMat, [0, -0.1, -0.02]),
    );

    this.braidMidPivot.name = 'HeroineBraidMid';
    this.braidMidPivot.position.set(0, -0.19, -0.03);
    this.braidMidPivot.add(createPart(braidMidGeo, hairMat, [0, -0.095, 0]));

    this.braidTipPivot.name = 'HeroineBraidTip';
    this.braidTipPivot.position.set(0, -0.19, 0);
    this.braidTipPivot.add(
      createPart(braidLowerGeo, hairMat, [0, -0.075, 0]),
      createPart(hairTieLowerGeo, hairTieMat, [0, -0.145, 0]),
      createPart(braidTasselGeo, hairMat, [0, -0.19, 0], [Math.PI, 0, 0]),
    );

    this.braidMidPivot.add(this.braidTipPivot);
    this.braidRootPivot.add(this.braidMidPivot);
    this.torsoGroup.add(this.braidRootPivot);
  }
}
