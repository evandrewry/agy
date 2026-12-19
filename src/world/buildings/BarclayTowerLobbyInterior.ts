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
  propCollider,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createConciergeDeskBlueprint,
  createLobbyArmchairBlueprint,
} from '@/world/prefabs/InteriorFurniture';

/**
 * 10 Barclay Street (Barclay Tower) First-Floor Lobby:
 * Photo-grounded Glenwood luxury residential interior:
 * - Soft cream/sea-mist Aquamarina marble floor with geometric mosaic border
 * - French chiseled limestone ashlar walls, white barrel vault & warm cove uplights
 * - 4 cylindrical stone torchere columns topped with glowing alabaster uplight bowls
 * - Rectilinear limestone concierge desk immediately right of the bronze revolving door
 * - East lounge bay with scroll area rug, 4 ochre armchairs, sage damask octagonal table & gilt mirror
 * - West Japanese Tamo & Teak wood vestibule framed by copper silk draperies & amphora urns
 * - Rear north Rosso Alicante red marble foyer framing a serene bronze-inlaid feature wall
 * - Hidden left Rosso Alicante elevator hallway off the west foyer arch (screened from the entrance) with opposing bronze filigree doors & red "L" indicators
 */
export function createBarclayTowerLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Main Aquamarina marble floor (z = -4.2..+12.15) + Rosso Alicante foyer & hidden left elevator hallway (x = -18.2..+10.0, z = -12.0..-4.2)
  parts.push(
    box([20.0, 0.5, 16.35], 'barclayAquamarinaFloor', {
      pos: [0, -0.25, 3.975],
      receiveShadow: true,
    }),
    box([28.2, 0.5, 7.8], 'barclayRossoFloor', {
      pos: [-4.1, -0.25, -8.1],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([0, -0.25, 0.075], [10.0, 0.25, 12.075]),
    collider([-14.1, -0.25, -8.1], [4.1, 0.25, 3.9]),
  );

  // Perimeter French chiseled limestone walls (front wall set behind exterior glass storefront at zL=11.72, visual split x in [-3.35, +3.35])
  parts.push(
    // Rear north Rosso Alicante feature wall across main foyer (x = -6.9..+10.3)
    box([17.2, 8.8, 0.6], 'barclayRossoAlicante', { pos: [1.7, 4.4, -12.1], receiveShadow: true }),
    box([6.95, 8.8, 0.36], 'barclayChiseledLimestone', {
      pos: [-6.825, 4.4, 11.72],
      receiveShadow: true,
    }),
    box([6.95, 8.8, 0.36], 'barclayChiseledLimestone', {
      pos: [6.825, 4.4, 11.72],
      receiveShadow: true,
    }),
    box([6.7, 5.4, 0.36], 'barclayChiseledLimestone', {
      pos: [0, 6.1, 11.72],
      receiveShadow: true,
    }),
    box([0.6, 8.8, 16.4], 'barclayChiseledLimestone', {
      pos: [-10.1, 4.4, 3.8],
      receiveShadow: true,
    }),
    box([0.6, 8.8, 16.4], 'barclayChiseledLimestone', {
      pos: [10.1, 4.4, 3.8],
      receiveShadow: true,
    }),
    box([0.6, 8.8, 8.0], 'barclayRossoAlicante', { pos: [10.1, 4.4, -8.1], receiveShadow: true }),
    // West foyer-to-elevator-hallway partition at x = -6.8 (open archway z in [-10.0, -6.2], y in [0, 4.2])
    box([0.6, 8.8, 1.9], 'barclayRossoAlicante', { pos: [-6.8, 4.4, -5.25], receiveShadow: true }),
    box([0.6, 8.8, 2.2], 'barclayRossoAlicante', { pos: [-6.8, 4.4, -11.1], receiveShadow: true }),
    box([0.6, 4.6, 3.8], 'barclayRossoAlicante', { pos: [-6.8, 6.5, -8.1], receiveShadow: true }),
    // Statuary bronze archway casing framing the hidden elevator corridor
    box([0.7, 4.3, 0.18], 'barclayBrass', { pos: [-6.8, 2.15, -6.18] }),
    box([0.7, 4.3, 0.18], 'barclayBrass', { pos: [-6.8, 2.15, -10.02] }),
    box([0.72, 0.22, 4.02], 'barclayBrass', { pos: [-6.8, 4.26, -8.1] }),
    // Dark granite baseboard trim
    box([16.8, 0.44, 0.2], 'barclayPlinth', { pos: [1.5, 0.22, -11.75] }),
    box([0.2, 0.44, 16.2], 'barclayPlinth', { pos: [-9.75, 0.22, 3.8] }),
    box([0.2, 0.44, 23.8], 'barclayPlinth', { pos: [9.75, 0.22, 0] }),
    box([0.2, 0.44, 1.9], 'barclayPlinth', { pos: [-6.45, 0.22, -5.25] }),
    box([0.2, 0.44, 2.2], 'barclayPlinth', { pos: [-6.45, 0.22, -11.1] }),
  );
  colliders.push(
    collider([1.7, 4.4, -12.1], [8.6, 4.4, 0.35]),
    collider([-5.9, 4.4, 11.72], [4.4, 4.4, 0.25]),
    collider([5.9, 4.4, 11.72], [4.4, 4.4, 0.25]),
    collider([0, 6.05, 11.72], [1.5, 2.75, 0.25]),
    collider([-10.1, 4.4, 3.8], [0.35, 4.4, 8.2]),
    collider([10.1, 4.4, 0], [0.35, 4.4, 12.3]),
    // West foyer return piers framing open archway z in [-10.0, -6.2]
    collider([-6.8, 4.4, -5.25], [0.35, 4.4, 0.95]),
    collider([-6.8, 4.4, -11.1], [0.35, 4.4, 1.1]),
  );

  // Broad square French limestone portal dividing main hall from Rosso Alicante elevator lobby (x in [-4.4, +4.4] open)
  parts.push(
    box([5.4, 7.2, 0.65], 'barclayChiseledLimestone', { pos: [-7.1, 3.6, -4.3] }),
    box([5.4, 7.2, 0.65], 'barclayChiseledLimestone', { pos: [7.1, 3.6, -4.3] }),
    box([19.8, 1.8, 0.68], 'barclayChiseledLimestone', { pos: [0, 6.2, -4.3] }),
    box([9.2, 0.35, 0.78], 'barclayBrass', { pos: [0, 5.25, -4.3] }),
  );
  colliders.push(
    collider([-7.1, 3.6, -4.3], [2.7, 3.6, 0.35]),
    collider([7.1, 3.6, -4.3], [2.7, 3.6, 0.35]),
  );

  // French limestone pilasters & crown cornices along main hall east/west walls
  for (const pz of [-2.4, 2.2, 7.2]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.45, 6.2, 0.72], 'barclayChiseledLimestone', { pos: [side * 9.58, 3.3, pz] }),
        box([0.52, 0.32, 0.85], 'barclayBrass', { pos: [side * 9.56, 6.42, pz] }),
      );
    }
  }
  parts.push(
    box([0.5, 0.45, 23.6], 'barclayChiseledLimestone', { pos: [-9.55, 6.65, 0] }),
    box([0.5, 0.45, 23.6], 'barclayChiseledLimestone', { pos: [9.55, 6.65, 0] }),
    box([19.6, 0.45, 0.5], 'barclayChiseledLimestone', { pos: [0, 6.65, -11.55] }),
  );

  // Tall white plaster barrel-vaulted ceiling with transverse ribs & warm indirect cove uplighting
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
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [-6.5, 6.98, 0], castShadow: false }),
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [6.5, 6.98, 0], castShadow: false }),
  );
  // Rectangular recessed transverse arch cutouts across the barrel vault
  for (const ribZ of [8.2, 3.0, -2.0]) {
    parts.push(
      box([11.8, 0.28, 0.45], 'barclayChiseledLimestone', {
        pos: [0, 8.32, ribZ],
        castShadow: false,
      }),
    );
  }

  // 4 freestanding pale green-veined stone cylindrical torchere columns with alabaster bowl uplights
  for (const [tx, tz] of [
    [-3.8, 8.4],
    [3.8, 8.4],
    [-3.8, -3.4],
    [3.8, -3.4],
  ] as const) {
    parts.push(
      box([0.62, 0.36, 0.62], 'barclayChiseledLimestone', { pos: [tx, 0.18, tz] }),
      cylinder(0.2, 0.24, 2.05, 8, 'barclayAquamarinaFloor', { pos: [tx, 1.38, tz] }),
      cylinder(0.38, 0.18, 0.26, 8, 'barclayAlabasterGlow', { pos: [tx, 2.52, tz] }),
    );
    colliders.push(collider([tx, 1.25, tz], [0.34, 1.25, 0.34]));
  }

  // RIGHT OF ENTRANCE (east, x = 5.8, z = 5.8): Rectilinear French limestone concierge desk
  const conciergeDesk = createConciergeDeskBlueprint(
    'barclayChiseledLimestone',
    'barclayLimestone',
    'barclayBrass',
  );
  children.push(child(conciergeDesk, [5.8, 0, 5.8], [0, -Math.PI * 0.5, 0]));
  parts.push(
    plane(
      2.9,
      0.66,
      {
        sign: {
          label: '10 BARCLAY',
          bg: '#241a12',
          fg: '#e6caa0',
          subtitle: 'CONCIERGE · 24 HR',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [9.52, 4.35, 5.8], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  // EAST LOUNGE BAY (x in [4.2, 9.5], z in [-3.4, 2.2]): scroll rug, 4 ochre chairs, sage damask octagonal table, ficus & gilt mirror
  parts.push(
    box([5.2, 0.03, 5.6], 'barclayScrollRug', { pos: [6.8, 0.015, -0.5], receiveShadow: true }),
    // Octagonal table draped in sage-olive damask + pierced bronze centerpiece bowl
    cylinder(0.68, 0.72, 0.62, 8, 'barclaySageDamask', { pos: [6.8, 0.31, -0.5] }),
    cylinder(0.28, 0.16, 0.18, 8, 'barclayBrass', { pos: [6.8, 0.7, -0.5] }),
    // Tall indoor potted ficus tree in corner
    cylinder(0.32, 0.24, 0.68, 8, 'barclayRossoAlicante', { pos: [8.8, 0.34, -3.2] }),
    cylinder(0.08, 0.1, 1.5, 6, 'barclayTamoWood', { pos: [8.8, 1.35, -3.2] }),
    dodecahedron(0.85, 'treeTuftOlive', { pos: [8.8, 2.35, -3.2], scale: [1.0, 1.2, 1.0] }),
    // Ornate tall gilt-framed mirror centered in shallow cove-lit east wall niche
    box([0.14, 3.8, 2.4], 'barclayBrass', { pos: [9.66, 3.0, -0.5] }),
    box([0.08, 3.4, 2.0], 'barclayGlass', { pos: [9.57, 3.0, -0.5] }),
  );
  colliders.push(
    collider([6.8, 0.35, -0.5], [0.72, 0.35, 0.72]),
    collider([8.8, 0.6, -3.2], [0.35, 0.6, 0.35]),
  );
  const ochreChair = createLobbyArmchairBlueprint('barclayOchreVelvet', 'barclayTamoWood');
  children.push(
    child(ochreChair, [5.4, 0, -1.7], [0, Math.PI * 0.25, 0]),
    child(ochreChair, [5.4, 0, 0.7], [0, Math.PI * 0.75, 0]),
    child(ochreChair, [8.2, 0, -1.7], [0, -Math.PI * 0.25, 0]),
    child(ochreChair, [8.2, 0, 0.7], [0, -Math.PI * 0.75, 0]),
  );

  // WEST WOOD VESTIBULE (x in [-9.6, -4.8], z in [-3.4, 3.4]): Tamo & Teak paneling, copper draperies, console, art & amphora urns
  parts.push(
    box([0.24, 5.2, 7.6], 'barclayTamoWood', { pos: [-9.66, 2.6, 0.2] }),
    // Coffered Tamo wood soffit inset above vestibule
    box([4.2, 0.28, 7.2], 'barclayTamoWood', { pos: [-7.6, 6.72, 0.2], castShadow: false }),
    // Copper silk draperies framing vestibule opening on dark metal rod
    cylinder(0.04, 0.04, 7.6, 6, 'darkMetal', {
      pos: [-4.8, 5.2, 0.2],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    box([0.16, 5.1, 0.34], 'barclayCopperDrapery', { pos: [-4.8, 2.55, -3.18] }),
    box([0.2, 5.1, 0.24], 'barclayCopperDrapery', { pos: [-4.72, 2.55, -2.86] }),
    box([0.16, 5.1, 0.34], 'barclayCopperDrapery', { pos: [-4.8, 2.55, 3.58] }),
    box([0.2, 5.1, 0.24], 'barclayCopperDrapery', { pos: [-4.72, 2.55, 3.26] }),
    // Slender dark-metal X-legged console table + ceramic bowl + twin amber lamps + framed pastel art
    box([0.75, 0.08, 2.6], 'barclayTamoWood', { pos: [-8.95, 0.86, 0.2] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-8.95, 0.42, -0.9] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-8.95, 0.42, 1.3] }),
    cylinder(0.2, 0.12, 0.14, 8, 'barclayChiseledLimestone', { pos: [-8.95, 0.96, 0.2] }),
    cylinder(0.09, 0.12, 0.36, 6, 'barclayBrass', { pos: [-8.95, 1.08, -0.78] }),
    cylinder(0.18, 0.22, 0.24, 6, 'barclayAlabasterGlow', { pos: [-8.95, 1.36, -0.78] }),
    cylinder(0.09, 0.12, 0.36, 6, 'barclayBrass', { pos: [-8.95, 1.08, 1.18] }),
    cylinder(0.18, 0.22, 0.24, 6, 'barclayAlabasterGlow', { pos: [-8.95, 1.36, 1.18] }),
    box([0.1, 2.3, 1.8], 'barclayBrass', { pos: [-9.52, 2.8, 0.2] }),
    box([0.08, 2.05, 1.55], 'barclayAquamarinaFloor', { pos: [-9.46, 2.8, 0.2] }),
    // Flanking rustic terracotta amphora urns
    cylinder(0.28, 0.18, 0.82, 8, 'barclayRossoAlicante', { pos: [-8.8, 0.41, -2.35] }),
    cylinder(0.28, 0.18, 0.82, 8, 'barclayRossoAlicante', { pos: [-8.8, 0.41, 2.75] }),
  );
  colliders.push(
    collider([-8.95, 0.46, 0.2], [0.42, 0.46, 1.35]),
    collider([-4.8, 2.6, -3.02], [0.18, 2.6, 0.34]),
    collider([-4.8, 2.6, 3.42], [0.18, 2.6, 0.34]),
    propCollider([-8.8, 0.45, -2.35], [0.3, 0.45, 0.3]),
    propCollider([-8.8, 0.45, 2.75], [0.3, 0.45, 0.3]),
  );

  // NORTH REAR ROSSO ALICANTE FOYER FEATURE WALL (z = -11.8): serene marble wall visible from entrance — zero elevators
  parts.push(
    // Inverted-pyramid frosted-glass chandelier on 4 thin dark rods in Rosso Alicante foyer
    box([2.1, 0.14, 2.1], 'barclayAlabasterGlow', { pos: [0, 5.45, -8.0] }),
    box([1.4, 0.22, 1.4], 'barclayAlabasterGlow', { pos: [0, 5.28, -8.0] }),
    box([0.7, 0.2, 0.7], 'barclayBrass', { pos: [0, 5.08, -8.0] }),
    cylinder(0.02, 0.02, 2.6, 5, 'darkMetal', { pos: [-0.95, 6.75, -8.95] }),
    cylinder(0.02, 0.02, 2.6, 5, 'darkMetal', { pos: [0.95, 6.75, -8.95] }),
    cylinder(0.02, 0.02, 2.6, 5, 'darkMetal', { pos: [-0.95, 6.75, -7.05] }),
    cylinder(0.02, 0.02, 2.6, 5, 'darkMetal', { pos: [0.95, 6.75, -7.05] }),
    // Rosso Alicante marble pilasters & vertical bronze inlay reveals framing central bay
    box([0.45, 6.0, 0.32], 'barclayRossoAlicante', { pos: [-4.9, 3.2, -11.72] }),
    box([0.45, 6.0, 0.32], 'barclayRossoAlicante', { pos: [4.9, 3.2, -11.72] }),
    box([0.08, 5.8, 0.12], 'barclayBrass', { pos: [-3.4, 3.2, -11.76] }),
    box([0.08, 5.8, 0.12], 'barclayBrass', { pos: [3.4, 3.2, -11.76] }),
    box([0.08, 5.8, 0.12], 'barclayBrass', { pos: [-6.1, 3.2, -11.76] }),
    box([0.08, 5.8, 0.12], 'barclayBrass', { pos: [6.4, 3.2, -11.76] }),
    // Subtle directional plaque above hidden left archway (visible only once inside foyer)
    plane(
      2.4,
      0.56,
      {
        sign: {
          label: 'ELEVATORS',
          subtitle: 'RESIDENTIAL TOWERS',
          bg: '#2a1410',
          fg: '#f2d9a0',
        },
      },
      { pos: [-6.44, 3.85, -8.1], rot: [0, Math.PI * 0.5, 0] },
    ),
    // Centered architectural plaque on rear feature wall
    box([4.25, 1.45, 0.1], 'barclayBrass', { pos: [0, 3.25, -11.75] }),
    plane(
      3.95,
      1.18,
      {
        sign: {
          label: '10 BARCLAY STREET',
          bg: '#24110e',
          fg: '#f0d7a0',
          subtitle: 'RESIDENCES · TRIBECA',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 3.25, -11.68] },
    ),
    // Paired alabaster & bronze wall sconces flanking the rear feature plaque
    box([0.16, 0.55, 0.16], 'barclayBrass', { pos: [-3.6, 2.8, -11.7] }),
    cylinder(0.18, 0.12, 0.36, 8, 'barclayAlabasterGlow', { pos: [-3.6, 3.05, -11.62] }),
    box([0.16, 0.55, 0.16], 'barclayBrass', { pos: [3.6, 2.8, -11.7] }),
    cylinder(0.18, 0.12, 0.36, 8, 'barclayAlabasterGlow', { pos: [3.6, 3.05, -11.62] }),
    // Mustard-tan curved-arm velvet bench centered along rear feature wall
    box([2.8, 0.44, 0.78], 'barclayOchreVelvet', { pos: [0, 0.32, -10.85] }),
    box([2.72, 0.16, 0.72], 'barclayTamoWood', { pos: [0, 0.08, -10.85] }),
    box([0.18, 0.62, 0.78], 'barclayOchreVelvet', { pos: [-1.42, 0.44, -10.85] }),
    box([0.18, 0.62, 0.78], 'barclayOchreVelvet', { pos: [1.42, 0.44, -10.85] }),
    // Flanking Rosso Alicante stone pedestals with bronze centerpiece bowls
    box([0.62, 1.05, 0.62], 'barclayRossoAlicante', { pos: [-4.4, 0.525, -11.0] }),
    cylinder(0.28, 0.16, 0.18, 8, 'barclayBrass', { pos: [-4.4, 1.14, -11.0] }),
    box([0.62, 1.05, 0.62], 'barclayRossoAlicante', { pos: [4.4, 0.525, -11.0] }),
    cylinder(0.28, 0.16, 0.18, 8, 'barclayBrass', { pos: [4.4, 1.14, -11.0] }),
    // Right (+X) Rosso foyer wall bronze trim reveal & matching wall sconce
    box([0.08, 5.2, 0.08], 'barclayBrass', { pos: [9.76, 3.0, -6.4] }),
    box([0.08, 5.2, 0.08], 'barclayBrass', { pos: [9.76, 3.0, -9.8] }),
    box([0.14, 0.55, 0.16], 'barclayBrass', { pos: [9.72, 2.8, -8.1] }),
    cylinder(0.18, 0.12, 0.36, 8, 'barclayAlabasterGlow', { pos: [9.62, 3.05, -8.1] }),
  );
  colliders.push(
    collider([0, 0.3, -10.85], [1.48, 0.3, 0.42]),
    propCollider([-4.4, 0.6, -11.0], [0.35, 0.6, 0.35]),
    propCollider([4.4, 0.6, -11.0], [0.35, 0.6, 0.35]),
  );

  // HIDDEN LEFT ROSSO ALICANTE ELEVATOR HALLWAY (x = -18.0..-6.8, z = -10.65..-5.55)
  // Screened behind west foyer wall x = -6.8 so zero elevator doors are visible from entrance
  parts.push(
    // North & south hallway Rosso Alicante walls + far-left end wall
    box([11.4, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-12.5, 2.4, -10.65],
      receiveShadow: true,
    }),
    box([11.4, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-12.5, 2.4, -5.55],
      receiveShadow: true,
    }),
    box([0.5, 4.8, 5.6], 'barclayRossoAlicante', { pos: [-18.05, 2.4, -8.1], receiveShadow: true }),
    // Dark granite baseboards, bronze chair-rail & crown trim along corridor
    box([11.2, 0.42, 0.16], 'barclayPlinth', { pos: [-12.4, 0.21, -10.38] }),
    box([11.2, 0.42, 0.16], 'barclayPlinth', { pos: [-12.4, 0.21, -5.82] }),
    box([0.16, 0.42, 5.0], 'barclayPlinth', { pos: [-17.78, 0.21, -8.1] }),
    box([11.2, 0.12, 0.14], 'barclayBrass', { pos: [-12.4, 1.05, -10.38] }),
    box([11.2, 0.12, 0.14], 'barclayBrass', { pos: [-12.4, 1.05, -5.82] }),
    box([11.2, 0.18, 0.22], 'barclayBrass', { pos: [-12.4, 4.46, -10.36] }),
    box([11.2, 0.18, 0.22], 'barclayBrass', { pos: [-12.4, 4.46, -5.84] }),
    // Coffered lower plaster ceiling (y = 4.65) + recessed cove light strips
    box([11.6, 0.35, 5.6], 'barclayVaultPlaster', { pos: [-12.4, 4.65, -8.1], castShadow: false }),
    box([10.8, 0.12, 0.18], 'barclayLanternGlow', {
      pos: [-12.4, 4.46, -10.12],
      castShadow: false,
    }),
    box([10.8, 0.12, 0.18], 'barclayLanternGlow', { pos: [-12.4, 4.46, -6.08], castShadow: false }),
    // 2 frosted alabaster ceiling fixtures centered between opposing elevator pairs
    box([1.1, 0.18, 1.1], 'barclayAlabasterGlow', { pos: [-11.2, 4.4, -8.1] }),
    box([1.28, 0.08, 1.28], 'barclayBrass', { pos: [-11.2, 4.48, -8.1] }),
    box([1.1, 0.18, 1.1], 'barclayAlabasterGlow', { pos: [-15.0, 4.4, -8.1] }),
    box([1.28, 0.08, 1.28], 'barclayBrass', { pos: [-15.0, 4.48, -8.1] }),
    // Far-left end-wall framed plaque & Tamo wood console table with alabaster lamp
    box([0.1, 0.9, 2.55], 'barclayBrass', { pos: [-17.76, 2.95, -8.1] }),
    plane(
      2.35,
      0.72,
      {
        sign: {
          label: '10 BARCLAY STREET',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'ELEVATOR LOBBY',
        },
      },
      { pos: [-17.7, 2.95, -8.1], rot: [0, Math.PI * 0.5, 0] },
    ),
    box([0.62, 0.08, 2.1], 'barclayTamoWood', { pos: [-17.35, 0.86, -8.1] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-17.35, 0.42, -8.98] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-17.35, 0.42, -7.22] }),
    cylinder(0.08, 0.11, 0.34, 6, 'barclayBrass', { pos: [-17.35, 1.07, -8.1] }),
    cylinder(0.16, 0.2, 0.22, 6, 'barclayAlabasterGlow', { pos: [-17.35, 1.32, -8.1] }),
  );
  colliders.push(
    collider([-12.5, 2.4, -10.65], [5.7, 2.4, 0.28]),
    collider([-12.5, 2.4, -5.55], [5.7, 2.4, 0.28]),
    collider([-18.05, 2.4, -8.1], [0.28, 2.4, 2.8]),
    collider([-17.35, 0.46, -8.1], [0.35, 0.46, 1.08]),
  );

  // 4 high-speed passenger elevators: 2 opposing pairs on north (z=-10.38) & south (z=-5.82) corridor walls
  for (const ex of [-11.2, -15.0]) {
    for (const [doorZ, dir] of [
      [-10.38, 1],
      [-5.82, -1],
    ] as const) {
      parts.push(
        box([1.85, 2.75, 0.12], 'barclayFiligreeElevator', { pos: [ex, 1.38, doorZ] }),
        box([0.22, 2.95, 0.24], 'barclayBrass', { pos: [ex - 1.02, 1.48, doorZ + dir * 0.06] }),
        box([0.22, 2.95, 0.24], 'barclayBrass', { pos: [ex + 1.02, 1.48, doorZ + dir * 0.06] }),
        box([2.26, 0.24, 0.26], 'barclayBrass', { pos: [ex, 2.95, doorZ + dir * 0.06] }),
        // Red LED "L" floor indicator plaque above each elevator door
        box([0.48, 0.34, 0.12], 'castIron', { pos: [ex, 3.35, doorZ + dir * 0.06] }),
        box([0.22, 0.18, 0.14], 'cutCrimsonNeon', { pos: [ex, 3.35, doorZ + dir * 0.1] }),
      );
    }
  }
  // Brass call-button stanchion plates centered between each opposing elevator pair
  for (const [cz, dir] of [
    [-10.36, 1],
    [-5.84, -1],
  ] as const) {
    parts.push(
      box([0.22, 0.42, 0.08], 'barclayBrass', { pos: [-13.1, 1.25, cz] }),
      box([0.08, 0.08, 0.09], 'cutCrimsonNeon', { pos: [-13.1, 1.33, cz + dir * 0.02] }),
      box([0.08, 0.08, 0.09], 'barclayAlabasterGlow', { pos: [-13.1, 1.17, cz + dir * 0.02] }),
    );
  }

  // South exit vestibule framing (open center x in [-3.35, +3.35] shows through exterior glass storefront doors)
  parts.push(
    box([7.8, 0.32, 0.45], 'barclayBrass', { pos: [0, 3.55, 11.55] }),
    plane(
      3.6,
      0.7,
      {
        sign: {
          label: 'BARCLAY ST EXIT',
          bg: '#1c1813',
          fg: '#ebd09a',
          subtitle: '10 BARCLAY · EXIT',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 4.45, 11.5], rot: [0, Math.PI, 0] },
    ),
  );

  return {
    name: 'Barclay_Tower_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([0, 6.2, 4.8], 0xffe4b8, 12, 22, 1.75),
      pointLight([5.8, 3.6, 5.8], 0xffd594, 9, 16, 1.8),
      pointLight([6.8, 3.6, -0.5], 0xffd89c, 9, 16, 1.8),
      pointLight([-7.2, 3.8, 0.2], 0xffcf85, 9, 16, 1.8),
      pointLight([0, 4.8, -8.0], 0xffcf94, 12, 18, 1.75),
      pointLight([-11.2, 4.0, -8.1], 0xffd296, 10, 15, 1.8),
      pointLight([-15.2, 4.0, -8.1], 0xffd296, 10, 15, 1.8),
    ],
    halos: [
      halo([-3.8, 2.55, 8.4], [1.4, 1.1], 0xffd58a, 0.34),
      halo([3.8, 2.55, 8.4], [1.4, 1.1], 0xffd58a, 0.34),
      halo([0, 5.3, -8.0], [2.4, 1.6], 0xffe0b0, 0.26),
      halo([-3.6, 3.05, -11.58], [1.0, 0.9], 0xffd89c, 0.28),
      halo([3.6, 3.05, -11.58], [1.0, 0.9], 0xffd89c, 0.28),
      halo([-11.2, 4.35, -8.1], [1.8, 1.2], 0xffe0b0, 0.24),
      halo([-15.2, 4.35, -8.1], [1.8, 1.2], 0xffe0b0, 0.24),
    ],
    children,
  };
}
