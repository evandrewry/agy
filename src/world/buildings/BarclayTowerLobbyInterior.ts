import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  halo,
  type MeshPartSpec,
  plane,
  pointLight,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createConciergeDeskBlueprint,
  createElevatorDoorBayBlueprint,
  createInteriorChandelierBlueprint,
  createLobbyArmchairBlueprint,
} from '@/world/prefabs/InteriorFurniture';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';

/**
 * 10 Barclay Street (Barclay Tower) First-Floor Lobby:
 * Aquamarina marble floor with mosaic border, French chiseled limestone walls & cornices,
 * stepped cream barrel-vaulted ceiling, Japanese Tamo & Teak 24-hour concierge desk,
 * tranquil lounge seating area, and brass-framed residential elevator bank.
 */
export function createBarclayTowerLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Aquamarina marble floor (y = 0)
  parts.push(
    box([20.0, 0.5, 24.0], 'barclayAquamarinaFloor', {
      pos: [0, -0.25, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([0, -0.25, 0], [10.0, 0.25, 12.0]));

  // Perimeter French chiseled limestone walls + dark granite base trim
  parts.push(
    box([20.6, 8.8, 0.6], 'barclayChiseledLimestone', {
      pos: [0, 4.4, -12.1],
      receiveShadow: true,
    }),
    box([20.6, 8.8, 0.6], 'barclayChiseledLimestone', { pos: [0, 4.4, 12.1], receiveShadow: true }),
    box([0.6, 8.8, 24.6], 'barclayChiseledLimestone', {
      pos: [-10.1, 4.4, 0],
      receiveShadow: true,
    }),
    box([0.6, 8.8, 24.6], 'barclayChiseledLimestone', { pos: [10.1, 4.4, 0], receiveShadow: true }),
    box([19.8, 0.48, 0.2], 'barclayPlinth', { pos: [0, 0.24, -11.75] }),
    box([0.2, 0.48, 23.8], 'barclayPlinth', { pos: [-9.75, 0.24, 0] }),
    box([0.2, 0.48, 23.8], 'barclayPlinth', { pos: [9.75, 0.24, 0] }),
  );
  colliders.push(
    collider([0, 4.4, -12.1], [10.3, 4.4, 0.35]),
    collider([0, 4.4, 12.1], [10.3, 4.4, 0.35]),
    collider([-10.1, 4.4, 0], [0.35, 4.4, 12.3]),
    collider([10.1, 4.4, 0], [0.35, 4.4, 12.3]),
  );

  // French limestone pilasters & crown cornices along east/west walls
  for (const pz of [-8.0, -3.0, 2.0, 7.0]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.45, 6.2, 0.72], 'barclayChiseledLimestone', {
          pos: [side * 9.58, 3.3, pz],
        }),
        box([0.52, 0.32, 0.85], 'barclayBrass', { pos: [side * 9.56, 6.42, pz] }),
      );
    }
  }
  parts.push(
    box([0.5, 0.45, 23.6], 'barclayChiseledLimestone', { pos: [-9.55, 6.65, 0] }),
    box([0.5, 0.45, 23.6], 'barclayChiseledLimestone', { pos: [9.55, 6.65, 0] }),
    box([19.6, 0.45, 0.5], 'barclayChiseledLimestone', { pos: [0, 6.65, -11.55] }),
  );

  // Stepped cream barrel-vaulted ceiling with recessed warm cove lighting (castShadow: false)
  parts.push(
    box([3.6, 0.4, 24.0], 'barclayVaultPlaster', { pos: [-8.2, 6.9, 0], castShadow: false }),
    box([3.6, 0.4, 24.0], 'barclayVaultPlaster', { pos: [8.2, 6.9, 0], castShadow: false }),
    box([3.4, 0.35, 24.0], 'barclayVaultPlaster', {
      pos: [-5.3, 7.75, 0],
      rot: [0, 0, 0.48],
      castShadow: false,
    }),
    box([3.4, 0.35, 24.0], 'barclayVaultPlaster', {
      pos: [5.3, 7.75, 0],
      rot: [0, 0, -0.48],
      castShadow: false,
    }),
    box([7.8, 0.4, 24.0], 'barclayVaultPlaster', { pos: [0, 8.55, 0], castShadow: false }),
    // Warm cove strips along vault ledges
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [-6.5, 6.98, 0], castShadow: false }),
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [6.5, 6.98, 0], castShadow: false }),
  );

  // West side: 24-hour Japanese Tamo & Teak Concierge Desk + wood feature wall
  const conciergeDesk = createConciergeDeskBlueprint(
    'barclayTamoWood',
    'barclayLimestone',
    'barclayBrass',
  );
  children.push(child(conciergeDesk, [-5.6, 0, 0.5], [0, Math.PI * 0.5, 0]));
  parts.push(
    box([0.22, 4.6, 7.6], 'barclayTamoWood', { pos: [-9.68, 2.8, 0.5] }),
    plane(
      3.4,
      0.7,
      {
        sign: {
          label: '10 BARCLAY',
          bg: '#241a12',
          fg: '#e6caa0',
          subtitle: 'CONCIERGE · 24 HR',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-9.52, 4.35, 0.5], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // East side: Tranquil Japanese Tamo & Teak lounge seating area (center corridor clear)
  const armchair = createLobbyArmchairBlueprint('barclayLoungeUpholstery', 'barclayTamoWood');
  children.push(
    child(armchair, [5.6, 0, -0.8], [0, -Math.PI * 0.18, 0]),
    child(armchair, [5.6, 0, 3.8], [0, -Math.PI * 0.82, 0]),
    child(armchair, [7.6, 0, 1.5], [0, -Math.PI * 0.5, 0]),
  );
  parts.push(
    // Wood feature wall behind seating lounge
    box([0.22, 4.6, 7.6], 'barclayTamoWood', { pos: [9.68, 2.8, 1.5] }),
    // Low stone & teak coffee table
    box([1.8, 0.12, 1.15], 'barclayChiseledLimestone', { pos: [5.5, 0.48, 1.5] }),
    box([1.5, 0.42, 0.9], 'barclayTamoWood', { pos: [5.5, 0.21, 1.5] }),
    // Warm architectural floor lamp next to lounge
    cylinder(0.18, 0.22, 0.08, 8, 'barclayBrass', { pos: [7.6, 0.04, -0.8] }),
    cylinder(0.03, 0.03, 1.65, 6, 'barclayBrass', { pos: [7.6, 0.88, -0.8] }),
    cylinder(0.28, 0.34, 0.38, 8, 'lampBulb', { pos: [7.6, 1.72, -0.8] }),
  );
  colliders.push(collider([5.5, 0.3, 1.5], [0.92, 0.3, 0.6]));

  // North rear wall: 4 brass-framed residential elevator portals
  const elevatorBay = createElevatorDoorBayBlueprint('woolworthElevatorBronze', 'barclayBrass');
  for (const ex of [-5.4, -1.8, 1.8, 5.4]) {
    children.push(child(elevatorBay, [ex, 0, -11.68]));
  }
  parts.push(
    box([15.2, 0.42, 0.4], 'barclayTamoWood', { pos: [0, 3.85, -11.65] }),
    plane(
      5.0,
      0.9,
      {
        sign: {
          label: '10 BARCLAY STREET',
          bg: '#181410',
          fg: '#f2d9a0',
          subtitle: 'RESIDENCES',
        },
      },
      { pos: [0, 5.15, -11.65] },
    ),
  );

  // South exit: Revolving bronze vestibule & dusk-lit colonnade glass
  const revolvingDoor = createRevolvingDoorBlueprint();
  children.push(child(revolvingDoor, [0, 0, 11.1]));
  parts.push(
    box([7.2, 4.0, 0.2], 'barclayGlass', { pos: [0, 2.0, 11.68] }),
    box([7.8, 0.32, 0.55], 'barclayBrass', { pos: [0, 4.05, 11.55] }),
    plane(
      3.6,
      0.7,
      {
        sign: {
          label: 'BARCLAY ST EXIT',
          bg: '#1c1813',
          fg: '#ebd09a',
          subtitle: 'PRESS E TO RETURN',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 4.75, 11.58], rot: [0, Math.PI, 0] },
    ),
  );

  // Hanging Barclay lantern chandeliers
  const chandelier = createInteriorChandelierBlueprint('barclayBrass', 'barclayLanternGlow', 11);
  for (const cz of [5.5, -3.5]) {
    children.push(child(chandelier, [0, 6.2, cz]));
  }

  return {
    name: 'Barclay_Tower_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([-5.6, 3.4, 0.5], 0xffd594, 9, 18, 1.8),
      pointLight([5.6, 3.4, 1.5], 0xffd594, 9, 18, 1.8),
      pointLight([0, 4.4, -7.8], 0xffe0ad, 9, 18, 1.8),
    ],
    halos: [halo([7.6, 1.75, -0.8], [1.6, 1.3], 0xffd082, 0.28)],
    children,
  };
}
