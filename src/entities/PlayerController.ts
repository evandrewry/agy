import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '@/config/constants';
import type { EventBus } from '@/engine/EventBus';
import type { InputManager } from '@/input/InputManager';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { Entity } from './Entity';
import { PlayerRig } from './PlayerRig';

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
  private readonly rig: PlayerRig;

  private readonly prevPosition = new THREE.Vector3();
  private readonly currPosition = new THREE.Vector3();
  private readonly velocity = new THREE.Vector3();

  private facingYaw: number;
  private readonly initialFacingYaw: number;
  private turnRateRadPerSec = 0;
  private grounded = false;
  private sprinting = false;
  private carrying = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private footstepTimer = 0;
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

    this.rig = new PlayerRig();
    this.object3D.add(this.rig.root);
  }

  get position(): THREE.Vector3 {
    return this.currPosition;
  }

  get renderPosition(): Readonly<THREE.Vector3> {
    return this.object3D.position;
  }

  get linearVelocity(): Readonly<THREE.Vector3> {
    return this.velocity;
  }

  get yaw(): number {
    return this.facingYaw;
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

  get isCarrying(): boolean {
    return this.carrying;
  }

  get carryBounceY(): number {
    return this.rig.hipsOffsetY * PLAYER_CONFIG.visualScale;
  }

  setCarrying(carrying: boolean): void {
    this.carrying = carrying;
  }

  onThrow(): void {
    this.rig.onThrow();
  }

  /**
   * Computes character movement before PhysicsWorld.step(dt).
   */
  stepMovement(dt: number, input: InputManager, cameraYaw: number, gravityY: number): void {
    this.prevPosition.copy(this.currPosition);

    const move = input.getMoveVector();
    const hasMoveInput = Math.hypot(move.x, move.y) > 0.05;
    this.sprinting = input.isPressed('sprint') && hasMoveInput;
    const baseSpeed = this.sprinting ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed;
    const maxSpeed = baseSpeed * (this.carrying ? PLAYER_CONFIG.carrySpeedMultiplier : 1);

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
      this.rig.onJump();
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

    if (hasMoveInput && dt > 0) {
      const targetYaw = Math.atan2(dirX, dirZ);
      const diff = shortestAngleDiff(this.facingYaw, targetYaw);
      const stepYaw = diff * Math.min(1, 14 * dt);
      this.facingYaw += stepYaw;
      this.turnRateRadPerSec = stepYaw / dt;
    } else {
      this.turnRateRadPerSec = 0;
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
      this.rig.onLand(this.peakFallSpeed);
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
    this.rig.onBounce();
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
    this.turnRateRadPerSec = 0;
    this.facingYaw = this.initialFacingYaw;
    this.carrying = false;
    this.rig.reset();
    if (!silent) {
      this.eventBus.emit('player:respawned', {
        position: { x: target.x, y: target.y, z: target.z },
      });
    }
  }

  update(dt: number, alpha: number): void {
    this.object3D.position.lerpVectors(this.prevPosition, this.currPosition, alpha);
    this.rig.root.rotation.y = this.facingYaw;
    this.rig.update({
      dt,
      horizontalSpeed: this.horizontalSpeed,
      verticalSpeed: this.velocity.y,
      grounded: this.grounded,
      sprinting: this.sprinting,
      turnRateRadPerSec: this.turnRateRadPerSec,
      carrying: this.carrying,
    });
  }

  dispose(): void {
    this.object3D.removeFromParent();
    this.rig.dispose();
  }
}
