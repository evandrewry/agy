import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { CAMERA_CONFIG } from '@/config/constants';
import type { InputManager } from '@/input/InputManager';
import { COLLISION_GROUPS, type PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameSettings } from '@/types/settings';

export interface MenuShowcaseRig {
  centerX: number;
  swayX: number;
  baseZ: number;
  height: number;
  lookAt: THREE.Vector3;
}

export class ThirdPersonCamera {
  readonly camera: THREE.PerspectiveCamera;
  private readonly pivot = new THREE.Vector3();
  private readonly lookTarget = new THREE.Vector3();
  private readonly desiredPosition = new THREE.Vector3();
  private readonly rayDirection = new THREE.Vector3();

  private currentYaw: number = CAMERA_CONFIG.defaultYawRad;
  private currentPitch: number = CAMERA_CONFIG.defaultPitchRad;
  private desiredDistance: number = CAMERA_CONFIG.defaultDistance;
  private actualDistance: number = CAMERA_CONFIG.defaultDistance;
  private menuOrbitAngle: number = 0.55;
  private initializedPivot = false;

  constructor(aspect = 16 / 9) {
    this.camera = new THREE.PerspectiveCamera(
      CAMERA_CONFIG.baseFov,
      aspect,
      0.1,
      CAMERA_CONFIG.farPlane,
    );
  }

  get yaw(): number {
    return this.currentYaw;
  }

  get distance(): number {
    return this.desiredDistance;
  }

  setDistance(distance: number): void {
    if (!Number.isFinite(distance)) return;
    this.desiredDistance = THREE.MathUtils.clamp(
      distance,
      CAMERA_CONFIG.minDistance,
      CAMERA_CONFIG.maxDistance,
    );
  }

  setAspect(width: number, height: number): void {
    this.camera.aspect = Math.max(0.1, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
  }

  resetBehindTarget(
    targetPos: THREE.Vector3,
    yaw: number = CAMERA_CONFIG.defaultYawRad,
    pitch: number = CAMERA_CONFIG.defaultPitchRad,
    distance: number = CAMERA_CONFIG.defaultDistance,
  ): void {
    const clampedDistance = THREE.MathUtils.clamp(
      distance,
      CAMERA_CONFIG.minDistance,
      CAMERA_CONFIG.maxDistance,
    );
    this.currentYaw = yaw;
    this.currentPitch = pitch;
    this.desiredDistance = clampedDistance;
    this.actualDistance = clampedDistance;
    this.pivot.set(targetPos.x, targetPos.y + CAMERA_CONFIG.pivotHeightOffset, targetPos.z);
    this.initializedPivot = true;
  }

  update(params: {
    dt: number;
    targetPosition: THREE.Vector3;
    sprinting: boolean;
    menuShowcase: boolean;
    menuShowcaseRig?: MenuShowcaseRig;
    input: InputManager;
    settings: GameSettings;
    physics: PhysicsWorld;
    playerCollider: RAPIER.Collider;
  }): void {
    const {
      dt,
      targetPosition,
      sprinting,
      menuShowcase,
      input,
      settings,
      physics,
      playerCollider,
    } = params;

    const targetPivotX = targetPosition.x;
    const targetPivotY = targetPosition.y + CAMERA_CONFIG.pivotHeightOffset;
    const targetPivotZ = targetPosition.z;

    if (!this.initializedPivot) {
      this.pivot.set(targetPivotX, targetPivotY, targetPivotZ);
      this.initializedPivot = true;
    } else {
      const followAlpha = 1 - Math.exp(-CAMERA_CONFIG.followSmoothing * Math.max(0, dt));
      this.pivot.x = THREE.MathUtils.lerp(this.pivot.x, targetPivotX, followAlpha);
      this.pivot.y = THREE.MathUtils.lerp(this.pivot.y, targetPivotY, followAlpha);
      this.pivot.z = THREE.MathUtils.lerp(this.pivot.z, targetPivotZ, followAlpha);
    }

    let activeYaw: number;
    let activePitch: number;
    let activeDistance: number;

    if (menuShowcase) {
      this.menuOrbitAngle += CAMERA_CONFIG.menuOrbitSpeedRad * Math.max(0, dt);
      // Discard buffered mouse and gamepad movement while on menu.
      input.consumeLookDelta();
      input.consumeGamepadLookRad(0);
      input.consumeZoomDelta();

      if (params.menuShowcaseRig) {
        const rig = params.menuShowcaseRig;
        this.camera.position.set(
          rig.centerX + Math.sin(this.menuOrbitAngle * 0.65) * rig.swayX,
          rig.height + Math.sin(this.menuOrbitAngle * 0.4) * 0.7,
          rig.baseZ + Math.cos(this.menuOrbitAngle * 0.5) * 1.4,
        );
        this.camera.lookAt(rig.lookAt);

        const targetFov = CAMERA_CONFIG.baseFov;
        if (Math.abs(this.camera.fov - targetFov) > 0.02) {
          const fovAlpha = 1 - Math.exp(-CAMERA_CONFIG.fovSmoothing * Math.max(0, dt));
          this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, fovAlpha);
          this.camera.updateProjectionMatrix();
        }
        return;
      }

      activeYaw = this.menuOrbitAngle;
      activePitch = 0.34;
      activeDistance = 11.5;
    } else {
      const mouseLook = input.consumeLookDelta();
      const padLook = input.consumeGamepadLookRad(dt);
      const mouseSens = CAMERA_CONFIG.lookSensitivityRad * settings.mouseSensitivity;
      const padSens = settings.gamepadSensitivity;
      const ySign = settings.invertY ? -1 : 1;

      const yawDelta = mouseLook.x * mouseSens + padLook.x * padSens;
      const pitchDelta = mouseLook.y * mouseSens + padLook.y * padSens;

      this.currentYaw -= yawDelta;
      this.currentPitch = THREE.MathUtils.clamp(
        this.currentPitch + pitchDelta * ySign,
        CAMERA_CONFIG.minPitchRad,
        CAMERA_CONFIG.maxPitchRad,
      );

      const zoom = input.consumeZoomDelta();
      if (Math.abs(zoom) > 0.01) {
        this.setDistance(this.desiredDistance + zoom * CAMERA_CONFIG.zoomStep);
      }

      activeYaw = this.currentYaw;
      activePitch = this.currentPitch;
      activeDistance = this.desiredDistance;
    }

    const orbitPitch = Math.max(activePitch, -0.1);
    const horizDist = activeDistance * Math.cos(orbitPitch);
    const offsetX = Math.sin(activeYaw) * horizDist;
    const offsetY = Math.sin(orbitPitch) * activeDistance;
    const offsetZ = Math.cos(activeYaw) * horizDist;

    this.desiredPosition.set(
      this.pivot.x + offsetX,
      this.pivot.y + offsetY,
      this.pivot.z + offsetZ,
    );

    this.rayDirection.subVectors(this.desiredPosition, this.pivot);
    const maxRayDist = this.rayDirection.length();

    let unobstructedDistance = activeDistance;
    if (maxRayDist > 0.05) {
      const hit = physics.castRay(
        this.pivot,
        this.rayDirection,
        maxRayDist,
        playerCollider,
        COLLISION_GROUPS.cameraRay,
      );
      if (hit) {
        unobstructedDistance = Math.max(1.2, hit.distance - CAMERA_CONFIG.collisionOffset);
      }
    }

    if (unobstructedDistance < this.actualDistance) {
      // Snap inward quickly so camera never clips inside geometry.
      this.actualDistance = unobstructedDistance;
    } else {
      const recoverAlpha = 1 - Math.exp(-10 * Math.max(0, dt));
      this.actualDistance = THREE.MathUtils.lerp(
        this.actualDistance,
        unobstructedDistance,
        recoverAlpha,
      );
    }

    const finalHoriz = this.actualDistance * Math.cos(orbitPitch);
    this.camera.position.set(
      this.pivot.x + Math.sin(activeYaw) * finalHoriz,
      this.pivot.y + Math.sin(orbitPitch) * this.actualDistance,
      this.pivot.z + Math.cos(activeYaw) * finalHoriz,
    );

    if (activePitch < -0.1) {
      this.lookTarget.set(
        this.pivot.x,
        this.pivot.y + Math.tan(-(activePitch + 0.1)) * 14,
        this.pivot.z,
      );
      this.camera.lookAt(this.lookTarget);
    } else {
      this.camera.lookAt(this.pivot);
    }

    const targetFov = sprinting && !menuShowcase ? CAMERA_CONFIG.sprintFov : CAMERA_CONFIG.baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      const fovAlpha = 1 - Math.exp(-CAMERA_CONFIG.fovSmoothing * Math.max(0, dt));
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, fovAlpha);
      this.camera.updateProjectionMatrix();
    }
  }
}
