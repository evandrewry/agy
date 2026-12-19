import {
  type Blueprint,
  box,
  child,
  collider,
  cylinder,
  type MeshPartSpec,
  PART_TAG,
  plane,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * 30 Park Place East Service Annex, Barclay St Parking Garage & Public Plaza East Wall
 * (`x in [7.0, 14.0]`, `z in [-37.2, -10.0]`):
 * - South section (`z in [-21.0, -10.0]`, height 11.6m): beige ashlar limestone facade with
 *   a hollowed 24 hr parking garage entrance & ramp throat on Barclay St (`x in [9.1, 13.3]`),
 *   proximity-lifting yellow-and-black boom gate arm, dual yellow bollards, recessed roll-up
 *   occlusion shutter, curb-cut ramp apron, upper geometric lattice ventilation grilles,
 *   vertical plaza stair glazing & climbing Boston ivy
 * - Middle & North section (`z in [-37.2, -21.0]`, height 10.8m): glazed/louvered lower plaza
 *   bays, double dark-steel parapet rails, 5 tall upper geometric vent grilles facing west, and
 *   Park Place northern parking driveway entrance
 */
export function createParkPlaceAnnexBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // =========================================================================
    // 1. SOUTH PARKING GARAGE ANNEX (hollow throat x in [9.1, 13.3], y in [0, 3.6], z in [-23.5, -10.0])
    // =========================================================================
    // West solid wall along plaza (z in [-21.0, -11.4] at 11.6m, z in [-23.5, -21.0] at 10.8m)
    box([2.1, 11.6, 9.6], 'fourSeasonsLimestone', {
      pos: [8.05, 5.8, -16.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([2.1, 10.8, 2.5], 'fourSeasonsLimestone', {
      pos: [8.05, 5.4, -22.25],
      castShadow: true,
      receiveShadow: true,
    }),
    // East solid wall adjoining Woolworth
    box([0.7, 11.6, 9.6], 'fourSeasonsLimestone', {
      pos: [13.65, 5.8, -16.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.7, 10.8, 2.5], 'fourSeasonsLimestone', {
      pos: [13.65, 5.4, -22.25],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper ceiling slab above driveway throat (y in [3.6, 11.6] south, [3.6, 10.8] north)
    box([4.2, 8.0, 9.6], 'fourSeasonsLimestone', {
      pos: [11.2, 7.6, -16.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.2, 7.2, 2.5], 'fourSeasonsLimestone', {
      pos: [11.2, 7.2, -22.25],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper ashlar facade above ground-floor Barclay garage portal (z in [-11.4, -10.0])
    box([7.0, 7.2, 1.4], 'fourSeasonsLimestone', {
      pos: [10.5, 8.0, -10.7],
      castShadow: true,
      receiveShadow: true,
    }),
    // Flanking ground-floor Barclay piers around the 4.2m garage entrance (x in [9.1, 13.3])
    box([2.1, 4.4, 1.4], 'fourSeasonsLimestone', {
      pos: [8.05, 2.2, -10.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.7, 4.4, 1.4], 'fourSeasonsLimestone', {
      pos: [13.65, 2.2, -10.7],
      castShadow: true,
      receiveShadow: true,
    }),
    // Honed granite plinth bases
    box([2.14, 1.45, 1.44], 'fourSeasonsGranite', { pos: [8.05, 0.725, -10.7] }),
    box([0.74, 1.45, 1.44], 'fourSeasonsGranite', { pos: [13.65, 0.725, -10.7] }),

    // Recessed Barclay Street Parking Garage Portal (x = 9.1..13.3, y = 0..3.6m)
    box([4.2, 3.6, 0.2], 'darkMetal', {
      pos: [11.2, 1.8, -11.35],
      tag: PART_TAG.woolworthGarageOcclusion,
    }),
    box([0.12, 3.6, 1.35], 'darkMetal', { pos: [9.16, 1.8, -10.68] }),
    box([0.12, 3.6, 1.35], 'darkMetal', { pos: [13.24, 1.8, -10.68] }),
    box([4.2, 0.55, 0.3], 'darkMetal', { pos: [11.2, 3.35, -10.18] }),
    box([4.0, 0.8, 1.4], 'fourSeasonsLimestone', { pos: [11.2, 4.0, -10.7] }),
    // Slim driveway threshold strip blending smoothly onto the descending garage ramp
    box([4.2, 0.12, 0.4], 'asphaltRoad', { pos: [11.2, 0.06, -10.15] }),
    box([4.3, 0.08, 2.6], 'graniteCurb', { pos: [11.2, 0.06, -8.55] }),
    box([3.6, 0.1, 0.16], 'plazaStepLight', { pos: [11.2, 3.05, -10.22] }),
    // Automated boom gate stanchion housing on west side of driveway
    box([0.36, 1.05, 0.36], 'roadPaintYellow', { pos: [9.38, 0.525, -10.45] }),
    box([0.4, 0.12, 0.4], 'darkMetal', { pos: [9.38, 1.08, -10.45] }),
    // Dual yellow safety bollards flanking garage apron + recessed service door
    cylinder(0.09, 0.1, 1.05, 6, 'roadPaintYellow', { pos: [8.95, 0.525, -9.8] }),
    cylinder(0.09, 0.1, 1.05, 6, 'roadPaintYellow', { pos: [13.45, 0.525, -9.8] }),
    box([1.15, 2.75, 0.14], 'darkMetal', { pos: [8.05, 1.375, -10.02] }),
    box([1.22, 0.14, 0.18], 'plazaSteelRod', { pos: [8.05, 2.8, -10.01] }),
    // Garage header sign + projecting vertical blade sign
    plane(
      3.2,
      0.64,
      {
        sign: {
          label: 'PARK',
          bg: '#1c1d21',
          fg: '#f0942b',
          subtitle: '24 HR GARAGE',
        },
      },
      { pos: [11.2, 4.1, -9.94] },
    ),
    box([0.14, 1.5, 0.48], 'darkMetal', { pos: [13.7, 3.35, -9.7] }),
    plane(
      0.42,
      1.35,
      {
        sign: {
          label: 'P',
          bg: '#1c1d21',
          fg: '#f0942b',
          subtitle: 'EXIT',
        },
      },
      { pos: [13.79, 3.35, -9.7], rot: [0, Math.PI * 0.5, 0] },
    ),

    // Projecting belt course, upper cornice & roof railing on South Garage Annex
    box([7.24, 0.42, 11.24], 'fourSeasonsLimestone', { pos: [10.5, 4.65, -15.5] }),
    box([7.28, 0.45, 11.28], 'fourSeasonsLimestone', { pos: [10.5, 11.4, -15.5] }),
    box([0.08, 0.08, 11.0], 'darkMetal', { pos: [7.04, 11.85, -15.5] }),
    box([7.0, 0.08, 0.08], 'darkMetal', { pos: [10.5, 11.85, -10.04] }),

    // Plaza-facing West Wall of South Annex: tall stair window bay, climbing Boston ivy & POPS plaque
    box([0.14, 7.6, 2.2], 'fourSeasonsGlass', { pos: [6.96, 5.4, -12.6] }),
    box([0.1, 7.2, 1.9], 'fourSeasonsLobbyGlow', { pos: [6.99, 5.4, -12.6] }),
    box([0.18, 7.6, 0.14], 'woolworthIvory', { pos: [6.94, 5.4, -11.5] }),
    box([0.18, 7.6, 0.14], 'woolworthIvory', { pos: [6.94, 5.4, -13.7] }),
    box([0.18, 0.14, 2.2], 'woolworthIvory', { pos: [6.94, 4.6, -12.6] }),
    box([0.18, 0.14, 2.2], 'woolworthIvory', { pos: [6.94, 7.2, -12.6] }),
    box([0.12, 8.2, 4.2], 'annexIvy', { pos: [6.96, 5.0, -16.8] }),
    box([0.12, 5.6, 1.4], 'annexIvy', { pos: [6.96, 3.6, -19.8] }),
    plane(
      1.25,
      0.85,
      {
        sign: {
          label: 'OPEN TO PUBLIC',
          bg: '#232426',
          fg: '#e3cca0',
          subtitle: '30 PARK PL · 24 HRS',
        },
      },
      { pos: [6.95, 2.15, -10.75], rot: [0, -Math.PI * 0.5, 0] },
    ),

    // =========================================================================
    // 2. MIDDLE & NORTH EAST PLAZA SCREEN WALL (z in [-37.2, -23.5], y = 0..10.8m)
    // =========================================================================
    box([7.0, 10.8, 13.7], 'fourSeasonsLimestone', {
      pos: [10.5, 5.4, -30.35],
      castShadow: true,
      receiveShadow: true,
    }),
    box([7.24, 0.38, 16.24], 'fourSeasonsLimestone', { pos: [10.5, 4.82, -29.1] }),
    box([7.28, 0.42, 16.28], 'fourSeasonsLimestone', { pos: [10.5, 10.65, -29.1] }),
    // Double horizontal dark-steel parapet rails at mid-ledge (y = 5.05..5.45)
    box([0.08, 0.08, 16.1], 'darkMetal', { pos: [6.92, 5.1, -29.1] }),
    box([0.08, 0.08, 16.1], 'darkMetal', { pos: [6.92, 5.45, -29.1] }),

    // Park Place North Driveway Portal (z = -37.2, mirroring real 1-bay Park Place garage entrance)
    box([3.4, 3.4, 0.2], 'darkMetal', { pos: [10.5, 1.7, -37.25] }),
    cylinder(0.09, 0.1, 1.05, 6, 'roadPaintYellow', { pos: [8.6, 0.525, -37.4] }),
    cylinder(0.09, 0.1, 1.05, 6, 'roadPaintYellow', { pos: [12.4, 0.525, -37.4] }),
    box([3.2, 4.4, 0.18], 'darkMetal', { pos: [10.5, 7.6, -37.25] }),
    box([3.1, 4.2, 0.12], 'barclayLattice', { pos: [10.5, 7.6, -37.3] }),
  ];

  // Two double-height geometric lattice ventilation grilles on South Garage Annex Barclay facade
  for (const vx of [8.75, 12.05]) {
    parts.push(
      box([2.25, 4.8, 0.18], 'darkMetal', { pos: [vx, 7.9, -9.97] }),
      box([2.1, 4.6, 0.12], 'barclayLattice', { pos: [vx, 7.9, -9.92] }),
      box([2.35, 0.16, 0.24], 'woolworthIvory', { pos: [vx, 5.45, -9.95] }),
      box([2.35, 0.16, 0.24], 'woolworthIvory', { pos: [vx, 10.35, -9.95] }),
    );
  }

  // 5 glazed/louvered lower plaza bays + 5 tall upper vent grilles facing West into Middle & North Thirds
  for (const vz of [-22.8, -25.8, -28.8, -31.8, -34.8]) {
    parts.push(
      box([0.16, 3.6, 2.25], 'fourSeasonsLobbyGlow', { pos: [6.98, 2.55, vz] }),
      box([0.12, 3.5, 2.15], 'fourSeasonsGlass', { pos: [6.95, 2.55, vz] }),
      box([0.18, 0.14, 2.25], 'woolworthDarkBronze', { pos: [6.93, 3.55, vz] }),
      box([0.18, 3.6, 0.1], 'woolworthDarkBronze', { pos: [6.93, 2.55, vz] }),
      box([0.16, 4.2, 2.25], 'darkMetal', { pos: [6.97, 7.75, vz] }),
      box([0.12, 4.0, 2.1], 'barclayLattice', { pos: [6.93, 7.75, vz] }),
      box([0.12, 2.4, 0.55], 'annexIvy', { pos: [6.96, 1.9, vz + 1.35] }),
    );
  }

  // Animated proximity-lifting parking boom gate arm extending +X from west stanchion
  const gateArmParts: MeshPartSpec[] = [
    box([0.28, 0.14, 0.14], 'darkMetal', { pos: [0.06, 0, 0] }),
  ];
  for (let i = 0; i < 7; i += 1) {
    gateArmParts.push(
      box([0.48, 0.09, 0.07], i % 2 === 0 ? 'roadPaintYellow' : 'darkMetal', {
        pos: [0.42 + i * 0.48, 0, 0],
      }),
    );
  }
  gateArmParts.push(box([0.14, 0.11, 0.1], 'carTaillight', { pos: [3.56, 0, 0] }));
  const gateArm: Blueprint = {
    name: 'Woolworth_Garage_Gate_Arm',
    parts: gateArmParts,
  };

  return {
    name: 'Park_Place_Annex',
    parts,
    colliders: [
      // Split around hollowed driveway throat (x in [9.1, 13.3], y in [0, 3.6], z in [-23.5, -10.0])
      collider([8.05, 6.0, -16.75], [1.05, 6.0, 6.75]),
      collider([13.65, 6.0, -16.75], [0.35, 6.0, 6.75]),
      collider([11.2, 7.8, -16.75], [2.1, 4.2, 6.75]),
      collider([10.5, 6.0, -30.35], [3.5, 6.0, 6.85]),
      propCollider([9.38, 0.58, -10.45], [0.2, 0.58, 0.2]),
      propCollider([8.95, 0.53, -9.8], [0.12, 0.53, 0.12]),
      propCollider([13.45, 0.53, -9.8], [0.12, 0.53, 0.12]),
      propCollider([8.6, 0.53, -37.4], [0.12, 0.53, 0.12]),
      propCollider([12.4, 0.53, -37.4], [0.12, 0.53, 0.12]),
    ],
    children: [
      child(gateArm, [9.38, 0.92, -10.45], undefined, undefined, PART_TAG.woolworthGarageGateArm),
    ],
  };
}
