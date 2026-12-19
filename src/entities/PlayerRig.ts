import * as THREE from 'three';
import { PLAYER_CONFIG } from '@/config/constants';
import { createPlayerTextures } from './PlayerTextures';

export interface PlayerAnimationState {
  readonly dt: number;
  readonly horizontalSpeed: number;
  readonly verticalSpeed: number;
  readonly grounded: boolean;
  readonly sprinting: boolean;
  readonly turnRateRadPerSec: number;
  readonly carrying?: boolean;
}

function damp(current: number, target: number, rate: number, dt: number): number {
  const alpha = 1 - Math.exp(-rate * Math.max(0, dt));
  return THREE.MathUtils.lerp(current, target, alpha);
}

/**
 * Multi-joint Tomb Raider heroine rig with hips, anatomical knees, ankles,
 * waist/upper torso twist & lean, shoulders, anatomical elbows, stabilized head,
 * and 3-segment braid.
 *
 * Local coordinate invariants (`HeroineVisualRoot` faces +Z, limbs hang -Y):
 * - Hips & Shoulders: rotation.x < 0 swings forward (+Z), > 0 backward (-Z)
 * - Knees: rotation.x >= 0 ONLY (positive bends shin backward toward -Z)
 * - Elbows: rotation.x <= 0 ONLY (negative bends forearm forward/up toward +Z)
 * - Ankles: rotation.x > 0 points toes down, < 0 lifts toes up
 */
export class PlayerRig {
  readonly root = new THREE.Group();

  private readonly hipsRoot = new THREE.Group();
  private readonly torsoGroup = new THREE.Group();
  private readonly upperTorsoPivot = new THREE.Group();
  private readonly headPivot = new THREE.Group();

  private readonly leftHipPivot = new THREE.Group();
  private readonly rightHipPivot = new THREE.Group();
  private readonly leftKneePivot = new THREE.Group();
  private readonly rightKneePivot = new THREE.Group();
  private readonly leftAnklePivot = new THREE.Group();
  private readonly rightAnklePivot = new THREE.Group();

  private readonly leftShoulderPivot = new THREE.Group();
  private readonly rightShoulderPivot = new THREE.Group();
  private readonly leftElbowPivot = new THREE.Group();
  private readonly rightElbowPivot = new THREE.Group();

  private readonly braidRootPivot = new THREE.Group();
  private readonly braidMidPivot = new THREE.Group();
  private readonly braidTipPivot = new THREE.Group();

  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];

  private walkPhase = 0;
  private idleTime = 0;
  private squashScaleY = 1;
  private landingCrouch = 0;
  private smoothedTurnRate = 0;
  private carryBlend = 0;
  private throwAnimTimer = 0;

  constructor() {
    // Capsule center sits at y=0; boots rest at exact footLevelY = -(0.36 + 0.28) = -0.64.
    const footLevelY = -(PLAYER_CONFIG.capsuleHalfHeight + PLAYER_CONFIG.capsuleRadius);
    this.root.name = 'HeroineVisualRoot';
    this.root.position.set(0, footLevelY, 0);

    this.buildMeshHierarchy();
    this.reset();
  }

  get hipsOffsetY(): number {
    return this.hipsRoot.position.y;
  }

  onJump(): void {
    this.squashScaleY = 1.18;
    this.landingCrouch = 0;
  }

  onBounce(): void {
    this.squashScaleY = 1.24;
    this.landingCrouch = 0;
  }

  onLand(impactSpeed: number): void {
    this.squashScaleY = 0.84;
    this.landingCrouch = THREE.MathUtils.clamp((impactSpeed - 2.0) / 14, 0.28, 0.72);
  }

  onThrow(): void {
    this.carryBlend = 0;
    this.throwAnimTimer = 0.26;
    this.squashScaleY = 1.08;
  }

  reset(): void {
    this.walkPhase = 0;
    this.squashScaleY = 1;
    this.landingCrouch = 0;
    this.smoothedTurnRate = 0;
    this.carryBlend = 0;
    this.throwAnimTimer = 0;

    const s = PLAYER_CONFIG.visualScale;
    this.root.scale.set(s, s, s);
    this.hipsRoot.position.set(0, 0, 0);
    this.hipsRoot.rotation.set(0, 0, 0);
    this.upperTorsoPivot.rotation.set(0, 0, 0);
    this.headPivot.rotation.set(0, 0, 0);

    this.leftHipPivot.rotation.set(-0.04, 0, 0);
    this.rightHipPivot.rotation.set(-0.04, 0, 0);
    this.leftKneePivot.rotation.set(0.08, 0, 0);
    this.rightKneePivot.rotation.set(0.08, 0, 0);
    this.leftAnklePivot.rotation.set(-0.04, 0, 0);
    this.rightAnklePivot.rotation.set(-0.04, 0, 0);

    this.leftShoulderPivot.rotation.set(0.02, 0, 0.1);
    this.rightShoulderPivot.rotation.set(0.02, 0, -0.1);
    this.leftElbowPivot.rotation.set(-0.26, 0, 0);
    this.rightElbowPivot.rotation.set(-0.26, 0, 0);

    this.braidRootPivot.rotation.set(0.3, 0, 0);
    this.braidMidPivot.rotation.set(-0.14, 0, 0);
    this.braidTipPivot.rotation.set(-0.08, 0, 0);
  }

  update(state: PlayerAnimationState): void {
    const dt = Math.max(0, state.dt);
    const speed = state.horizontalSpeed;
    const speedRatio = Math.min(1, speed / PLAYER_CONFIG.sprintSpeed);
    const sprintBlend = state.sprinting
      ? 1
      : THREE.MathUtils.clamp((speedRatio - 0.55) / 0.45, 0, 1);

    this.idleTime += dt;
    this.landingCrouch *= Math.exp(-6.0 * dt);
    if (this.landingCrouch < 0.002) {
      this.landingCrouch = 0;
    }
    this.smoothedTurnRate = damp(this.smoothedTurnRate, state.turnRateRadPerSec, 12, dt);
    this.carryBlend = damp(this.carryBlend, state.carrying ? 1 : 0, 18, dt);
    if (this.carryBlend < 0.001 && !state.carrying) {
      this.carryBlend = 0;
    }
    this.throwAnimTimer = Math.max(0, this.throwAnimTimer - dt);

    let targetHipsX = 0;
    let targetHipsY = 0;
    let targetHipsYaw = 0;
    let targetHipsRoll = 0;

    let targetTorsoX: number;
    let targetTorsoY: number;
    let targetTorsoZ: number;

    let targetHeadX: number;
    let targetHeadY: number;
    let targetHeadZ = 0;

    let targetHipL: number;
    let targetHipR: number;
    let targetKneeL: number;
    let targetKneeR: number;
    let targetAnkleL: number;
    let targetAnkleR: number;

    let targetShoulderLX: number;
    let targetShoulderRX: number;
    let targetShoulderLZ: number;
    let targetShoulderRZ: number;
    let targetElbowL: number;
    let targetElbowR: number;

    let targetBraidRootX: number;
    let targetBraidMidX: number;
    let targetBraidTipX: number;
    let targetBraidRootZ = 0;
    let targetBraidMidZ = 0;
    let targetBraidTipZ = 0;

    let jointRate: number;
    const braidRate = 10;

    if (state.grounded && speed > 0.35) {
      // Locomotion cycle: walk -> athletic sprint with knee lift, ankle push-off & elbow pump
      const phaseRate = 2.6 + speedRatio * 9.2;
      this.walkPhase += dt * phaseRate;

      const phaseL = this.walkPhase;
      const phaseR = this.walkPhase + Math.PI;
      const sinL = Math.sin(phaseL);
      const sinR = Math.sin(phaseR);
      const cosL = Math.cos(phaseL);
      const cosR = Math.cos(phaseR);

      const hipAmp = 0.44 + speedRatio * 0.46;
      targetHipL = -sinL * hipAmp - speedRatio * 0.08;
      targetHipR = -sinR * hipAmp - speedRatio * 0.08;

      // Knees flex sharply during swing-through (cos > 0) and cushion during stance
      const swingFoldL = Math.pow(Math.max(0, Math.cos(phaseL - 0.18)), 1.35);
      const swingFoldR = Math.pow(Math.max(0, Math.cos(phaseR - 0.18)), 1.35);
      const stanceCushionL = Math.max(0, -cosL) * (0.14 + 0.1 * speedRatio);
      const stanceCushionR = Math.max(0, -cosR) * (0.14 + 0.1 * speedRatio);
      targetKneeL = Math.max(0.06, swingFoldL * (0.68 + speedRatio * 0.64) + stanceCushionL);
      targetKneeR = Math.max(0.06, swingFoldR * (0.68 + speedRatio * 0.64) + stanceCushionR);

      targetAnkleL = -sinL * (0.24 + speedRatio * 0.16) - targetKneeL * 0.2;
      targetAnkleR = -sinR * (0.24 + speedRatio * 0.16) - targetKneeR * 0.2;

      // Contralateral arm swing & dynamic elbow pumping on forward upswing
      const armAmp = 0.4 + speedRatio * 0.52;
      targetShoulderLX = sinL * armAmp - speedRatio * 0.06;
      targetShoulderRX = sinR * armAmp - speedRatio * 0.06;
      const armFlare = 0.08 + speedRatio * 0.06 + sprintBlend * 0.02;
      targetShoulderLZ = armFlare;
      targetShoulderRZ = -armFlare;

      const baseElbow = -(0.34 + speedRatio * 0.8);
      const pumpScale = 0.35 + speedRatio * 0.38;
      targetElbowL = Math.min(-0.14, baseElbow - Math.max(0, -targetShoulderLX) * pumpScale);
      targetElbowR = Math.min(-0.14, baseElbow - Math.max(0, -targetShoulderRX) * pumpScale);

      // Pelvis vertical bounce, yaw sway, and gentle hip roll
      targetHipsY = Math.abs(Math.cos(phaseL)) * (0.025 + speedRatio * 0.045) - 0.015 * speedRatio;
      targetHipsYaw = sinL * (0.07 + speedRatio * 0.06);
      targetHipsRoll = cosL * (0.025 + speedRatio * 0.02);

      // Upper torso sprint lean, counter-twist & turn banking
      targetTorsoX = 0.06 + speedRatio * 0.17;
      targetTorsoY = -targetHipsYaw * 1.45;
      targetTorsoZ = THREE.MathUtils.clamp(-this.smoothedTurnRate * 0.045, -0.14, 0.14);

      // Head stabilizes forward lean and anticipates turns
      targetHeadX = -targetTorsoX * 0.55;
      targetHeadY = THREE.MathUtils.clamp(this.smoothedTurnRate * 0.06, -0.22, 0.22);
      targetHeadZ = -targetTorsoZ * 0.45;

      // Braid lift and lagged whip
      const strideLift = Math.abs(sinL) * 0.14 * speedRatio;
      targetBraidRootX = 0.34 + speedRatio * 0.62 + strideLift;
      targetBraidMidX = 0.12 * speedRatio + strideLift * 0.6;
      targetBraidTipX = 0.16 * speedRatio;

      const whipBase = 0.1 + 0.18 * speedRatio;
      targetBraidRootZ = Math.cos(phaseL - 0.3) * whipBase * 0.65;
      targetBraidMidZ = Math.cos(phaseL - 1.1) * whipBase;
      targetBraidTipZ = Math.cos(phaseL - 1.9) * whipBase * 1.25;
      jointRate = 16;
    } else if (!state.grounded) {
      // Airborne jump / fall transition
      const riseT = THREE.MathUtils.clamp((state.verticalSpeed + 2.0) / 7.5, 0, 1);

      // Ascending leap drives left knee forward, trailing right leg back; descending tucks to land
      targetHipL = THREE.MathUtils.lerp(-0.46, -0.68, riseT);
      targetKneeL = THREE.MathUtils.lerp(0.92, 1.05, riseT);
      targetAnkleL = THREE.MathUtils.lerp(-0.22, 0.28, riseT);

      targetHipR = THREE.MathUtils.lerp(-0.22, 0.34, riseT);
      targetKneeR = THREE.MathUtils.lerp(0.62, 0.42, riseT);
      targetAnkleR = THREE.MathUtils.lerp(-0.18, 0.36, riseT);

      targetShoulderLX = THREE.MathUtils.lerp(-0.52, -0.78, riseT);
      targetShoulderRX = THREE.MathUtils.lerp(-0.44, 0.22, riseT);
      targetShoulderLZ = THREE.MathUtils.lerp(0.32, 0.2, riseT);
      targetShoulderRZ = THREE.MathUtils.lerp(-0.32, -0.2, riseT);
      targetElbowL = THREE.MathUtils.lerp(-0.95, -0.9, riseT);
      targetElbowR = THREE.MathUtils.lerp(-0.95, -0.82, riseT);

      targetTorsoX = THREE.MathUtils.lerp(0.14, 0.08, riseT);
      targetTorsoY = THREE.MathUtils.lerp(0, -0.1, riseT);
      targetTorsoZ = THREE.MathUtils.clamp(-this.smoothedTurnRate * 0.035, -0.1, 0.1);
      targetHeadX = THREE.MathUtils.lerp(0.08, -0.1, riseT);
      targetHeadY = THREE.MathUtils.clamp(this.smoothedTurnRate * 0.05, -0.18, 0.18);

      const airLift = THREE.MathUtils.clamp(0.42 - state.verticalSpeed * 0.06, 0.12, 1.25);
      targetBraidRootX = airLift;
      targetBraidMidX = airLift * 0.25;
      targetBraidTipX = airLift * 0.2;
      jointRate = 10;
    } else {
      // Relaxed athletic idle stance with breathing, subtle weight shift & unlocked knees/elbows
      const breath = Math.sin(this.idleTime * 1.9);
      const sway = Math.sin(this.idleTime * 0.72);
      const glance = Math.sin(this.idleTime * 0.55);

      targetHipsX = sway * 0.012;
      targetHipsY = breath * 0.008;
      targetHipsRoll = -sway * 0.018;
      targetHipsYaw = sway * 0.035;

      targetHipL = -0.04 + sway * 0.012;
      targetHipR = -0.04 - sway * 0.012;
      targetKneeL = 0.085 - sway * 0.015;
      targetKneeR = 0.085 + sway * 0.015;
      targetAnkleL = -0.045;
      targetAnkleR = -0.045;

      targetTorsoX = 0.025 + breath * 0.022;
      targetTorsoY = -targetHipsYaw * 0.8;
      targetTorsoZ = sway * 0.014;

      targetHeadX = -0.02 - breath * 0.018;
      targetHeadY = glance * 0.14;
      targetHeadZ = -sway * 0.012;

      targetShoulderLX = 0.02 - breath * 0.02;
      targetShoulderRX = 0.02 - breath * 0.02;
      targetShoulderLZ = 0.1 + breath * 0.014;
      targetShoulderRZ = -(0.1 + breath * 0.014);
      targetElbowL = -0.27 + breath * 0.03;
      targetElbowR = -0.27 + breath * 0.03;

      const breeze = Math.sin(this.idleTime * 1.6) * 0.03;
      targetBraidRootX = 0.3;
      targetBraidMidX = -0.14;
      targetBraidTipX = -0.08;
      targetBraidRootZ = breeze * 0.5;
      targetBraidMidZ = breeze;
      targetBraidTipZ = breeze * 1.3;
      jointRate = 9;
    }

    // Athletic flat-foot landing knee-crouch absorption layered on top of grounded pose
    if (state.grounded && this.landingCrouch > 0) {
      const crouchAlpha = this.landingCrouch * 0.72;
      const drop = -0.7 * (1 - Math.cos(crouchAlpha));
      if (targetHipsY > 0) {
        targetHipsY *= 1 - this.landingCrouch;
      }
      targetHipsY += drop;
      targetHipL -= crouchAlpha;
      targetHipR -= crouchAlpha;
      targetKneeL += crouchAlpha * 2;
      targetKneeR += crouchAlpha * 2;
      targetAnkleL -= crouchAlpha;
      targetAnkleR -= crouchAlpha;
      targetTorsoX += crouchAlpha * 0.42;
      targetHeadX -= crouchAlpha * 0.25;
      targetShoulderLZ += crouchAlpha * 0.32;
      targetShoulderRZ -= crouchAlpha * 0.32;
      targetElbowL -= crouchAlpha * 0.45;
      targetElbowR -= crouchAlpha * 0.45;
      jointRate = Math.max(jointRate, 26);
    }

    // Overhead crate-carrying pose and throw follow-through whip (elbows stay <= 0)
    if (this.carryBlend > 0.001) {
      const c = this.carryBlend;
      const carrySway =
        state.grounded && speed > 0.35 ? Math.sin(this.walkPhase) * 0.04 * speedRatio : 0;
      targetShoulderLX = THREE.MathUtils.lerp(targetShoulderLX, -2.85 + carrySway, c);
      targetShoulderRX = THREE.MathUtils.lerp(targetShoulderRX, -2.85 - carrySway, c);
      targetShoulderLZ = THREE.MathUtils.lerp(targetShoulderLZ, -0.4, c);
      targetShoulderRZ = THREE.MathUtils.lerp(targetShoulderRZ, 0.4, c);
      targetElbowL = THREE.MathUtils.lerp(targetElbowL, -0.25, c);
      targetElbowR = THREE.MathUtils.lerp(targetElbowR, -0.25, c);
      targetTorsoX = THREE.MathUtils.lerp(targetTorsoX, 0.03 + speedRatio * 0.07, c * 0.75);
      targetTorsoY *= 1 - c * 0.65;
      targetHeadX = THREE.MathUtils.lerp(targetHeadX, -0.04, c * 0.6);
      jointRate = Math.max(jointRate, 20);
    } else if (this.throwAnimTimer > 0) {
      const w = Math.min(1, this.throwAnimTimer / 0.16);
      targetShoulderLX = THREE.MathUtils.lerp(targetShoulderLX, -1.15, w);
      targetShoulderRX = THREE.MathUtils.lerp(targetShoulderRX, -1.15, w);
      targetShoulderLZ = THREE.MathUtils.lerp(targetShoulderLZ, -0.14, w);
      targetShoulderRZ = THREE.MathUtils.lerp(targetShoulderRZ, 0.14, w);
      targetElbowL = THREE.MathUtils.lerp(targetElbowL, -0.18, w);
      targetElbowR = THREE.MathUtils.lerp(targetElbowR, -0.18, w);
      targetTorsoX = THREE.MathUtils.lerp(targetTorsoX, 0.2, w);
      jointRate = Math.max(jointRate, 24);
    }

    this.hipsRoot.position.x = damp(this.hipsRoot.position.x, targetHipsX, jointRate, dt);
    this.hipsRoot.position.y = damp(this.hipsRoot.position.y, targetHipsY, jointRate, dt);
    this.hipsRoot.rotation.y = damp(this.hipsRoot.rotation.y, targetHipsYaw, jointRate, dt);
    this.hipsRoot.rotation.z = damp(this.hipsRoot.rotation.z, targetHipsRoll, jointRate, dt);

    this.upperTorsoPivot.rotation.x = damp(
      this.upperTorsoPivot.rotation.x,
      targetTorsoX,
      jointRate,
      dt,
    );
    this.upperTorsoPivot.rotation.y = damp(
      this.upperTorsoPivot.rotation.y,
      targetTorsoY,
      jointRate,
      dt,
    );
    this.upperTorsoPivot.rotation.z = damp(
      this.upperTorsoPivot.rotation.z,
      targetTorsoZ,
      jointRate,
      dt,
    );

    this.headPivot.rotation.x = damp(this.headPivot.rotation.x, targetHeadX, jointRate, dt);
    this.headPivot.rotation.y = damp(this.headPivot.rotation.y, targetHeadY, jointRate, dt);
    this.headPivot.rotation.z = damp(this.headPivot.rotation.z, targetHeadZ, jointRate, dt);

    this.leftHipPivot.rotation.x = damp(this.leftHipPivot.rotation.x, targetHipL, jointRate, dt);
    this.rightHipPivot.rotation.x = damp(this.rightHipPivot.rotation.x, targetHipR, jointRate, dt);

    // Strict anatomical clamps prevent hyperextended knees (>=-0) or reversed elbows (<=0)
    this.leftKneePivot.rotation.x = Math.max(
      0,
      damp(this.leftKneePivot.rotation.x, Math.max(0, targetKneeL), jointRate, dt),
    );
    this.rightKneePivot.rotation.x = Math.max(
      0,
      damp(this.rightKneePivot.rotation.x, Math.max(0, targetKneeR), jointRate, dt),
    );

    this.leftAnklePivot.rotation.x = damp(
      this.leftAnklePivot.rotation.x,
      targetAnkleL,
      jointRate,
      dt,
    );
    this.rightAnklePivot.rotation.x = damp(
      this.rightAnklePivot.rotation.x,
      targetAnkleR,
      jointRate,
      dt,
    );

    this.leftShoulderPivot.rotation.x = damp(
      this.leftShoulderPivot.rotation.x,
      targetShoulderLX,
      jointRate,
      dt,
    );
    this.rightShoulderPivot.rotation.x = damp(
      this.rightShoulderPivot.rotation.x,
      targetShoulderRX,
      jointRate,
      dt,
    );
    this.leftShoulderPivot.rotation.z = damp(
      this.leftShoulderPivot.rotation.z,
      targetShoulderLZ,
      jointRate,
      dt,
    );
    this.rightShoulderPivot.rotation.z = damp(
      this.rightShoulderPivot.rotation.z,
      targetShoulderRZ,
      jointRate,
      dt,
    );

    this.leftElbowPivot.rotation.x = Math.min(
      0,
      damp(this.leftElbowPivot.rotation.x, Math.min(0, targetElbowL), jointRate, dt),
    );
    this.rightElbowPivot.rotation.x = Math.min(
      0,
      damp(this.rightElbowPivot.rotation.x, Math.min(0, targetElbowR), jointRate, dt),
    );

    this.braidRootPivot.rotation.x = damp(
      this.braidRootPivot.rotation.x,
      targetBraidRootX,
      braidRate,
      dt,
    );
    this.braidMidPivot.rotation.x = damp(
      this.braidMidPivot.rotation.x,
      targetBraidMidX,
      braidRate,
      dt,
    );
    this.braidTipPivot.rotation.x = damp(
      this.braidTipPivot.rotation.x,
      targetBraidTipX,
      braidRate,
      dt,
    );

    this.braidRootPivot.rotation.z = damp(
      this.braidRootPivot.rotation.z,
      targetBraidRootZ,
      braidRate,
      dt,
    );
    this.braidMidPivot.rotation.z = damp(
      this.braidMidPivot.rotation.z,
      targetBraidMidZ,
      braidRate,
      dt,
    );
    this.braidTipPivot.rotation.z = damp(
      this.braidTipPivot.rotation.z,
      targetBraidTipZ,
      braidRate,
      dt,
    );

    this.squashScaleY = damp(this.squashScaleY, 1, 12, dt);
    const invXZ = 1 / Math.sqrt(Math.max(0.5, this.squashScaleY));
    const s = PLAYER_CONFIG.visualScale;
    this.root.scale.set(invXZ * s, this.squashScaleY * s, invXZ * s);
  }

  dispose(): void {
    this.root.removeFromParent();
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

  private buildMeshHierarchy(): void {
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
    const upperThighGeo = new THREE.CylinderGeometry(0.072, 0.06, 0.22, 7);
    const kneeCapGeo = new THREE.DodecahedronGeometry(0.056, 0);
    const lowerLegGeo = new THREE.CylinderGeometry(0.057, 0.048, 0.2, 7);
    const sockGeo = new THREE.CylinderGeometry(0.058, 0.055, 0.07, 7);
    const bootShaftGeo = new THREE.CylinderGeometry(0.059, 0.062, 0.14, 7);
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
    const upperArmGeo = new THREE.CylinderGeometry(0.054, 0.045, 0.22, 6);
    const elbowCapGeo = new THREE.DodecahedronGeometry(0.044, 0);
    const forearmGeo = new THREE.CylinderGeometry(0.045, 0.037, 0.21, 6);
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
      upperThighGeo,
      kneeCapGeo,
      lowerLegGeo,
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
      elbowCapGeo,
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

    this.hipsRoot.name = 'HeroineHips';
    this.root.add(this.hipsRoot);

    // Articulated legs: Hip -> Thigh (+Holster + Knee cap) -> Knee -> Shin (+Sock + Boot shaft) -> Ankle -> Foot
    this.leftHipPivot.name = 'LeftHip';
    this.leftHipPivot.position.set(-0.105, 0.74, 0);
    this.rightHipPivot.name = 'RightHip';
    this.rightHipPivot.position.set(0.105, 0.74, 0);

    this.leftKneePivot.name = 'LeftKnee';
    this.leftKneePivot.position.set(0, -0.35, 0);
    this.rightKneePivot.name = 'RightKnee';
    this.rightKneePivot.position.set(0, -0.35, 0);

    this.leftAnklePivot.name = 'LeftAnkle';
    this.leftAnklePivot.position.set(0, -0.35, 0);
    this.rightAnklePivot.name = 'RightAnkle';
    this.rightAnklePivot.position.set(0, -0.35, 0);

    const populateLeg = (
      hipPivot: THREE.Group,
      kneePivot: THREE.Group,
      anklePivot: THREE.Group,
      side: -1 | 1,
    ): void => {
      hipPivot.add(
        createPart(shortsLegGeo, shortsMat, [0, -0.07, 0], [0, Math.PI, 0]),
        createPart(upperThighGeo, skinMat, [0, -0.23, 0]),
        createPart(kneeCapGeo, skinMat, [0, -0.35, 0]),
      );

      const holsterGroup = new THREE.Group();
      holsterGroup.name = side < 0 ? 'LeftHolster' : 'RightHolster';
      holsterGroup.add(
        createPart(thighStrapGeo, leatherMat, [0, -0.19, 0]),
        createPart(holsterGeo, leatherMat, [side * 0.082, -0.2, 0.005]),
        createPart(pistolGripGeo, gunmetalMat, [side * 0.084, -0.13, -0.025], [-0.35, 0, 0]),
      );
      hipPivot.add(holsterGroup);

      kneePivot.add(
        createPart(lowerLegGeo, skinMat, [0, -0.1, 0]),
        createPart(sockGeo, sockMat, [0, -0.19, 0]),
        createPart(bootShaftGeo, bootMat, [0, -0.27, 0], [0, Math.PI, 0]),
      );
      anklePivot.add(createPart(bootFootGeo, bootMat, [0, 0, 0.035]));

      kneePivot.add(anklePivot);
      hipPivot.add(kneePivot);
    };

    populateLeg(this.leftHipPivot, this.leftKneePivot, this.leftAnklePivot, -1);
    populateLeg(this.rightHipPivot, this.rightKneePivot, this.rightAnklePivot, 1);
    this.hipsRoot.add(this.leftHipPivot, this.rightHipPivot);

    // Pelvis shorts/belt + articulated upper torso pivot at waist (y = 0.86)
    this.torsoGroup.name = 'HeroineTorso';
    this.torsoGroup.position.set(0, 0, 0);
    this.torsoGroup.add(
      createPart(shortsHipGeo, shortsMat, [0, 0.78, 0], [0, Math.PI, 0], [1.06, 1.0, 0.82]),
      createPart(beltGeo, leatherMat, [0, 0.855, 0], undefined, [1.07, 1.0, 0.86]),
      createPart(buckleGeo, brassMat, [0, 0.855, 0.132]),
      createPart(pouchGeo, leatherMat, [-0.125, 0.84, -0.09]),
      createPart(pouchGeo, leatherMat, [0.125, 0.84, -0.09]),
    );
    this.hipsRoot.add(this.torsoGroup);

    this.upperTorsoPivot.name = 'HeroineUpperTorso';
    this.upperTorsoPivot.position.set(0, 0.86, 0);
    this.torsoGroup.add(this.upperTorsoPivot);

    const backpackGroup = new THREE.Group();
    backpackGroup.name = 'HeroineBackpack';
    backpackGroup.add(
      createPart(packBodyGeo, leatherMat, [0, 0.23, -0.17]),
      createPart(packFlapGeo, leatherMat, [0, 0.35, -0.172]),
      createPart(packClaspGeo, brassMat, [0, 0.3, -0.235]),
      createPart(strapGeo, leatherMat, [-0.105, 0.3, -0.03]),
      createPart(strapGeo, leatherMat, [0.105, 0.3, -0.03]),
    );

    this.upperTorsoPivot.add(
      createPart(tankWaistGeo, tankMat, [0, 0.1, 0], [0, Math.PI, 0], [1.02, 1.0, 0.78]),
      createPart(tankUpperGeo, tankMat, [0, 0.29, 0], [0, Math.PI, 0], [1.08, 1.0, 0.78]),
      createPart(chestBevelGeo, tankMat, [0, 0.26, 0.065], [0, Math.PI, 0], [1.12, 1.0, 0.65]),
      createPart(neckGeo, skinMat, [0, 0.44, 0]),
      backpackGroup,
    );

    // Articulated arms: Shoulder -> Upper arm (+Elbow cap) -> Elbow -> Forearm + Glove
    this.leftShoulderPivot.name = 'LeftShoulder';
    this.leftShoulderPivot.position.set(-0.215, 0.36, 0);
    this.rightShoulderPivot.name = 'RightShoulder';
    this.rightShoulderPivot.position.set(0.215, 0.36, 0);

    this.leftElbowPivot.name = 'LeftElbow';
    this.leftElbowPivot.position.set(0, -0.23, 0);
    this.rightElbowPivot.name = 'RightElbow';
    this.rightElbowPivot.position.set(0, -0.23, 0);

    const populateArm = (shoulderPivot: THREE.Group, elbowPivot: THREE.Group): void => {
      shoulderPivot.add(
        createPart(shoulderGeo, skinMat, [0, -0.02, 0]),
        createPart(upperArmGeo, skinMat, [0, -0.12, 0]),
        createPart(elbowCapGeo, skinMat, [0, -0.23, 0]),
      );
      elbowPivot.add(
        createPart(forearmGeo, skinMat, [0, -0.1, 0]),
        createPart(gloveGeo, gloveMat, [0, -0.23, 0]),
        createPart(fingertipsGeo, skinMat, [0, -0.29, 0]),
      );
      shoulderPivot.add(elbowPivot);
    };

    populateArm(this.leftShoulderPivot, this.leftElbowPivot);
    populateArm(this.rightShoulderPivot, this.rightElbowPivot);
    this.upperTorsoPivot.add(this.leftShoulderPivot, this.rightShoulderPivot);

    // Stabilized head + 3-segment braid
    this.headPivot.name = 'HeroineHead';
    this.headPivot.position.set(0, 0.48, 0);
    this.headPivot.add(
      createPart(headGeo, headMat, [0, 0.12, 0], [0, Math.PI, 0]),
      createPart(hairCrownGeo, hairMat, [0, 0.22, -0.02], undefined, [1.02, 0.78, 1.08]),
      createPart(hairWispGeo, hairMat, [-0.118, 0.15, 0.075], [0, 0, -0.16]),
      createPart(hairWispGeo, hairMat, [0.118, 0.15, 0.075], [0, 0, 0.16]),
    );

    this.braidRootPivot.name = 'HeroineBraidRoot';
    this.braidRootPivot.position.set(0, 0.13, -0.155);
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
    this.headPivot.add(this.braidRootPivot);
    this.upperTorsoPivot.add(this.headPivot);
  }
}
