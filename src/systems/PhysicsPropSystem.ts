import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import { PhysicsProp, type PhysicsPropKind } from '@/entities/PhysicsProp';
import { COLLISION_GROUPS, type PhysicsWorld } from '@/physics/PhysicsWorld';
import type { Vector3Like } from '@/types/game';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';

const PICKUP_RANGE_M = 2.1;
const PICKUP_CLOSE_OMNI_M = 1.3;
const PICKUP_MIN_FACING_DOT = -0.25;
const PICKUP_VERTICAL_BELOW_M = 1.1;
const PICKUP_VERTICAL_ABOVE_M = 1.5;

// Places crate bottom ~1.8cm above hair crown, cradled on her gloved palms/fingertips.
const OVERHEAD_BOTTOM_OFFSET_Y = 0.655;
const OVERHEAD_FORWARD_OFFSET_M = 0.05;
const LIFT_DURATION_SEC = 0.18;
const ACTION_COOLDOWN_SEC = 0.22;

const THROW_FORWARD_SPEED = 11.5;
const THROW_UPWARD_SPEED = 5.4;
const THROW_INHERIT_VELOCITY = 0.55;
const THROW_TUMBLE_RAD_PER_SEC = 5.5;
const DROP_FORWARD_SPEED = 1.8;
const DROP_UPWARD_SPEED = 0.8;

const WAKE_NEIGHBOR_RADIUS_M = 2.2;

export const PROMPT_PICKUP_CRATE = 'Press E · Pick Up Crate';
export const PROMPT_THROW_CRATE = 'Press E · Throw Crate · Q Drop';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

export interface PropCarryHost {
  readonly getPosition: () => Vector3Like;
  readonly getRenderPosition: () => Vector3Like;
  readonly getVelocity: () => Vector3Like;
  readonly getFacingYaw: () => number;
  readonly getCarryBounceY: () => number;
  readonly getCollider: () => RAPIER.Collider | undefined;
  readonly setCarrying: (carrying: boolean) => void;
  readonly onThrow: () => void;
}

export interface PhysicsPropSystemOptions {
  readonly host?: PropCarryHost;
  readonly emitPrompts?: boolean;
}

export interface PropSnapshot {
  readonly id: string;
  readonly kind: PhysicsPropKind;
  readonly position: Vector3Like;
  readonly held: boolean;
}

export interface PropInteractCandidate {
  readonly prompt: string;
  readonly distance: number;
}

export class PhysicsPropSystem implements WorldSystem {
  readonly id = 'physics-props';

  private readonly host?: PropCarryHost;
  private readonly emitPrompts: boolean;
  private readonly props: PhysicsProp[] = [];
  private propGeometry!: THREE.BufferGeometry;
  private sphereGeometry!: THREE.BufferGeometry;
  private crateMaterial!: THREE.MeshStandardMaterial;
  private sphereMaterial!: THREE.MeshStandardMaterial;
  private scene: THREE.Scene | null = null;
  private physics: PhysicsWorld | null = null;
  private ctx: WorldSystemContext | null = null;
  private propCounter = 0;

  private heldProp: PhysicsProp | null = null;
  private liftElapsed = 0;
  private readonly liftStartPos = new THREE.Vector3();
  private readonly liftStartQuat = new THREE.Quaternion();
  private readonly targetHoldPos = new THREE.Vector3();
  private readonly targetHoldQuat = new THREE.Quaternion();
  private actionCooldown = 0;
  private activePromptText: string | null = null;
  private unsubscribeRespawn: (() => void) | null = null;

  constructor(options: PhysicsPropSystemOptions = {}) {
    this.host = options.host;
    this.emitPrompts = options.emitPrompts ?? true;
  }

  get count(): number {
    return this.props.length;
  }

  get isHolding(): boolean {
    return this.heldProp !== null;
  }

  get heldPropId(): string | null {
    return this.heldProp?.id ?? null;
  }

  get activePrompt(): string | null {
    return this.activePromptText;
  }

  getPropSnapshots(): PropSnapshot[] {
    return this.props.map((prop) => {
      if (prop.isHeld) {
        return {
          id: prop.id,
          kind: prop.kind,
          position: {
            x: prop.object3D.position.x,
            y: prop.object3D.position.y,
            z: prop.object3D.position.z,
          },
          held: true,
        };
      }
      const pos = prop.body.translation();
      return {
        id: prop.id,
        kind: prop.kind,
        position: { x: pos.x, y: pos.y, z: pos.z },
        held: false,
      };
    });
  }

  init(ctx: WorldSystemContext): void {
    this.scene = ctx.scene;
    this.physics = ctx.physics;
    this.ctx = ctx;
    this.propCounter = 0;
    this.heldProp = null;
    this.liftElapsed = 0;
    this.actionCooldown = 0;
    this.activePromptText = null;

    this.propGeometry = ctx.tracker.trackGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9));
    this.sphereGeometry = ctx.tracker.trackGeometry(new THREE.IcosahedronGeometry(0.45, 0));
    this.crateMaterial = ctx.materials.get('woodCrate') as THREE.MeshStandardMaterial;
    this.sphereMaterial = ctx.materials.get('dynamicSphere') as THREE.MeshStandardMaterial;

    for (const spec of ctx.level.initialProps) {
      this.propCounter += 1;
      this.addProp(spec.id, spec.kind, {
        x: spec.position[0],
        y: spec.position[1],
        z: spec.position[2],
      });
    }

    this.unsubscribeRespawn = ctx.eventBus.on('player:respawned', () => {
      this.releaseHeldInPlace();
    });
  }

  spawnNearPlayer(kind: PhysicsPropKind, playerPos: Vector3Like): void {
    this.propCounter += 1;
    const offsetAngle = ((this.propCounter - 1) % 8) * (Math.PI * 0.25);
    this.addProp(`spawned_${kind}_${this.propCounter}`, kind, {
      x: playerPos.x + Math.cos(offsetAngle) * 1.4,
      y: playerPos.y + 2.2,
      z: playerPos.z + Math.sin(offsetAngle) * 1.4,
    });
  }

  getInteractCandidate(playerPos: Vector3Like, facingYaw: number): PropInteractCandidate | null {
    if (this.heldProp) {
      return { prompt: PROMPT_THROW_CRATE, distance: 0 };
    }
    const found = this.findBestCrate(playerPos, facingYaw);
    if (!found) return null;
    return { prompt: PROMPT_PICKUP_CRATE, distance: found.distance };
  }

  fixedUpdate(
    dt: number,
    ctx: WorldSystemContext,
    interactPressed = false,
    dropPressed = false,
  ): void {
    if (this.actionCooldown > 0) {
      this.actionCooldown = Math.max(0, this.actionCooldown - dt);
    }

    for (const prop of this.props) {
      prop.fixedUpdate();
    }

    const playerPos = this.host?.getPosition() ?? ctx.getPlayerPosition();
    const facingYaw = this.host?.getFacingYaw() ?? 0;

    if (this.heldProp) {
      this.setPrompt(PROMPT_THROW_CRATE, ctx);
      if (this.actionCooldown <= 0) {
        if (interactPressed) {
          this.throwHeld(ctx, false);
        } else if (dropPressed) {
          this.throwHeld(ctx, true);
        }
      }
      return;
    }

    const candidate = this.findBestCrate(playerPos, facingYaw);
    this.setPrompt(candidate ? PROMPT_PICKUP_CRATE : null, ctx);

    if (interactPressed && candidate && this.actionCooldown <= 0) {
      this.pickUp(candidate.prop, ctx);
    }
  }

  update(dt: number, _alpha: number, ctx: WorldSystemContext): void {
    if (!this.heldProp) return;

    const renderPos = this.host?.getRenderPosition() ?? ctx.getPlayerPosition();
    const facingYaw = this.host?.getFacingYaw() ?? 0;
    const bounceY = this.host?.getCarryBounceY() ?? 0;
    const fx = Math.sin(facingYaw);
    const fz = Math.cos(facingYaw);

    this.targetHoldPos.set(
      renderPos.x + fx * OVERHEAD_FORWARD_OFFSET_M,
      renderPos.y + OVERHEAD_BOTTOM_OFFSET_Y + this.heldProp.halfExtent + bounceY,
      renderPos.z + fz * OVERHEAD_FORWARD_OFFSET_M,
    );
    this.targetHoldQuat.setFromAxisAngle(UP_AXIS, facingYaw);

    this.liftElapsed += Math.max(0, dt);
    if (this.liftElapsed < LIFT_DURATION_SEC) {
      const u = Math.min(1, this.liftElapsed / LIFT_DURATION_SEC);
      const t = 1 - Math.pow(1 - u, 3);
      const arc = 0.18 * Math.sin(t * Math.PI);
      this.heldProp.object3D.position.lerpVectors(this.liftStartPos, this.targetHoldPos, t);
      this.heldProp.object3D.position.x += fx * arc;
      this.heldProp.object3D.position.z += fz * arc;
      this.heldProp.object3D.quaternion.slerpQuaternions(
        this.liftStartQuat,
        this.targetHoldQuat,
        t,
      );
    } else {
      this.heldProp.object3D.position.copy(this.targetHoldPos);
      this.heldProp.object3D.quaternion.copy(this.targetHoldQuat);
    }
  }

  releaseHeldInPlace(): void {
    const prop = this.heldProp;
    if (!prop) return;

    const playerPos = this.host?.getPosition() ?? this.ctx?.getPlayerPosition();
    const facingYaw = this.host?.getFacingYaw() ?? 0;
    const releaseY =
      (playerPos ? playerPos.y : prop.object3D.position.y) +
      OVERHEAD_BOTTOM_OFFSET_Y +
      prop.halfExtent;
    const releasePos: Vector3Like = playerPos
      ? {
          x: playerPos.x,
          y: this.clampCeilingHeight(playerPos, releaseY, prop.halfExtent),
          z: playerPos.z,
        }
      : {
          x: prop.object3D.position.x,
          y: prop.object3D.position.y,
          z: prop.object3D.position.z,
        };

    const rot = new THREE.Quaternion().setFromAxisAngle(UP_AXIS, facingYaw);
    prop.release(
      releasePos,
      { x: rot.x, y: rot.y, z: rot.z, w: rot.w },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
    );
    this.physics?.refreshBroadphase();
    this.heldProp = null;
    this.actionCooldown = ACTION_COOLDOWN_SEC;
    this.host?.setCarrying(false);
    this.clearPrompt();
  }

  clearPrompt(): void {
    if (this.activePromptText !== null) {
      this.activePromptText = null;
      if (this.emitPrompts && this.ctx) {
        this.ctx.eventBus.emit('interact:prompt', { text: null });
      }
    }
  }

  dispose(): void {
    this.unsubscribeRespawn?.();
    this.unsubscribeRespawn = null;
    this.releaseHeldInPlace();
    this.clearPrompt();
    for (const prop of this.props) {
      prop.dispose();
    }
    this.props.length = 0;
    this.scene = null;
    this.physics = null;
    this.ctx = null;
    this.propCounter = 0;
  }

  private setPrompt(text: string | null, ctx: WorldSystemContext): void {
    if (this.activePromptText === text) return;
    this.activePromptText = text;
    if (this.emitPrompts) {
      ctx.eventBus.emit('interact:prompt', { text });
    }
  }

  private findBestCrate(
    playerPos: Vector3Like,
    facingYaw: number,
  ): { prop: PhysicsProp; distance: number } | null {
    const fx = Math.sin(facingYaw);
    const fz = Math.cos(facingYaw);

    let bestProp: PhysicsProp | null = null;
    let bestDist = Infinity;
    let bestScore = Infinity;

    for (const prop of this.props) {
      if (prop.kind !== 'crate' || prop.isHeld) continue;
      const pos = prop.body.translation();
      const dy = pos.y - playerPos.y;
      if (dy < -PICKUP_VERTICAL_BELOW_M || dy > PICKUP_VERTICAL_ABOVE_M) continue;

      const dx = pos.x - playerPos.x;
      const dz = pos.z - playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > PICKUP_RANGE_M) continue;

      const dot = dist > 1e-4 ? (dx * fx + dz * fz) / dist : 1;
      if (dist >= PICKUP_CLOSE_OMNI_M && dot < PICKUP_MIN_FACING_DOT) continue;

      const score = dist - dot * 0.45;
      if (score < bestScore) {
        bestScore = score;
        bestDist = dist;
        bestProp = prop;
      }
    }

    return bestProp ? { prop: bestProp, distance: bestDist } : null;
  }

  private pickUp(prop: PhysicsProp, ctx: WorldSystemContext): void {
    const originPos = prop.body.translation();
    this.liftStartPos.copy(prop.object3D.position);
    this.liftStartQuat.copy(prop.object3D.quaternion);
    this.liftElapsed = 0;
    this.actionCooldown = ACTION_COOLDOWN_SEC;

    prop.setHeld();
    this.heldProp = prop;
    this.host?.setCarrying(true);
    this.setPrompt(PROMPT_THROW_CRATE, ctx);

    // Wake nearby stacked crates so upper crates immediately settle under gravity.
    for (const other of this.props) {
      if (other === prop || other.isHeld) continue;
      const otherPos = other.body.translation();
      const dist = Math.hypot(
        otherPos.x - originPos.x,
        otherPos.y - originPos.y,
        otherPos.z - originPos.z,
      );
      if (dist <= WAKE_NEIGHBOR_RADIUS_M) {
        other.body.wakeUp();
      }
    }

    ctx.physics.refreshBroadphase();
    ctx.eventBus.emit('prop:pickedUp', {
      id: prop.id,
      kind: prop.kind,
      position: { x: originPos.x, y: originPos.y, z: originPos.z },
    });
  }

  private throwHeld(ctx: WorldSystemContext, drop: boolean): void {
    const prop = this.heldProp;
    if (!prop) return;

    const playerPos = this.host?.getPosition() ?? ctx.getPlayerPosition();
    const playerVel = this.host?.getVelocity() ?? { x: 0, y: 0, z: 0 };
    const facingYaw = this.host?.getFacingYaw() ?? 0;
    const playerCollider = this.host?.getCollider();
    const fx = Math.sin(facingYaw);
    const fz = Math.cos(facingYaw);

    const overheadY = this.clampCeilingHeight(
      playerPos,
      playerPos.y + OVERHEAD_BOTTOM_OFFSET_Y + prop.halfExtent,
      prop.halfExtent,
    );

    let releaseY = overheadY;
    let forwardOffset: number;

    if (drop) {
      const checkDist = 0.9 + prop.halfExtent + 0.08;
      const hit = ctx.physics.castRay(
        { x: playerPos.x, y: playerPos.y + 0.45, z: playerPos.z },
        { x: fx, y: 0, z: fz },
        checkDist,
        playerCollider,
        COLLISION_GROUPS.cameraRay,
      );
      if (!hit || hit.distance >= 0.78 + prop.halfExtent) {
        releaseY = playerPos.y + 0.25;
        forwardOffset = Math.min(0.85, hit ? hit.distance - prop.halfExtent - 0.06 : 0.85);
      } else {
        releaseY = overheadY;
        forwardOffset = 0;
      }
    } else {
      const desiredForward = 0.45;
      const hit = ctx.physics.castRay(
        { x: playerPos.x, y: overheadY, z: playerPos.z },
        { x: fx, y: 0, z: fz },
        desiredForward + prop.halfExtent + 0.08,
        playerCollider,
        COLLISION_GROUPS.cameraRay,
      );
      forwardOffset = hit ? Math.max(0, hit.distance - prop.halfExtent - 0.06) : desiredForward;
    }

    const releasePos: Vector3Like = {
      x: playerPos.x + fx * forwardOffset,
      y: releaseY,
      z: playerPos.z + fz * forwardOffset,
    };
    const rot = new THREE.Quaternion().setFromAxisAngle(UP_AXIS, facingYaw);

    let linvel: Vector3Like;
    let angvel: Vector3Like;

    if (drop) {
      linvel = {
        x: fx * DROP_FORWARD_SPEED,
        y: DROP_UPWARD_SPEED,
        z: fz * DROP_FORWARD_SPEED,
      };
      angvel = { x: 0, y: 0, z: 0 };
    } else {
      const forwardDot = playerVel.x * fx + playerVel.z * fz;
      const forwardInherit = Math.max(0, forwardDot) * THROW_INHERIT_VELOCITY;
      const latX = playerVel.x - fx * forwardDot;
      const latZ = playerVel.z - fz * forwardDot;
      const totalForward = THROW_FORWARD_SPEED + forwardInherit;
      linvel = {
        x: fx * totalForward + latX * 0.25,
        y: THROW_UPWARD_SPEED,
        z: fz * totalForward + latZ * 0.25,
      };
      angvel = {
        x: Math.cos(facingYaw) * THROW_TUMBLE_RAD_PER_SEC,
        y: 0.7,
        z: -Math.sin(facingYaw) * THROW_TUMBLE_RAD_PER_SEC,
      };
    }

    prop.release(releasePos, { x: rot.x, y: rot.y, z: rot.z, w: rot.w }, linvel, angvel);
    ctx.physics.refreshBroadphase();

    this.heldProp = null;
    this.actionCooldown = ACTION_COOLDOWN_SEC;
    this.host?.setCarrying(false);
    if (!drop) {
      this.host?.onThrow();
    }
    this.setPrompt(null, ctx);

    ctx.eventBus.emit('prop:thrown', {
      id: prop.id,
      kind: prop.kind,
      position: releasePos,
      dropped: drop,
    });
  }

  private clampCeilingHeight(
    playerPos: Vector3Like,
    targetCenterY: number,
    halfExtent: number,
  ): number {
    if (!this.physics) return targetCenterY;
    const rayStartY = playerPos.y + 0.3;
    const desiredTopY = targetCenterY + halfExtent + 0.05;
    const maxDist = desiredTopY - rayStartY;
    if (maxDist <= 0.05) return targetCenterY;

    const hit = this.physics.castRay(
      { x: playerPos.x, y: rayStartY, z: playerPos.z },
      { x: 0, y: 1, z: 0 },
      maxDist,
      this.host?.getCollider(),
      COLLISION_GROUPS.cameraRay,
    );
    if (!hit) return targetCenterY;
    return Math.max(playerPos.y + 0.55, rayStartY + hit.distance - halfExtent - 0.06);
  }

  private addProp(id: string, kind: PhysicsPropKind, position: Vector3Like): void {
    if (!this.physics || !this.scene) return;
    const prop = new PhysicsProp(this.physics, {
      id,
      kind,
      position,
      geometry: kind === 'crate' ? this.propGeometry : this.sphereGeometry,
      material: kind === 'crate' ? this.crateMaterial : this.sphereMaterial,
      halfExtent: 0.45,
      radius: 0.45,
    });
    this.props.push(prop);
    this.scene.add(prop.object3D);
  }
}
