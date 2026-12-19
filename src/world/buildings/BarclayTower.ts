import {
  type Blueprint,
  box,
  child,
  collider,
  cylinder,
  type MeshPartSpec,
  PART_TAG,
  plane,
  pointLight,
  propCollider,
} from '@/world/core/Blueprint';
import { createLanternChandelierBlueprint } from '@/world/prefabs/LanternChandelier';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';

/**
 * 10 Barclay Street (Barclay Tower):
 * 3-story limestone colonnade, cast-bronze lattice frieze, 3 lanterns,
 * revolving entrance + "10" plaque, teal mosaic alcove fountain, and 56-story tower.
 */
export function createBarclayTowerBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([26.8, 0.04, 4.4], 'barclayColonnadeFloor', {
      pos: [0, 0.165, 11.9],
      receiveShadow: true,
    }),
  ];
  const colliders = [];

  // Six fluted colonnade piers on speckled dark granite plinths
  for (const pxPos of [-12.6, -8.2, -3.8, 3.8, 8.2, 12.6]) {
    parts.push(
      box([1.48, 1.24, 1.38], 'barclayPlinth', {
        pos: [pxPos, 0.78, 10.35],
        castShadow: true,
        receiveShadow: true,
      }),
      box([1.26, 7.42, 1.16], 'barclayLimestone', {
        pos: [pxPos, 5.11, 10.35],
        castShadow: true,
        receiveShadow: true,
      }),
      box([1.44, 0.4, 1.32], 'barclayLimestone', { pos: [pxPos, 8.66, 10.35] }),
    );
    for (const fx of [-0.36, -0.12, 0.12, 0.36]) {
      parts.push(box([0.11, 7.1, 0.08], 'barclayLimestone', { pos: [pxPos + fx, 5.05, 9.75] }));
    }
    colliders.push(collider([pxPos, 4.4, 10.35], [0.74, 4.4, 0.69]));
  }

  // Transom bronze lattice frieze, entablature & coffered ceiling (extends to z = 38.8 to enclose lobby)
  parts.push(
    plane(25.6, 1.9, 'barclayLattice', { pos: [0, 7.85, 10.65] }),
    box([38.0, 1.85, 29.1], 'barclayLimestone', {
      pos: [0, 9.72, 24.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([38.5, 0.36, 1.1], 'barclayLimestone', { pos: [0, 10.48, 9.65] }),
    box([26.6, 0.2, 4.3], 'barclayCoffer', { pos: [0, 8.75, 12.15] }),
  );
  for (const bx of [-10.4, -6.0, -1.9, 1.9, 6.0, 10.4]) {
    parts.push(box([0.45, 0.24, 4.2], 'barclayLimestone', { pos: [bx, 8.62, 12.15] }));
  }

  // Back storefront wall, vestibule backdrop, brushed gold "10" plaque, and swing doors
  parts.push(
    box([26.8, 1.6, 0.5], 'barclayBronze', { pos: [0, 4.1, 14.05] }),
    box([26.4, 3.8, 0.25], 'barclayDrapery', { pos: [0, 6.8, 14.18] }),
  );
  for (let mx = -12.0; mx <= 12.0; mx += 2.4) {
    parts.push(box([0.14, 3.8, 0.3], 'barclayBronze', { pos: [mx, 6.8, 14.12] }));
  }
  parts.push(
    // Permanent outer side-window glow backing beyond lobby width (x in [-13.2,-10.3] and [10.3,13.2])
    box([3.0, 3.6, 0.4], 'barclayLobbyGlow', { pos: [-11.75, 1.96, 14.55] }),
    box([3.0, 3.6, 0.4], 'barclayLobbyGlow', { pos: [11.75, 1.96, 14.55] }),
    // Center fake lobby backing & desk hidden once the real lobby interior streams in
    box([20.6, 3.6, 0.4], 'barclayLobbyGlow', {
      pos: [0, 1.96, 15.8],
      tag: PART_TAG.barclayOcclusion,
    }),
    box([4.2, 1.15, 0.9], 'barclayLobbyDesk', {
      pos: [0, 0.74, 15.15],
      tag: PART_TAG.barclayOcclusion,
    }),
    // Slim bronze vestibule side cheeks bridging revolving door drum to interior opening
    box([0.16, 3.2, 0.55], 'barclayBronze', { pos: [-1.48, 1.6, 14.08] }),
    box([0.16, 3.2, 0.55], 'barclayBronze', { pos: [1.48, 1.6, 14.08] }),
    plane(1.25, 1.25, 'barclayAddressTen', { pos: [0, 3.88, 13.72], rot: [0, Math.PI, 0] }),
  );
  for (const dx of [-2.45, 2.45]) {
    parts.push(
      box([1.55, 2.85, 0.16], 'barclayGlass', { pos: [dx, 1.6, 13.98] }),
      box([0.14, 3.0, 0.22], 'barclayBronze', {
        pos: [dx + (dx < 0 ? -0.82 : 0.82), 1.65, 13.96],
      }),
      box([0.95, 0.08, 0.12], 'barclayBrass', { pos: [dx, 1.25, 13.86] }),
    );
  }
  for (const sx of [-8.2, 8.2]) {
    parts.push(box([8.8, 3.2, 0.12], 'barclayGlass', { pos: [sx, 1.8, 14.0] }));
  }
  // Storefront colliders split around the central revolving door portal (x in [-1.5, +1.5], y in [0, 3.2])
  colliders.push(
    collider([-7.45, 3.5, 14.35], [5.95, 3.5, 0.45]),
    collider([7.45, 3.5, 14.35], [5.95, 3.5, 0.45]),
    collider([0, 6.0, 14.35], [1.6, 2.8, 0.45]),
  );

  // West colonnade end wall + teal mosaic water fountain alcove, and east end wall
  parts.push(
    box([0.8, 8.8, 4.4], 'barclayLimestone', {
      pos: [-13.3, 4.4, 12.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.16, 2.35, 1.8], 'barclayMosaic', { pos: [-12.86, 1.88, 12.1] }),
    cylinder(0.68, 0.48, 0.56, 8, 'barclayBronze', { pos: [-12.48, 0.52, 12.1] }),
    cylinder(0.38, 0.22, 0.22, 8, 'barclayBronze', { pos: [-12.64, 1.55, 12.1] }),
    cylinder(0.58, 0.58, 0.06, 10, 'barclayWater', {
      pos: [-12.48, 0.79, 12.1],
      tag: PART_TAG.water,
    }),
    box([0.8, 8.8, 4.4], 'barclayLimestone', {
      pos: [13.3, 4.4, 12.1],
      castShadow: true,
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([-13.3, 4.4, 12.1], [0.55, 4.4, 2.2]),
    collider([13.3, 4.4, 12.1], [0.55, 4.4, 2.2]),
    propCollider([-12.48, 0.85, 12.1], [0.65, 0.85, 0.68]),
  );

  // Podium side wings & rear enclosure wall (extends to z = 38.8 to enclose full lobby & left elevator hall)
  parts.push(
    // West podium wing (solid)
    box([5.8, 8.8, 28.6], 'barclayLimestone', {
      pos: [-16.1, 4.4, 24.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([5.9, 1.24, 28.7], 'barclayPlinth', { pos: [-16.1, 0.78, 24.5] }),
    box([3.8, 6.2, 0.25], 'barclayGlass', { pos: [-16.1, 3.8, 10.16] }),
    // Front east podium wing (keeps Barclay St facade identical; hollows pocket at z = 31.0..38.8 for elevator hall)
    box([5.8, 8.8, 20.8], 'barclayLimestone', {
      pos: [16.1, 4.4, 20.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([5.9, 1.24, 20.9], 'barclayPlinth', { pos: [16.1, 0.78, 20.6] }),
    box([3.8, 6.2, 0.25], 'barclayGlass', { pos: [16.1, 3.8, 10.16] }),
    // Outer east shell wall along 225 Broadway (x = 18.2..19.0) enclosing the elevator hallway pocket
    box([0.8, 8.8, 7.8], 'barclayLimestone', {
      pos: [18.6, 4.4, 34.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.9, 1.24, 7.9], 'barclayPlinth', { pos: [18.6, 0.78, 34.9] }),
    // Rear enclosure wall spanning full podium width including the east elevator hall pocket
    box([32.4, 8.8, 0.4], 'barclayLimestone', {
      pos: [2.8, 4.4, 38.6],
      castShadow: true,
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([-16.1, 4.4, 24.5], [2.95, 4.4, 14.35]),
    collider([16.1, 4.4, 20.6], [2.95, 4.4, 10.45]),
    collider([18.6, 4.4, 34.9], [0.45, 4.4, 3.95]),
    collider([2.8, 4.4, 38.6], [16.2, 4.4, 0.45]),
  );

  // 56-story tower shaft, bay columns, pilasters, miter corners & crown setbacks
  parts.push(
    box([37.4, 108.0, 19.8], 'barclayShaftLower', {
      pos: [0, 64.6, 20.3],
      castShadow: true,
      receiveShadow: true,
    }),
  );
  for (const bx of [-13.6, -6.8, 0, 6.8, 13.6]) {
    parts.push(
      cylinder(1.5, 1.5, 107.0, 4, 'barclayShaftBay', {
        pos: [bx, 64.2, 10.2],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pxPos of [-17.2, -10.2, -3.4, 3.4, 10.2, 17.2]) {
    parts.push(box([0.95, 108.0, 0.7], 'barclayLimestone', { pos: [pxPos, 64.6, 10.25] }));
  }
  for (const cx of [-18.4, 18.4]) {
    parts.push(box([1.3, 107.5, 1.3], 'barclayMiterGlass', { pos: [cx, 64.4, 10.65] }));
  }
  parts.push(
    box([30.0, 36.0, 15.6], 'barclayShaftSetback1', { pos: [0, 136.6, 20.6] }),
    box([38.0, 1.1, 20.4], 'barclayLimestone', { pos: [0, 118.9, 20.3] }),
    box([22.0, 22.0, 12.6], 'barclayShaftSetback2', { pos: [0, 165.6, 20.8] }),
  );
  for (const fx of [-8.0, -4.0, 0, 4.0, 8.0]) {
    parts.push(box([0.75, 22.8, 0.8], 'barclayLimestone', { pos: [fx, 166.0, 14.35] }));
  }
  parts.push(box([14.5, 9.0, 9.5], 'barclayPenthouse', { pos: [0, 181.1, 20.8] }));

  const lantern = createLanternChandelierBlueprint();
  const revolvingDoor = createRevolvingDoorBlueprint(PART_TAG.barclayRevolvingRotor);

  return {
    name: '10_Barclay_Tower',
    parts,
    colliders,
    lights: [pointLight([0, 5.1, 12.2], 0xffcb80, 15, 22, 1.35)],
    children: [
      child(lantern, [-6.0, 0, 12.1]),
      child(lantern, [0, 0, 12.1]),
      child(lantern, [6.0, 0, 12.1]),
      child(revolvingDoor, [0, 0.16, 13.75]),
    ],
  };
}
