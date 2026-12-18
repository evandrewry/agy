import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  dodecahedron,
  halo,
  type MeshPartSpec,
  plane,
  pointLight,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createConciergeDeskBlueprint,
  createInteriorChandelierBlueprint,
  createLobbyArmchairBlueprint,
} from '@/world/prefabs/InteriorFurniture';

/**
 * Four Seasons Hotel New York Downtown (27 Barclay St) First-Floor Lobby:
 * Yabu Pushelberg inspired honed travertine floor, bookmatched "tidal wave" marble walls,
 * tall vertical bronze fins, illuminated Gilded Books gallery, crimson CUT portal,
 * sculptural suspended dark-oak & bronze staircase leading to a mezzanine overlook.
 */
export function createFourSeasonsLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Honed warm travertine slab floor (y = 0)
  parts.push(
    box([24.0, 0.5, 26.0], 'fourSeasonsTravertineFloor', {
      pos: [0, -0.25, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([0, -0.25, 0], [12.0, 0.25, 13.0]));

  // Perimeter bookmatched tidal wave marble walls
  parts.push(
    box([24.6, 9.6, 0.6], 'fourSeasonsTidalMarble', { pos: [0, 4.8, -13.1], receiveShadow: true }),
    box([24.6, 9.6, 0.6], 'fourSeasonsTidalMarble', { pos: [0, 4.8, 13.1], receiveShadow: true }),
    box([0.6, 9.6, 26.6], 'fourSeasonsTidalMarble', { pos: [-12.1, 4.8, 0], receiveShadow: true }),
    box([0.6, 9.6, 26.6], 'fourSeasonsTidalMarble', { pos: [12.1, 4.8, 0], receiveShadow: true }),
  );
  colliders.push(
    collider([0, 4.8, -13.1], [12.3, 4.8, 0.35]),
    collider([0, 4.8, 13.1], [12.3, 4.8, 0.35]),
    collider([-12.1, 4.8, 0], [0.35, 4.8, 13.3]),
    collider([12.1, 4.8, 0], [0.35, 4.8, 13.3]),
  );

  // Atrium ceiling with recessed warm bronze cove bands (castShadow: false)
  parts.push(
    box([24.2, 0.45, 26.2], 'fourSeasonsDarkOak', { pos: [0, 9.45, 0], castShadow: false }),
    box([18.4, 0.22, 20.4], 'barclayVaultPlaster', { pos: [0, 9.15, 0], castShadow: false }),
    box([18.6, 0.14, 0.24], 'lampBulb', { pos: [0, 9.04, -10.2], castShadow: false }),
    box([18.6, 0.14, 0.24], 'lampBulb', { pos: [0, 9.04, 10.2], castShadow: false }),
    box([0.24, 0.14, 20.4], 'lampBulb', { pos: [-9.2, 9.04, 0], castShadow: false }),
    box([0.24, 0.14, 20.4], 'lampBulb', { pos: [9.2, 9.04, 0], castShadow: false }),
  );

  // Tall vertical architectural bronze screen fins along feature walls
  for (let z = -9.6; z <= 9.6; z += 1.6) {
    parts.push(box([0.14, 8.8, 0.12], 'fourSeasonsBronzeScreen', { pos: [-11.65, 4.4, z] }));
  }
  for (let z = -9.6; z <= 1.2; z += 1.6) {
    parts.push(box([0.14, 8.8, 0.12], 'fourSeasonsBronzeScreen', { pos: [11.65, 4.4, z] }));
  }

  // West side: Monolithic dark-oak & travertine reception desk + backlit tidal marble panel
  const desk = createConciergeDeskBlueprint(
    'fourSeasonsDarkOak',
    'fourSeasonsTidalMarble',
    'fourSeasonsBronzeScreen',
  );
  children.push(child(desk, [-6.8, 0, -1.5], [0, Math.PI * 0.5, 0]));
  parts.push(
    box([0.16, 4.8, 7.2], 'lampBulb', { pos: [-11.72, 3.0, -1.5] }),
    box([0.28, 4.4, 6.8], 'fourSeasonsTidalMarble', { pos: [-11.55, 3.0, -1.5] }),
  );

  // East wall: Illuminated Gilded Books gallery display vitrine
  parts.push(
    box([0.55, 4.0, 6.8], 'fourSeasonsDarkOak', { pos: [11.45, 2.35, -2.0] }),
    box([0.18, 3.55, 6.2], 'fourSeasonsGildedBooks', { pos: [11.18, 2.35, -2.0] }),
    box([0.62, 0.16, 6.9], 'fourSeasonsBronzeScreen', { pos: [11.42, 4.4, -2.0] }),
    box([0.62, 0.16, 6.9], 'fourSeasonsBronzeScreen', { pos: [11.42, 0.35, -2.0] }),
  );

  // East side: Crimson-accented CUT by Wolfgang Puck restaurant alcove
  parts.push(
    box([0.45, 4.4, 4.2], 'fourSeasonsCutRed', { pos: [11.58, 2.2, 5.2] }),
    box([0.55, 4.6, 0.25], 'fourSeasonsBronzeScreen', { pos: [11.52, 2.3, 3.1] }),
    box([0.55, 4.6, 0.25], 'fourSeasonsBronzeScreen', { pos: [11.52, 2.3, 7.3] }),
    box([0.55, 0.28, 4.45], 'fourSeasonsBronzeScreen', { pos: [11.52, 4.5, 5.2] }),
    plane(
      2.9,
      0.78,
      {
        sign: {
          label: 'CUT',
          bg: '#5e141e',
          fg: '#f2dec0',
          subtitle: 'BY WOLFGANG PUCK',
        },
      },
      { pos: [11.38, 5.15, 5.2], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  // Velvet lounge seating around low travertine table with floral vessel
  const armchair = createLobbyArmchairBlueprint('fourSeasonsVelvet', 'fourSeasonsDarkOak');
  children.push(
    child(armchair, [5.6, 0, -0.4], [0, -Math.PI * 0.14, 0]),
    child(armchair, [5.6, 0, 4.4], [0, -Math.PI * 0.86, 0]),
    child(armchair, [7.9, 0, 2.0], [0, -Math.PI * 0.5, 0]),
  );
  parts.push(
    box([1.95, 0.14, 1.35], 'fourSeasonsTravertineFloor', { pos: [5.6, 0.44, 2.0] }),
    box([1.5, 0.36, 0.96], 'fourSeasonsDarkOak', { pos: [5.6, 0.18, 2.0] }),
    cylinder(0.16, 0.12, 0.34, 8, 'fourSeasonsBronzeScreen', { pos: [5.6, 0.68, 2.0] }),
    dodecahedron(0.28, 'treeTuftOlive', { pos: [5.6, 0.98, 2.0] }),
  );
  colliders.push(collider([5.6, 0.35, 2.0], [0.98, 0.35, 0.68]));

  // Walkable sculptural suspended dark-oak & bronze staircase (14 risers of 0.228m -> y = 3.2m)
  const stairSteps = 14;
  const stepRise = 3.2 / stairSteps;
  const stepDepth = 0.4;
  const stairWidth = 6.2;
  for (let i = 0; i < stairSteps; i += 1) {
    const topY = (i + 1) * stepRise;
    const zCenter = -5.0 - i * stepDepth;
    parts.push(
      box([stairWidth, 0.12, stepDepth + 0.05], 'fourSeasonsDarkOak', {
        pos: [0, topY - 0.06, zCenter],
        receiveShadow: true,
      }),
      // Solid thin bronze underside riser fascia for sculptural floating read
      box([stairWidth * 0.96, 0.06, 0.08], 'fourSeasonsBronzeScreen', {
        pos: [0, topY - 0.13, zCenter + stepDepth * 0.45],
      }),
    );
    colliders.push(
      collider([0, topY * 0.5, zCenter], [stairWidth * 0.5, topY * 0.5, stepDepth * 0.5]),
    );
  }
  // Thin vertical suspension rods framing the floating staircase
  for (const side of [-1, 1] as const) {
    for (const rz of [-5.8, -7.8, -9.8]) {
      parts.push(
        cylinder(0.035, 0.035, 6.2, 6, 'fourSeasonsBronzeScreen', {
          pos: [side * 3.18, 5.9, rz],
        }),
      );
    }
    parts.push(
      box([0.14, 0.95, 6.4], 'fourSeasonsBronzeScreen', {
        pos: [side * 3.18, 2.15, -7.6],
        rot: [0.51, 0, 0],
      }),
    );
    colliders.push(collider([side * 3.18, 2.0, -7.6], [0.16, 2.0, 2.85]));
  }

  // Sleek mezzanine overlook balcony (y = 3.2m, z = -10.4..-12.8)
  parts.push(
    box([23.6, 0.34, 2.5], 'fourSeasonsDarkOak', { pos: [0, 3.03, -11.6], receiveShadow: true }),
    box([8.4, 1.0, 0.08], 'barclayGlass', { pos: [-7.4, 3.7, -10.4] }),
    box([8.4, 0.08, 0.14], 'fourSeasonsBronzeScreen', { pos: [-7.4, 4.22, -10.4] }),
    box([8.4, 1.0, 0.08], 'barclayGlass', { pos: [7.4, 3.7, -10.4] }),
    box([8.4, 0.08, 0.14], 'fourSeasonsBronzeScreen', { pos: [7.4, 4.22, -10.4] }),
  );
  colliders.push(
    collider([0, 3.03, -11.6], [11.8, 0.17, 1.25]),
    collider([-7.4, 3.75, -10.4], [4.2, 0.55, 0.12]),
    collider([7.4, 3.75, -10.4], [4.2, 0.55, 0.12]),
  );

  // 27 Barclay St exit doors at z = +12.4
  parts.push(
    box([7.6, 4.1, 0.22], 'barclayGlass', { pos: [0, 2.05, 12.68] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [-3.8, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [-1.25, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [1.25, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [3.8, 2.075, 12.6] }),
    box([8.0, 0.34, 0.48], 'fourSeasonsBronzeScreen', { pos: [0, 4.22, 12.56] }),
    plane(
      4.2,
      0.82,
      {
        sign: {
          label: 'FOUR SEASONS',
          bg: '#201c18',
          fg: '#e3cca0',
          subtitle: 'PRESS E · 27 BARCLAY ST',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 4.95, 12.58], rot: [0, Math.PI, 0] },
    ),
  );

  // Modern brass pendant fixtures
  const pendant = createInteriorChandelierBlueprint('fourSeasonsBronzeScreen', 'lampBulb', 11);
  children.push(child(pendant, [0, 7.0, 2.5]), child(pendant, [0, 7.0, -5.0]));

  return {
    name: 'Four_Seasons_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([-6.8, 3.6, -1.5], 0xffe0ad, 10, 18, 1.8),
      pointLight([9.5, 3.2, -2.0], 0xffd078, 10, 18, 1.8),
      pointLight([8.5, 3.2, 5.2], 0xff8078, 8, 15, 1.8),
      pointLight([0, 6.2, -10.8], 0xffe4b8, 11, 20, 1.8),
    ],
    halos: [
      halo([10.5, 2.4, -2.0], [3.8, 2.4], 0xffd47a, 0.22),
      halo([10.8, 2.4, 5.2], [2.8, 2.0], 0xd94848, 0.22),
    ],
    children,
  };
}
