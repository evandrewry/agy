import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  plane,
  pointLight,
  type PointLightSpec,
  propCollider,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import { createGarageCarBlueprint } from '@/world/prefabs/GarageCar';

const UPPER_Y = 0.64;
const CEIL_Y = 4.62;
const DOOR1_X = -18.05;
const DOOR2_X = -24.45;
const DOOR3_X = -32.8;
const GARAGE_WEST_X = -36.8;
const GARAGE_EAST_X = -46.8;
const GARAGE_NORTH_Z = -6.0;
const GARAGE_SOUTH_Z = -19.2;
const RAMP_CENTER_Z = -8.1;

function addServiceDoubleDoorLeaves(
  parts: MeshPartSpec[],
  doorX: number,
  floorY: number,
  centerZ: number,
  halfSpan: number,
  swingDir: 1 | -1,
  mat: 'barclayBrass' | 'garagePipeSteel',
): void {
  const leafW = halfSpan * 0.92;
  const leafH = 2.68;
  const midY = floorY + leafH * 0.5;
  const swingX = doorX + swingDir * (leafW * 0.44);
  for (const side of [-1, 1] as const) {
    const zPos = centerZ + side * (halfSpan - 0.14);
    parts.push(
      box([leafW, leafH, 0.08], mat, {
        pos: [swingX, midY, zPos],
        rot: [0, side * swingDir * 0.34, 0],
      }),
      box([0.36, 0.72, 0.1], 'fourSeasonsLobbyGlow', {
        pos: [swingX + swingDir * 0.06, midY + 0.56, zPos],
        rot: [0, side * swingDir * 0.34, 0],
      }),
      box([0.08, 0.48, 0.14], 'darkMetal', {
        pos: [swingX - swingDir * 0.16, floorY + 1.05, zPos - side * 0.12],
      }),
    );
  }
}

/**
 * 10 Barclay Street East Service Wing (local coords inside `10-barclay-lobby`):
 * - Gentle incline ramp corridor east of the lower elevator lobby (local y = 0.0 -> 0.64)
 * - Package room & service entrance lobby with delivery desk, mailboxes, shelving & parcel cart
 * - Dry cleaning / valet office with counter, glass partition & hanging garment rack
 * - Rear service hallway connecting east into the Barclay Tower Garage (Vesey St)
 */
export function createBarclayServiceWingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const lights: PointLightSpec[] = [];
  const halos: HaloSpec[] = [];
  const children: BlueprintChild[] = [];

  // -------------------------------------------------------------------------
  // 1. Slight Incline Ramp Corridor (local x = -24.45..-18.05, z = -9.55..-6.65)
  // -------------------------------------------------------------------------
  const rampRun = Math.abs(DOOR2_X - DOOR1_X);
  const rampSlopeLen = Math.hypot(rampRun, UPPER_Y);
  const rampAngle = Math.atan2(UPPER_Y, rampRun);
  // In local space, west (-18.05) is +dx and lower; east (-24.45) is -dx and higher -> rotZ = -angle.
  const rampRotZ = -rampAngle;
  const rampThickness = 0.28;
  const rampMidX = (DOOR1_X + DOOR2_X) * 0.5;
  const rampCenterY = UPPER_Y * 0.5 - rampThickness / (2 * Math.cos(rampAngle));

  parts.push(
    // Traction-grooved sloped concrete deck
    box([rampSlopeLen, rampThickness, 3.1], 'garageRampDeck', {
      pos: [rampMidX, rampCenterY, RAMP_CENTER_Z],
      rot: [0, 0, rampRotZ],
      receiveShadow: true,
    }),
    // Solid fill apron beneath the ramp so side seams never show voids
    box([rampRun, 0.36, 3.1], 'garageWall', { pos: [rampMidX, -0.18, RAMP_CENTER_Z] }),
    // Hazard threshold strips at bottom (Door 1) and top (Door 2)
    box([0.28, 0.04, 2.2], 'garageHazardStripe', { pos: [DOOR1_X - 0.16, 0.02, RAMP_CENTER_Z] }),
    box([0.28, 0.04, 2.2], 'garageHazardStripe', {
      pos: [DOOR2_X + 0.16, UPPER_Y + 0.02, RAMP_CENTER_Z],
    }),
    // North & south ramp corridor walls + flat plaster ceiling
    box([rampRun + 0.3, CEIL_Y + 0.4, 0.36], 'barclayChiseledLimestone', {
      pos: [rampMidX, CEIL_Y * 0.5, -6.5],
      receiveShadow: true,
    }),
    box([rampRun + 0.3, CEIL_Y + 0.4, 0.36], 'barclayChiseledLimestone', {
      pos: [rampMidX, CEIL_Y * 0.5, -9.7],
      receiveShadow: true,
    }),
    box([rampRun + 0.4, 0.32, 3.55], 'barclayVaultPlaster', {
      pos: [rampMidX, CEIL_Y, RAMP_CENTER_Z],
      castShadow: false,
    }),
    // Recessed linear ceiling light strip along ramp
    box([rampRun - 1.0, 0.1, 0.32], 'garageFluorescentTube', {
      pos: [rampMidX, CEIL_Y - 0.18, RAMP_CENTER_Z],
      castShadow: false,
    }),
    // Sloped rubber bumper rails + brushed-brass ADA handrails on both walls
    box([rampSlopeLen - 0.3, 0.14, 0.08], 'darkMetal', {
      pos: [rampMidX, UPPER_Y * 0.5 + 0.42, -6.72],
      rot: [0, 0, rampRotZ],
    }),
    box([rampSlopeLen - 0.3, 0.14, 0.08], 'darkMetal', {
      pos: [rampMidX, UPPER_Y * 0.5 + 0.42, -9.48],
      rot: [0, 0, rampRotZ],
    }),
    box([rampSlopeLen - 0.4, 0.06, 0.06], 'barclayBrass', {
      pos: [rampMidX, UPPER_Y * 0.5 + 0.92, -6.78],
      rot: [0, 0, rampRotZ],
    }),
    box([rampSlopeLen - 0.4, 0.06, 0.06], 'barclayBrass', {
      pos: [rampMidX, UPPER_Y * 0.5 + 0.92, -9.42],
      rot: [0, 0, rampRotZ],
    }),
    // Door 1 frame (east wall of lower elevator lobby) + propped-open bronze double doors
    box([0.52, 2.95, 0.2], 'barclayBrass', { pos: [DOOR1_X, 1.48, -9.2] }),
    box([0.52, 2.95, 0.2], 'barclayBrass', { pos: [DOOR1_X, 1.48, -7.0] }),
    box([0.54, 0.22, 2.42], 'barclayBrass', { pos: [DOOR1_X, 2.95, RAMP_CENTER_Z] }),
    plane(
      2.3,
      0.52,
      {
        sign: {
          label: 'SERVICE ENTRANCE',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'PACKAGES · DRY CLEAN · GARAGE',
        },
      },
      { pos: [DOOR1_X + 0.28, 3.55, RAMP_CENTER_Z], rot: [0, Math.PI * 0.5, 0] },
    ),
    // Door 2 frame (top of ramp into package room) + propped-open steel service double doors
    box([0.46, 2.85, 0.2], 'garagePipeSteel', { pos: [DOOR2_X, UPPER_Y + 1.425, -9.2] }),
    box([0.46, 2.85, 0.2], 'garagePipeSteel', { pos: [DOOR2_X, UPPER_Y + 1.425, -7.0] }),
    box([0.48, 0.22, 2.42], 'garagePipeSteel', { pos: [DOOR2_X, UPPER_Y + 2.85, RAMP_CENTER_Z] }),
    plane(
      2.2,
      0.48,
      {
        sign: {
          label: 'PACKAGE ROOM',
          bg: '#1c2429',
          fg: '#f2dfb8',
          subtitle: 'VALET · SERVICE LOBBY',
        },
      },
      { pos: [DOOR2_X + 0.26, UPPER_Y + 3.35, RAMP_CENTER_Z], rot: [0, Math.PI * 0.5, 0] },
    ),
  );
  addServiceDoubleDoorLeaves(parts, DOOR1_X, 0.0, RAMP_CENTER_Z, 1.05, -1, 'barclayBrass');
  addServiceDoubleDoorLeaves(parts, DOOR2_X, UPPER_Y, RAMP_CENTER_Z, 1.05, -1, 'garagePipeSteel');

  colliders.push(
    collider(
      [rampMidX, rampCenterY, RAMP_CENTER_Z],
      [rampSlopeLen * 0.5, rampThickness * 0.5, 1.55],
      [0, 0, rampRotZ],
    ),
    collider([rampMidX, CEIL_Y * 0.5, -6.5], [rampRun * 0.5 + 0.2, CEIL_Y * 0.5 + 0.2, 0.2]),
    collider([rampMidX, CEIL_Y * 0.5, -9.7], [rampRun * 0.5 + 0.2, CEIL_Y * 0.5 + 0.2, 0.2]),
  );
  lights.push(pointLight([rampMidX, 3.65, RAMP_CENTER_Z], 0xffe4be, 11, 16, 1.65));
  halos.push(halo([rampMidX, CEIL_Y - 0.22, RAMP_CENTER_Z], [2.2, 0.8], 0xffe8c8, 0.22));

  // -------------------------------------------------------------------------
  // 2. Package Room & Service Entrance Lobby (local x = -32.8..-24.45, z = -13.6..-5.2)
  // -------------------------------------------------------------------------
  const pkgMidX = (DOOR2_X + DOOR3_X) * 0.5;
  const pkgMidZ = -9.4;
  const pkgW = Math.abs(DOOR3_X - DOOR2_X);
  const pkgD = 8.4;

  parts.push(
    // Elevated concrete/terrazzo service slab (top flush at UPPER_Y = 0.64)
    box([pkgW + 0.4, UPPER_Y + 0.5, pkgD + 0.4], 'garageFloor', {
      pos: [pkgMidX, UPPER_Y * 0.5 - 0.25, pkgMidZ],
      receiveShadow: true,
    }),
    // West wall split around Door 2 (local z = -9.15..-7.05)
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 4.45], 'garageWall', {
      pos: [DOOR2_X, (CEIL_Y + UPPER_Y) * 0.5, -11.38],
      receiveShadow: true,
    }),
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 1.85], 'garageWall', {
      pos: [DOOR2_X, (CEIL_Y + UPPER_Y) * 0.5, -6.12],
      receiveShadow: true,
    }),
    box([0.36, 1.2, 2.15], 'garageWall', {
      pos: [DOOR2_X, UPPER_Y + 3.45, RAMP_CENTER_Z],
    }),
    // East wall split around Door 3 (local z = -9.8..-7.2 -> center -8.5)
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 3.8], 'garageWall', {
      pos: [DOOR3_X, (CEIL_Y + UPPER_Y) * 0.5, -11.7],
      receiveShadow: true,
    }),
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 2.0], 'garageWall', {
      pos: [DOOR3_X, (CEIL_Y + UPPER_Y) * 0.5, -6.2],
      receiveShadow: true,
    }),
    box([0.36, 1.2, 2.65], 'garageWall', {
      pos: [DOOR3_X, UPPER_Y + 3.45, -8.5],
    }),
    // North & south perimeter walls + flat ceiling + overhead fluorescent fixtures
    box([pkgW + 0.4, CEIL_Y - UPPER_Y + 0.4, 0.36], 'garageWall', {
      pos: [pkgMidX, (CEIL_Y + UPPER_Y) * 0.5, -5.2],
      receiveShadow: true,
    }),
    box([pkgW + 0.4, CEIL_Y - UPPER_Y + 0.4, 0.36], 'garageWall', {
      pos: [pkgMidX, (CEIL_Y + UPPER_Y) * 0.5, -13.6],
      receiveShadow: true,
    }),
    box([pkgW + 0.6, 0.32, pkgD + 0.6], 'garageCeiling', {
      pos: [pkgMidX, CEIL_Y, pkgMidZ],
      castShadow: false,
    }),
    box([3.2, 0.1, 0.42], 'garageFluorescentTube', {
      pos: [-26.8, CEIL_Y - 0.18, -8.2],
      castShadow: false,
    }),
    box([3.2, 0.1, 0.42], 'garageFluorescentTube', {
      pos: [-30.6, CEIL_Y - 0.18, -8.2],
      castShadow: false,
    }),
    box([2.8, 0.1, 0.38], 'garageFluorescentTube', {
      pos: [-28.6, CEIL_Y - 0.18, -11.4],
      castShadow: false,
    }),
    // Dado baseboard trim inside package room
    box([pkgW, 0.24, 0.08], 'darkMetal', { pos: [pkgMidX, UPPER_Y + 0.12, -5.4] }),

    // Service Entrance Door (north wall, visual exterior-bound steel service portal)
    box([1.72, 2.55, 0.14], 'garagePipeSteel', { pos: [-25.9, UPPER_Y + 1.275, -5.42] }),
    box([1.42, 2.38, 0.1], 'darkMetal', { pos: [-25.9, UPPER_Y + 1.19, -5.46] }),
    box([0.38, 0.65, 0.12], 'fourSeasonsLobbyGlow', { pos: [-25.9, UPPER_Y + 1.65, -5.48] }),
    plane(
      2.1,
      0.46,
      {
        sign: {
          label: 'SERVICE ENTRANCE',
          bg: '#1c2429',
          fg: '#f2dfb8',
          subtitle: 'DELIVERIES · STAFF',
        },
      },
      { pos: [-25.9, UPPER_Y + 2.95, -5.44], rot: [0, Math.PI, 0] },
    ),

    // Packages & Deliveries Desk (north wall center)
    box([2.65, 1.02, 0.85], 'barclayTamoWood', { pos: [-28.45, UPPER_Y + 0.51, -6.05] }),
    box([2.75, 0.1, 0.95], 'barclayPlinth', { pos: [-28.45, UPPER_Y + 1.04, -6.05] }),
    box([0.48, 0.36, 0.08], 'castIron', { pos: [-28.9, UPPER_Y + 1.28, -5.92] }),
    box([0.4, 0.26, 0.09], 'fourSeasonsLobbyGlow', { pos: [-28.9, UPPER_Y + 1.28, -5.94] }),
    box([0.52, 0.34, 0.42], 'serviceCardboardBox', { pos: [-27.85, UPPER_Y + 1.26, -6.02] }),
    plane(
      2.7,
      0.52,
      {
        sign: {
          label: 'PACKAGES & MAIL',
          bg: '#241b14',
          fg: '#f2d9a0',
          subtitle: 'SIGN FOR DELIVERIES',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-28.45, UPPER_Y + 2.85, -5.44], rot: [0, Math.PI, 0] },
    ),

    // Brass apartment mailbox bank on the west wall south of Door 2
    box([0.14, 1.92, 1.92], 'barclayBrass', { pos: [-24.68, UPPER_Y + 1.48, -10.85] }),
    plane(1.76, 1.76, 'serviceMailboxBank', {
      pos: [-24.76, UPPER_Y + 1.48, -10.85],
      rot: [0, -Math.PI * 0.5, 0],
    }),
    plane(
      1.6,
      0.34,
      {
        sign: {
          label: 'RESIDENT MAIL',
          bg: '#241b14',
          fg: '#f2d9a0',
        },
      },
      { pos: [-24.75, UPPER_Y + 2.66, -10.85], rot: [0, -Math.PI * 0.5, 0] },
    ),

    // Floor-to-ceiling steel package shelving racks along north-east wall + stacked cardboard parcels
    box([2.3, 0.08, 0.72], 'garagePipeSteel', { pos: [-31.25, UPPER_Y + 0.55, -5.85] }),
    box([2.3, 0.08, 0.72], 'garagePipeSteel', { pos: [-31.25, UPPER_Y + 1.25, -5.85] }),
    box([2.3, 0.08, 0.72], 'garagePipeSteel', { pos: [-31.25, UPPER_Y + 1.95, -5.85] }),
    box([2.3, 0.08, 0.72], 'garagePipeSteel', { pos: [-31.25, UPPER_Y + 2.65, -5.85] }),
    box([0.08, 2.72, 0.08], 'darkMetal', { pos: [-32.36, UPPER_Y + 1.36, -5.52] }),
    box([0.08, 2.72, 0.08], 'darkMetal', { pos: [-30.14, UPPER_Y + 1.36, -5.52] }),
    box([0.08, 2.72, 0.08], 'darkMetal', { pos: [-32.36, UPPER_Y + 1.36, -6.18] }),
    box([0.08, 2.72, 0.08], 'darkMetal', { pos: [-30.14, UPPER_Y + 1.36, -6.18] }),
    // Stacked boxes on shelves & floor
    box([0.58, 0.44, 0.52], 'serviceCardboardBox', { pos: [-31.92, UPPER_Y + 0.22, -5.86] }),
    box([0.54, 0.38, 0.48], 'serviceCardboardBox', { pos: [-31.25, UPPER_Y + 0.19, -5.82] }),
    box([0.62, 0.46, 0.54], 'serviceCardboardBox', { pos: [-30.58, UPPER_Y + 0.23, -5.86] }),
    box([0.48, 0.48, 0.48], 'serviceCardboardBox', { pos: [-31.85, UPPER_Y + 0.83, -5.85] }),
    box([0.56, 0.36, 0.46], 'serviceCardboardBox', { pos: [-31.15, UPPER_Y + 0.77, -5.85] }),
    box([0.46, 0.42, 0.46], 'serviceCardboardBox', { pos: [-30.55, UPPER_Y + 0.8, -5.85] }),
    box([0.6, 0.46, 0.5], 'serviceCardboardBox', { pos: [-31.65, UPPER_Y + 1.52, -5.85] }),
    box([0.48, 0.34, 0.44], 'serviceCardboardBox', { pos: [-30.82, UPPER_Y + 1.46, -5.85] }),
    box([0.52, 0.48, 0.46], 'serviceCardboardBox', { pos: [-31.35, UPPER_Y + 2.23, -5.85] }),
    // Rolling brass/steel parcel cart tucked north of the main aisle
    box([1.15, 0.1, 0.66], 'barclayBrass', { pos: [-30.8, UPPER_Y + 0.2, -6.78] }),
    box([0.08, 0.92, 0.66], 'barclayBrass', { pos: [-30.24, UPPER_Y + 0.66, -6.78] }),
    box([0.08, 0.92, 0.66], 'barclayBrass', { pos: [-31.36, UPPER_Y + 0.66, -6.78] }),
    cylinder(0.1, 0.1, 0.08, 8, 'darkMetal', {
      pos: [-30.4, UPPER_Y + 0.1, -6.54],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.1, 0.1, 0.08, 8, 'darkMetal', {
      pos: [-31.2, UPPER_Y + 0.1, -6.54],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    box([0.52, 0.42, 0.46], 'serviceCardboardBox', { pos: [-30.65, UPPER_Y + 0.46, -6.78] }),
    box([0.4, 0.34, 0.4], 'serviceCardboardBox', { pos: [-31.08, UPPER_Y + 0.42, -6.78] }),

    // -----------------------------------------------------------------------
    // 3. Dry Cleaning & Valet Office (south side of package room, local x = -31.8..-25.4)
    // -----------------------------------------------------------------------
    box([6.2, 0.98, 0.72], 'barclayTamoWood', { pos: [-28.6, UPPER_Y + 0.49, -11.35] }),
    box([6.32, 0.1, 0.84], 'barclayPlinth', { pos: [-28.6, UPPER_Y + 1.0, -11.35] }),
    // Glass-framed booth side mullions & overhead soffit valance
    box([0.22, 2.75, 2.25], 'barclayTamoWood', { pos: [-25.5, UPPER_Y + 1.375, -12.35] }),
    box([0.22, 2.75, 2.25], 'barclayTamoWood', { pos: [-31.7, UPPER_Y + 1.375, -12.35] }),
    box([6.42, 0.65, 2.28], 'barclayTamoWood', { pos: [-28.6, UPPER_Y + 3.05, -12.35] }),
    // Brass hanging garment conveyor rail & pressed suit bags behind counter
    plane(5.8, 2.15, 'dryCleanGarmentRack', { pos: [-28.6, UPPER_Y + 2.02, -13.28] }),
    // Counter register & ticket carousel prop
    box([0.42, 0.34, 0.34], 'castIron', { pos: [-27.4, UPPER_Y + 1.22, -11.35] }),
    box([0.32, 0.16, 0.08], 'fourSeasonsLobbyGlow', { pos: [-27.4, UPPER_Y + 1.34, -11.2] }),
    box([0.72, 0.12, 0.46], 'serviceCardboardBox', { pos: [-29.8, UPPER_Y + 1.11, -11.35] }),
    plane(
      4.2,
      0.58,
      {
        sign: {
          label: 'DRY CLEANING',
          bg: '#1b312f',
          fg: '#f4e3b8',
          subtitle: 'VALET · PRESSING',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-28.6, UPPER_Y + 3.05, -11.18] },
    ),

    // Door 3 frame (east wall of package room into rear hallway)
    box([0.46, 2.85, 0.2], 'garagePipeSteel', { pos: [DOOR3_X, UPPER_Y + 1.425, -9.9] }),
    box([0.46, 2.85, 0.2], 'garagePipeSteel', { pos: [DOOR3_X, UPPER_Y + 1.425, -7.1] }),
    box([0.48, 0.22, 3.0], 'garagePipeSteel', { pos: [DOOR3_X, UPPER_Y + 2.85, -8.5] }),
    plane(
      2.6,
      0.5,
      {
        sign: {
          label: 'PARKING GARAGE →',
          bg: '#21262c',
          fg: '#f5c74c',
          subtitle: 'BARCLAY TOWER · VESEY ST',
        },
      },
      { pos: [DOOR3_X + 0.24, UPPER_Y + 3.35, -8.5], rot: [0, Math.PI * 0.5, 0] },
    ),
  );
  colliders.push(
    collider(
      [pkgMidX, UPPER_Y * 0.5 - 0.25, pkgMidZ],
      [pkgW * 0.5 + 0.2, UPPER_Y * 0.5 + 0.25, pkgD * 0.5 + 0.2],
    ),
    collider([DOOR2_X, (CEIL_Y + UPPER_Y) * 0.5, -11.38], [0.22, (CEIL_Y - UPPER_Y) * 0.5, 2.25]),
    collider([DOOR2_X, (CEIL_Y + UPPER_Y) * 0.5, -6.12], [0.22, (CEIL_Y - UPPER_Y) * 0.5, 0.95]),
    collider([DOOR3_X, (CEIL_Y + UPPER_Y) * 0.5, -11.7], [0.22, (CEIL_Y - UPPER_Y) * 0.5, 1.9]),
    collider([DOOR3_X, (CEIL_Y + UPPER_Y) * 0.5, -6.2], [0.22, (CEIL_Y - UPPER_Y) * 0.5, 1.0]),
    collider(
      [pkgMidX, (CEIL_Y + UPPER_Y) * 0.5, -5.2],
      [pkgW * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
    collider(
      [pkgMidX, (CEIL_Y + UPPER_Y) * 0.5, -13.6],
      [pkgW * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
    // Desks, shelving, cart & dry cleaning counter colliders
    propCollider([-28.45, UPPER_Y + 0.55, -6.05], [1.38, 0.55, 0.48]),
    propCollider([-31.25, UPPER_Y + 1.35, -5.85], [1.18, 1.35, 0.38]),
    propCollider([-30.8, UPPER_Y + 0.55, -6.78], [0.62, 0.55, 0.36]),
    collider([-28.6, UPPER_Y + 0.55, -12.35], [3.2, 0.55, 1.25]),
  );
  lights.push(
    pointLight([-26.8, 3.85, -8.3], 0xfff0d6, 12, 18, 1.6),
    pointLight([-30.4, 3.85, -8.3], 0xfff0d6, 12, 18, 1.6),
    pointLight([-28.6, 3.6, -11.5], 0xffe0b2, 10, 14, 1.65),
  );
  halos.push(
    halo([-26.8, CEIL_Y - 0.22, -8.2], [2.2, 0.9], 0xe8f6ff, 0.22),
    halo([-30.6, CEIL_Y - 0.22, -8.2], [2.2, 0.9], 0xe8f6ff, 0.22),
    halo([-28.6, CEIL_Y - 0.22, -11.4], [2.0, 0.85], 0xffe4bc, 0.2),
  );

  // -------------------------------------------------------------------------
  // 4. Rear Service Hallway (local x = -36.8..-32.8, z = -10.1..-6.9)
  // -------------------------------------------------------------------------
  const hallMidX = (DOOR3_X + GARAGE_WEST_X) * 0.5;
  const hallLen = Math.abs(GARAGE_WEST_X - DOOR3_X);

  parts.push(
    box([hallLen + 0.4, UPPER_Y + 0.5, 3.4], 'garageFloor', {
      pos: [hallMidX, UPPER_Y * 0.5 - 0.25, -8.5],
      receiveShadow: true,
    }),
    box([hallLen + 0.3, CEIL_Y - UPPER_Y + 0.4, 0.34], 'garageWall', {
      pos: [hallMidX, (CEIL_Y + UPPER_Y) * 0.5, -6.95],
      receiveShadow: true,
    }),
    box([hallLen + 0.3, CEIL_Y - UPPER_Y + 0.4, 0.34], 'garageWall', {
      pos: [hallMidX, (CEIL_Y + UPPER_Y) * 0.5, -10.05],
      receiveShadow: true,
    }),
    box([hallLen + 0.4, 0.32, 3.45], 'garageCeiling', {
      pos: [hallMidX, CEIL_Y, -8.5],
      castShadow: false,
    }),
    box([2.4, 0.1, 0.32], 'garageFluorescentTube', {
      pos: [hallMidX, CEIL_Y - 0.18, -8.5],
      castShadow: false,
    }),
    // Yellow/black bumper stripe along lower walls & red fire-extinguisher cabinet
    box([hallLen - 0.2, 0.16, 0.08], 'garageHazardStripe', {
      pos: [hallMidX, UPPER_Y + 0.28, -7.14],
    }),
    box([hallLen - 0.2, 0.16, 0.08], 'garageHazardStripe', {
      pos: [hallMidX, UPPER_Y + 0.28, -9.86],
    }),
    box([0.46, 0.72, 0.18], 'garageFirePipeRed', { pos: [hallMidX, UPPER_Y + 1.38, -7.18] }),
    // Door frame into garage
    box([0.44, 2.85, 0.2], 'garagePipeSteel', { pos: [GARAGE_WEST_X, UPPER_Y + 1.425, -9.9] }),
    box([0.44, 2.85, 0.2], 'garagePipeSteel', { pos: [GARAGE_WEST_X, UPPER_Y + 1.425, -7.1] }),
    box([0.46, 0.22, 3.0], 'garagePipeSteel', { pos: [GARAGE_WEST_X, UPPER_Y + 2.85, -8.5] }),
    plane(
      2.4,
      0.46,
      {
        sign: {
          label: '← PACKAGE ROOM',
          bg: '#21262c',
          fg: '#f2dfb8',
          subtitle: '10 BARCLAY SERVICE LOBBY',
        },
      },
      { pos: [GARAGE_WEST_X - 0.24, UPPER_Y + 3.35, -8.5], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );
  colliders.push(
    collider(
      [hallMidX, UPPER_Y * 0.5 - 0.25, -8.5],
      [hallLen * 0.5 + 0.2, UPPER_Y * 0.5 + 0.25, 1.7],
    ),
    collider(
      [hallMidX, (CEIL_Y + UPPER_Y) * 0.5, -6.95],
      [hallLen * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
    collider(
      [hallMidX, (CEIL_Y + UPPER_Y) * 0.5, -10.05],
      [hallLen * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
  );
  lights.push(pointLight([hallMidX, 3.7, -8.5], 0xeaf4ff, 9, 13, 1.7));

  // -------------------------------------------------------------------------
  // 5. Barclay Tower Garage — Vesey St (local x = -46.8..-36.8, z = -19.2..-6.0)
  // -------------------------------------------------------------------------
  const gMidX = (GARAGE_WEST_X + GARAGE_EAST_X) * 0.5;
  const gMidZ = (GARAGE_NORTH_Z + GARAGE_SOUTH_Z) * 0.5;
  const gW = Math.abs(GARAGE_EAST_X - GARAGE_WEST_X);
  const gD = Math.abs(GARAGE_SOUTH_Z - GARAGE_NORTH_Z);

  parts.push(
    // Concrete parking deck (top flush at UPPER_Y = 0.64)
    box([gW + 0.4, UPPER_Y + 0.5, gD + 0.4], 'garageFloor', {
      pos: [gMidX, UPPER_Y * 0.5 - 0.25, gMidZ],
      receiveShadow: true,
    }),
    // West wall split around Rear Hallway opening (local z = -9.9..-7.1)
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 9.35], 'garageWall', {
      pos: [GARAGE_WEST_X, (CEIL_Y + UPPER_Y) * 0.5, -14.55],
      receiveShadow: true,
    }),
    box([0.36, CEIL_Y - UPPER_Y + 0.4, 1.15], 'garageWall', {
      pos: [GARAGE_WEST_X, (CEIL_Y + UPPER_Y) * 0.5, -6.55],
      receiveShadow: true,
    }),
    box([0.36, 1.2, 2.9], 'garageWall', {
      pos: [GARAGE_WEST_X, UPPER_Y + 3.45, -8.5],
    }),
    // East, north, south walls & concrete slab ceiling
    box([0.36, CEIL_Y - UPPER_Y + 0.4, gD + 0.4], 'garageWall', {
      pos: [GARAGE_EAST_X, (CEIL_Y + UPPER_Y) * 0.5, gMidZ],
      receiveShadow: true,
    }),
    box([gW + 0.4, CEIL_Y - UPPER_Y + 0.4, 0.36], 'garageWall', {
      pos: [gMidX, (CEIL_Y + UPPER_Y) * 0.5, GARAGE_NORTH_Z],
      receiveShadow: true,
    }),
    box([gW + 0.4, CEIL_Y - UPPER_Y + 0.4, 0.36], 'garageWall', {
      pos: [gMidX, (CEIL_Y + UPPER_Y) * 0.5, GARAGE_SOUTH_Z],
      receiveShadow: true,
    }),
    box([gW + 0.6, 0.32, gD + 0.6], 'garageCeiling', {
      pos: [gMidX, CEIL_Y, gMidZ],
      castShadow: false,
    }),
    // Hazard-banded concrete columns flanking the central drive lane
    box([0.62, CEIL_Y - UPPER_Y, 0.62], 'garageColumnP1', {
      pos: [-38.4, (CEIL_Y + UPPER_Y) * 0.5, -13.2],
    }),
    box([0.62, CEIL_Y - UPPER_Y, 0.62], 'garageColumnP1', {
      pos: [-45.2, (CEIL_Y + UPPER_Y) * 0.5, -13.2],
    }),
    // Painted yellow drive-lane borders flanking the central aisle toward the Vesey St gate
    box([0.12, 0.02, 5.2], 'roadPaintYellow', { pos: [-40.4, UPPER_Y + 0.01, -11.4] }),
    box([0.12, 0.02, 5.2], 'roadPaintYellow', { pos: [-43.2, UPPER_Y + 0.01, -11.4] }),
    // Overhead fire standpipe & industrial fluorescent/sodium lights
    box([gW - 0.8, 0.14, 0.14], 'garageFirePipeRed', { pos: [gMidX, CEIL_Y - 0.34, -7.2] }),
    box([3.4, 0.1, 0.42], 'garageFluorescentTube', {
      pos: [-41.8, CEIL_Y - 0.18, -10.5],
      castShadow: false,
    }),
    box([3.4, 0.1, 0.42], 'garageSodiumLight', {
      pos: [-41.8, CEIL_Y - 0.18, -16.2],
      castShadow: false,
    }),
    // Recessed roll-up steel garage gate facing Vesey St (south wall, local z = -19.2)
    box([5.9, 3.1, 0.18], 'garagePipeSteel', { pos: [-41.8, UPPER_Y + 1.55, -18.96] }),
    box([5.4, 2.75, 0.14], 'darkMetal', { pos: [-41.8, UPPER_Y + 1.375, -18.9] }),
    box([5.8, 0.24, 0.24], 'garageHazardStripe', { pos: [-41.8, UPPER_Y + 2.86, -18.8] }),
    plane(
      4.8,
      0.68,
      {
        sign: {
          label: 'BARCLAY GARAGE',
          bg: '#1c1f24',
          fg: '#f5c74c',
          subtitle: 'VESEY ST · 6\'-8"',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-41.8, UPPER_Y + 3.45, -18.92] },
    ),
    // Illuminated Vesey St exit directional arrow near rear hallway
    plane(
      2.6,
      0.48,
      {
        sign: {
          label: 'VESEY ST GARAGE',
          bg: '#1c1f24',
          fg: '#f5c74c',
          subtitle: 'VALET PARKING · 10 BARCLAY',
        },
      },
      { pos: [-41.8, UPPER_Y + 3.35, -6.24] },
    ),
  );
  // Horizontal rib slats on the inside of the Vesey St roll-up gate
  for (let ry = 0.5; ry <= 2.5; ry += 0.4) {
    parts.push(box([5.36, 0.06, 0.16], 'garagePipeSteel', { pos: [-41.8, UPPER_Y + ry, -18.88] }));
  }

  colliders.push(
    collider(
      [gMidX, UPPER_Y * 0.5 - 0.25, gMidZ],
      [gW * 0.5 + 0.2, UPPER_Y * 0.5 + 0.25, gD * 0.5 + 0.2],
    ),
    collider(
      [GARAGE_WEST_X, (CEIL_Y + UPPER_Y) * 0.5, -14.55],
      [0.22, (CEIL_Y - UPPER_Y) * 0.5, 4.7],
    ),
    collider(
      [GARAGE_WEST_X, (CEIL_Y + UPPER_Y) * 0.5, -6.55],
      [0.22, (CEIL_Y - UPPER_Y) * 0.5, 0.6],
    ),
    collider(
      [GARAGE_EAST_X, (CEIL_Y + UPPER_Y) * 0.5, gMidZ],
      [0.22, (CEIL_Y - UPPER_Y) * 0.5, gD * 0.5 + 0.2],
    ),
    collider(
      [gMidX, (CEIL_Y + UPPER_Y) * 0.5, GARAGE_NORTH_Z],
      [gW * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
    collider(
      [gMidX, (CEIL_Y + UPPER_Y) * 0.5, GARAGE_SOUTH_Z],
      [gW * 0.5 + 0.2, (CEIL_Y - UPPER_Y) * 0.5, 0.2],
    ),
    collider([-38.4, (CEIL_Y + UPPER_Y) * 0.5, -13.2], [0.35, (CEIL_Y - UPPER_Y) * 0.5, 0.35]),
    collider([-45.2, (CEIL_Y + UPPER_Y) * 0.5, -13.2], [0.35, (CEIL_Y - UPPER_Y) * 0.5, 0.35]),
  );

  // Two parked cars in south side bays (clear of the hallway sightline & central Vesey St drive lane)
  children.push(
    child(createGarageCarBlueprint('silverSedan'), [-44.6, UPPER_Y, -16.0], [0, Math.PI * 0.5, 0]),
    child(createGarageCarBlueprint('navySuv'), [-39.4, UPPER_Y, -16.0], [0, -Math.PI * 0.5, 0]),
  );

  lights.push(
    pointLight([-41.8, 3.85, -10.5], 0xe6f4ff, 14, 22, 1.55),
    pointLight([-41.8, 3.85, -16.2], 0xffcc80, 14, 22, 1.55),
  );
  halos.push(
    halo([-41.8, CEIL_Y - 0.22, -10.5], [2.4, 1.0], 0xe6f4ff, 0.24),
    halo([-41.8, CEIL_Y - 0.22, -16.2], [2.4, 1.0], 0xffca7a, 0.24),
  );

  return {
    name: 'Barclay_Service_Wing',
    parts,
    colliders,
    lights,
    halos,
    children,
  };
}
