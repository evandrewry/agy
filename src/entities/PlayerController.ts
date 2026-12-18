import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '@/config/constants';
import type { EventBus } from '@/engine/EventBus';
import type { InputManager } from '@/input/InputManager';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { Entity } from './Entity';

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
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];

  private facingYaw: number;
  private readonly initialFacingYaw: number;
  private grounded = false;
  private sprinting = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private footstepTimer = 0;
  private walkPhase = 0;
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

  respawn(target: Vector3Like = this.spawnPoint): void {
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
    this.eventBus.emit('player:respawned', {
      position: { x: target.x, y: target.y, z: target.z },
    });
  }

  update(dt: number, alpha: number): void {
    this.object3D.position.lerpVectors(this.prevPosition, this.currPosition, alpha);
    this.visualRoot.rotation.y = this.facingYaw;

    // Procedural walk/run limb swing & squash-stretch recovery.
    const speed = this.horizontalSpeed;
    const speedRatio = Math.min(1, speed / PLAYER_CONFIG.sprintSpeed);

    if (this.grounded && speed > 0.4) {
      this.walkPhase += dt * (4.5 + speedRatio * 9.0);
      const swing = Math.sin(this.walkPhase) * (0.28 + speedRatio * 0.48);
      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.leftArmPivot.rotation.x = -swing * 0.85;
      this.rightArmPivot.rotation.x = swing * 0.85;
      this.torsoGroup.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.04 * speedRatio;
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
    } else {
      const relax = Math.min(1, 12 * dt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, 0, relax);
      this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, 0, relax);
      this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, 0, relax);
      this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, 0, relax);
      this.torsoGroup.position.y = THREE.MathUtils.lerp(this.torsoGroup.position.y, 0, relax);
    }

    this.squashScaleY = THREE.MathUtils.lerp(this.squashScaleY, 1, Math.min(1, 12 * dt));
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
    this.ownedGeometries.length = 0;
    this.ownedMaterials.length = 0;
  }

  private buildCharacterMesh(): void {
    // Capsule center sits at y=0, feet touch y = -(halfHeight + radius) = -0.93.
    const footLevelY = -(PLAYER_CONFIG.capsuleHalfHeight + PLAYER_CONFIG.capsuleRadius);
    this.visualRoot.position.set(0, footLevelY, 0);
    this.object3D.add(this.visualRoot);

    const jacketMat = new THREE.MeshStandardMaterial({
      color: 0xc75d38,
      roughness: 0.62,
      metalness: 0.05,
    });
    const trouserMat = new THREE.MeshStandardMaterial({
      color: 0x2b303a,
      roughness: 0.78,
      metalness: 0.05,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xf1ebe1,
      roughness: 0.45,
      metalness: 0.08,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x1e2530,
      roughness: 0.25,
      metalness: 0.35,
    });
    const packMat = new THREE.MeshStandardMaterial({
      color: 0x5c6672,
      roughness: 0.55,
      metalness: 0.2,
    });
    this.ownedMaterials.push(jacketMat, trouserMat, headMat, visorMat, packMat);

    const legGeo = new THREE.BoxGeometry(0.18, 0.56, 0.2);
    const armGeo = new THREE.BoxGeometry(0.15, 0.54, 0.16);
    const torsoGeo = new THREE.BoxGeometry(0.54, 0.64, 0.34);
    const packGeo = new THREE.BoxGeometry(0.38, 0.46, 0.16);
    const headGeo = new THREE.BoxGeometry(0.4, 0.38, 0.4);
    const visorGeo = new THREE.BoxGeometry(0.32, 0.13, 0.06);
    this.ownedGeometries.push(legGeo, armGeo, torsoGeo, packGeo, headGeo, visorGeo);

    const createPart = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number],
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Legs pivoted at hip height (y = 0.56).
    this.leftLegPivot.position.set(-0.14, 0.56, 0);
    this.rightLegPivot.position.set(0.14, 0.56, 0);
    this.leftLegPivot.add(createPart(legGeo, trouserMat, [0, -0.28, 0]));
    this.rightLegPivot.add(createPart(legGeo, trouserMat, [0, -0.28, 0]));
    this.visualRoot.add(this.leftLegPivot, this.rightLegPivot);

    // Torso group holds chest, backpack, arms, and head.
    this.torsoGroup.position.set(0, 0, 0);
    this.visualRoot.add(this.torsoGroup);

    this.torsoGroup.add(createPart(torsoGeo, jacketMat, [0, 0.88, 0]));
    this.torsoGroup.add(createPart(packGeo, packMat, [0, 0.9, -0.24]));

    this.leftArmPivot.position.set(-0.36, 1.12, 0);
    this.rightArmPivot.position.set(0.36, 1.12, 0);
    this.leftArmPivot.add(createPart(armGeo, jacketMat, [0, -0.24, 0]));
    this.rightArmPivot.add(createPart(armGeo, jacketMat, [0, -0.24, 0]));
    this.torsoGroup.add(this.leftArmPivot, this.rightArmPivot);

    const head = createPart(headGeo, headMat, [0, 1.44, 0]);
    const visor = createPart(visorGeo, visorMat, [0, 1.45, 0.19]);
    this.torsoGroup.add(head, visor);
  }
}
