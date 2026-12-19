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

  // Main Aquamarina marble floor spanning central hall + left & right seating wings (x = -13.2..+13.2, z = -4.2..+12.15)
  // + Rosso Alicante rear foyer & hidden left elevator hallway (x = -18.2..+10.0, z = -12.0..-4.2)
  parts.push(
    box([26.4, 0.5, 16.35], 'barclayAquamarinaFloor', {
      pos: [0, -0.25, 3.975],
      receiveShadow: true,
    }),
    box([28.2, 0.5, 7.8], 'barclayRossoFloor', {
      pos: [-4.1, -0.25, -8.1],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([0, -0.25, 3.975], [13.2, 0.25, 8.175]),
    collider([0, -0.25, -8.1], [10.0, 0.25, 3.9]),
    collider([-14.1, -0.25, -8.1], [4.1, 0.25, 3.9]),
  );

  // Perimeter French chiseled limestone walls + rear Rosso Alicante foyer walls
  parts.push(
    // Rear north Rosso Alicante feature wall across main foyer (x = -6.9..+10.3)
    box([17.2, 8.8, 0.6], 'barclayRossoAlicante', { pos: [1.7, 4.4, -12.1], receiveShadow: true }),
    // Center entrance spandrel above doors (y = 3.4..5.1) + open glazed upper transom (y = 5.1..8.3)
    box([6.7, 1.7, 0.36], 'barclayChiseledLimestone', {
      pos: [0, 4.25, 11.72],
      receiveShadow: true,
    }),
    box([6.7, 0.6, 0.36], 'barclayChiseledLimestone', {
      pos: [0, 8.5, 11.72],
      receiveShadow: true,
    }),
    // Slim bronze upper transom mullions matching exterior storefront
    box([0.14, 3.2, 0.28], 'barclayBronze', { pos: [-2.2, 6.7, 11.7] }),
    box([0.14, 3.2, 0.28], 'barclayBronze', { pos: [0, 6.7, 11.7] }),
    box([0.14, 3.2, 0.28], 'barclayBronze', { pos: [2.2, 6.7, 11.7] }),
    // Outer wing limestone walls at x = ±13.1 (spanning z = -4.3..+11.72)
    box([0.6, 8.8, 16.4], 'barclayChiseledLimestone', {
      pos: [-13.1, 4.4, 3.8],
      receiveShadow: true,
    }),
    box([0.6, 8.8, 16.4], 'barclayChiseledLimestone', {
      pos: [13.1, 4.4, 3.8],
      receiveShadow: true,
    }),
    // Right (+X) Rosso Alicante foyer wall (strictly z = -12.1..-4.1 so right seating wing stays open)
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
    box([0.2, 0.44, 16.2], 'barclayPlinth', { pos: [-12.75, 0.22, 3.8] }),
    box([0.2, 0.44, 16.2], 'barclayPlinth', { pos: [12.75, 0.22, 3.8] }),
    box([0.2, 0.44, 7.8], 'barclayPlinth', { pos: [9.75, 0.22, -8.1] }),
    box([0.2, 0.44, 1.9], 'barclayPlinth', { pos: [-6.45, 0.22, -5.25] }),
    box([0.2, 0.44, 2.2], 'barclayPlinth', { pos: [-6.45, 0.22, -11.1] }),
  );
  // Left & right huge double-height colonnade window reveals (localZ = 11.72, open y = 0.66..6.55)
  for (const side of [-1, 1] as const) {
    parts.push(
      // Inner flanking limestone pier aligning behind exterior fluted pier ±3.8 & wing divider ±4.8
      box([1.55, 8.8, 0.56], 'barclayChiseledLimestone', {
        pos: [side * 4.125, 4.4, 11.72],
        receiveShadow: true,
      }),
      // Low granite baseboard + limestone kneewall + projecting sill (y = 0..0.66)
      box([8.0, 0.56, 0.52], 'barclayChiseledLimestone', {
        pos: [side * 8.85, 0.28, 11.68],
        receiveShadow: true,
      }),
      box([8.06, 0.12, 0.62], 'barclayLimestone', { pos: [side * 8.85, 0.6, 11.64] }),
      box([8.0, 0.28, 0.18], 'barclayPlinth', { pos: [side * 8.85, 0.14, 11.38] }),
      // Center limestone mullion pier aligned with exterior fluted pier ±8.2
      box([0.72, 6.6, 0.58], 'barclayChiseledLimestone', {
        pos: [side * 8.2, 3.3, 11.68],
        receiveShadow: true,
      }),
      box([0.82, 0.24, 0.68], 'barclayBrass', { pos: [side * 8.2, 6.52, 11.68] }),
      // Outer corner limestone pier at ±12.85
      box([0.7, 8.8, 0.58], 'barclayChiseledLimestone', {
        pos: [side * 12.85, 4.4, 11.68],
        receiveShadow: true,
      }),
      // Upper limestone header above y = 6.55 sealing above wing ceiling
      box([8.2, 2.25, 0.56], 'barclayChiseledLimestone', {
        pos: [side * 8.85, 7.675, 11.72],
        receiveShadow: true,
      }),
      // Thin dark metal curtain rod spanning the double-height colonnade window bays
      cylinder(0.035, 0.035, 7.7, 6, 'darkMetal', {
        pos: [side * 8.7, 6.48, 11.3],
        rot: [0, 0, Math.PI * 0.5],
      }),
    );
    // Tall slim copper silk side draperies framing each window jamb
    for (const dx of [5.26, 7.68, 8.72, 12.32]) {
      parts.push(box([0.24, 5.78, 0.22], 'barclayCopperDrapery', { pos: [side * dx, 3.55, 11.3] }));
    }
  }
  colliders.push(
    collider([1.7, 4.4, -12.1], [8.6, 4.4, 0.35]),
    collider([-7.45, 4.4, 11.72], [5.95, 4.4, 0.25]),
    collider([7.45, 4.4, 11.72], [5.95, 4.4, 0.25]),
    collider([0, 6.05, 11.72], [1.5, 2.75, 0.25]),
    collider([-13.1, 4.4, 3.8], [0.35, 4.4, 8.2]),
    collider([13.1, 4.4, 3.8], [0.35, 4.4, 8.2]),
    collider([10.1, 4.4, -8.1], [0.35, 4.4, 4.0]),
    // West foyer return piers framing open archway z in [-10.0, -6.2]
    collider([-6.8, 4.4, -5.25], [0.35, 4.4, 0.95]),
    collider([-6.8, 4.4, -11.1], [0.35, 4.4, 1.1]),
  );

  // Widened rear French limestone wall dividing front wings & central hall from Rosso Alicante foyer (x in [-4.4, +4.4] open)
  parts.push(
    box([8.8, 7.2, 0.65], 'barclayChiseledLimestone', {
      pos: [-8.8, 3.6, -4.3],
      receiveShadow: true,
    }),
    box([8.8, 7.2, 0.65], 'barclayChiseledLimestone', {
      pos: [8.8, 3.6, -4.3],
      receiveShadow: true,
    }),
    box([26.4, 1.8, 0.68], 'barclayChiseledLimestone', { pos: [0, 6.2, -4.3] }),
    box([9.2, 0.35, 0.78], 'barclayBrass', { pos: [0, 5.25, -4.3] }),
  );
  colliders.push(
    collider([-8.8, 3.6, -4.3], [4.4, 3.6, 0.35]),
    collider([8.8, 3.6, -4.3], [4.4, 3.6, 0.35]),
  );

  // Symmetrical framed limestone dividing walls (x = ±4.8) with grand 7.2m-wide wing portals (z = -2.0..+5.2)
  for (const side of [-1, 1] as const) {
    parts.push(
      // Front pier wall (z = 5.2..11.72)
      box([0.65, 6.9, 6.52], 'barclayChiseledLimestone', {
        pos: [side * 4.8, 3.45, 8.46],
        receiveShadow: true,
      }),
      box([0.2, 0.44, 6.52], 'barclayPlinth', { pos: [side * 4.42, 0.22, 8.46] }),
      box([0.2, 0.44, 6.52], 'barclayPlinth', { pos: [side * 5.18, 0.22, 8.46] }),
      // Rear return pier (z = -4.3..-2.0)
      box([0.65, 6.9, 2.3], 'barclayChiseledLimestone', {
        pos: [side * 4.8, 3.45, -3.15],
        receiveShadow: true,
      }),
      box([0.2, 0.44, 2.3], 'barclayPlinth', { pos: [side * 4.42, 0.22, -3.15] }),
      box([0.2, 0.44, 2.3], 'barclayPlinth', { pos: [side * 5.18, 0.22, -3.15] }),
      // Overhead limestone lintel (y = 5.2..6.9) + statuary bronze architrave trim
      box([0.68, 1.7, 7.4], 'barclayChiseledLimestone', { pos: [side * 4.8, 6.05, 1.6] }),
      box([0.78, 0.24, 7.3], 'barclayBrass', { pos: [side * 4.8, 5.18, 1.6] }),
      box([0.74, 5.18, 0.16], 'barclayBrass', { pos: [side * 4.8, 2.59, -1.96] }),
      box([0.74, 5.18, 0.16], 'barclayBrass', { pos: [side * 4.8, 2.59, 5.16] }),
    );
    colliders.push(
      collider([side * 4.8, 3.45, 8.46], [0.35, 3.45, 3.26]),
      collider([side * 4.8, 3.45, -3.15], [0.35, 3.45, 1.15]),
    );
  }

  // French limestone pilasters & crown cornices along outer seating-wing walls & Rosso foyer
  for (const pz of [-2.0, 3.6, 9.2]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.45, 6.2, 0.72], 'barclayChiseledLimestone', { pos: [side * 12.6, 3.3, pz] }),
        box([0.52, 0.32, 0.85], 'barclayBrass', { pos: [side * 12.58, 6.42, pz] }),
      );
    }
  }
  parts.push(
    box([0.5, 0.45, 16.0], 'barclayChiseledLimestone', { pos: [-12.55, 6.65, 3.8] }),
    box([0.5, 0.45, 16.0], 'barclayChiseledLimestone', { pos: [12.55, 6.65, 3.8] }),
    box([0.5, 0.45, 7.8], 'barclayChiseledLimestone', { pos: [9.55, 6.65, -8.1] }),
    box([0.5, 0.45, 7.8], 'barclayChiseledLimestone', { pos: [-6.25, 6.65, -8.1] }),
    box([16.8, 0.45, 0.5], 'barclayChiseledLimestone', { pos: [1.65, 6.65, -11.55] }),
  );

  // Tall white plaster central barrel vault (x = -5.0..+5.0) with transverse ribs & warm indirect cove uplighting
  parts.push(
    box([0.8, 0.4, 24.0], 'barclayVaultPlaster', { pos: [-4.9, 6.9, 0], castShadow: false }),
    box([0.8, 0.4, 24.0], 'barclayVaultPlaster', { pos: [4.9, 6.9, 0], castShadow: false }),
    box([2.8, 0.35, 24.0], 'barclayVaultPlaster', {
      pos: [-3.55, 7.55, 0],
      rot: [0, 0, 0.46],
      castShadow: false,
    }),
    box([2.8, 0.35, 24.0], 'barclayVaultPlaster', {
      pos: [3.55, 7.55, 0],
      rot: [0, 0, -0.46],
      castShadow: false,
    }),
    box([4.8, 0.4, 24.0], 'barclayVaultPlaster', { pos: [0, 8.25, 0], castShadow: false }),
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [-4.45, 6.96, 0], castShadow: false }),
    box([0.22, 0.14, 21.8], 'barclayLanternGlow', { pos: [4.45, 6.96, 0], castShadow: false }),
    // Rosso Alicante foyer side flat ceilings (closing x = -6.8..+10.1 behind main wings)
    box([2.2, 0.4, 8.0], 'barclayVaultPlaster', { pos: [-5.9, 6.9, -8.1], castShadow: false }),
    box([5.4, 0.4, 8.0], 'barclayVaultPlaster', { pos: [7.6, 6.9, -8.1], castShadow: false }),
  );
  // Rectangular recessed transverse arch cutouts across the central barrel vault
  for (const ribZ of [8.2, 3.0, -2.0]) {
    parts.push(
      box([9.2, 0.28, 0.45], 'barclayChiseledLimestone', {
        pos: [0, 8.02, ribZ],
        castShadow: false,
      }),
    );
  }

  // Coffered plaster ceilings (y = 6.85), perimeter cove strips & alabaster fixtures in both seating area wings
  for (const side of [-1, 1] as const) {
    parts.push(
      box([8.6, 0.4, 16.4], 'barclayVaultPlaster', {
        pos: [side * 9.0, 6.85, 3.8],
        castShadow: false,
      }),
      // Longitudinal coffer grid beams
      box([0.38, 0.24, 16.0], 'barclayChiseledLimestone', {
        pos: [side * 6.4, 6.62, 3.8],
        castShadow: false,
      }),
      box([0.38, 0.24, 16.0], 'barclayChiseledLimestone', {
        pos: [side * 11.6, 6.62, 3.8],
        castShadow: false,
      }),
      // Perimeter cove glow strips
      box([0.18, 0.12, 15.2], 'barclayLanternGlow', {
        pos: [side * 5.28, 6.62, 3.8],
        castShadow: false,
      }),
      box([0.18, 0.12, 15.2], 'barclayLanternGlow', {
        pos: [side * 12.62, 6.62, 3.8],
        castShadow: false,
      }),
    );
    for (const cz of [-1.2, 3.8, 8.8]) {
      parts.push(
        box([8.0, 0.24, 0.38], 'barclayChiseledLimestone', {
          pos: [side * 9.0, 6.62, cz],
          castShadow: false,
        }),
      );
    }
    for (const fz of [6.8, 0.6]) {
      parts.push(
        box([1.15, 0.18, 1.15], 'barclayAlabasterGlow', { pos: [side * 9.0, 6.56, fz] }),
        box([1.34, 0.08, 1.34], 'barclayBrass', { pos: [side * 9.0, 6.64, fz] }),
      );
    }
  }

  // 4 freestanding pale green-veined stone cylindrical torchere columns with alabaster bowl uplights
  for (const [tx, tz] of [
    [-3.5, 10.4],
    [3.5, 10.4],
    [-3.5, -3.2],
    [3.5, -3.2],
  ] as const) {
    parts.push(
      box([0.62, 0.36, 0.62], 'barclayChiseledLimestone', { pos: [tx, 0.18, tz] }),
      cylinder(0.2, 0.24, 2.05, 8, 'barclayAquamarinaFloor', { pos: [tx, 1.38, tz] }),
      cylinder(0.38, 0.18, 0.26, 8, 'barclayAlabasterGlow', { pos: [tx, 2.52, tz] }),
    );
    colliders.push(collider([tx, 1.25, tz], [0.34, 1.25, 0.34]));
  }

  // CENTRAL HALL ACCENTS ON FRONT DIVIDING PIERS (z = 7.6)
  // Right pier (local +X): Rectilinear French limestone concierge desk facing central hall
  const conciergeDesk = createConciergeDeskBlueprint(
    'barclayChiseledLimestone',
    'barclayLimestone',
    'barclayBrass',
  );
  children.push(child(conciergeDesk, [3.65, 0, 7.6], [0, -Math.PI * 0.5, 0]));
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
      { pos: [4.45, 3.65, 7.6], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // Left pier (local -X): Framed gallery artwork flanked by paired bronze/alabaster sconces
    box([0.1, 2.45, 1.9], 'barclayBrass', { pos: [-4.45, 2.9, 7.6] }),
    box([0.08, 2.15, 1.62], 'barclayAquamarinaFloor', { pos: [-4.39, 2.9, 7.6] }),
    box([0.14, 0.5, 0.16], 'barclayBrass', { pos: [-4.42, 2.65, 6.1] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [-4.32, 2.9, 6.1] }),
    box([0.14, 0.5, 0.16], 'barclayBrass', { pos: [-4.42, 2.65, 9.1] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [-4.32, 2.9, 9.1] }),
  );

  // LEFT SEATING AREA WING (local x = -12.8..-5.1 -> world +X): Japanese Tamo & Teak Lounge with huge colonnade windows
  const ochreChair = createLobbyArmchairBlueprint('barclayOchreVelvet', 'barclayTamoWood');
  parts.push(
    // Outer wall Japanese Tamo wood paneling (z = -1.6..+8.8)
    box([0.24, 5.6, 10.4], 'barclayTamoWood', { pos: [-12.72, 2.8, 3.6] }),
    // Slender X-legged Tamo console table (centered at z = 1.0 to keep z = 2.8 cross-lobby corridor clear)
    box([0.75, 0.08, 2.6], 'barclayTamoWood', { pos: [-12.05, 0.86, 1.0] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-12.05, 0.42, -0.1] }),
    box([0.08, 0.84, 0.08], 'darkMetal', { pos: [-12.05, 0.42, 2.1] }),
    cylinder(0.2, 0.12, 0.14, 8, 'barclayChiseledLimestone', { pos: [-12.05, 0.96, 1.0] }),
    cylinder(0.09, 0.12, 0.36, 6, 'barclayBrass', { pos: [-12.05, 1.08, 0.02] }),
    cylinder(0.18, 0.22, 0.24, 6, 'barclayAlabasterGlow', { pos: [-12.05, 1.36, 0.02] }),
    cylinder(0.09, 0.12, 0.36, 6, 'barclayBrass', { pos: [-12.05, 1.08, 1.98] }),
    cylinder(0.18, 0.22, 0.24, 6, 'barclayAlabasterGlow', { pos: [-12.05, 1.36, 1.98] }),
    box([0.1, 2.3, 1.8], 'barclayBrass', { pos: [-12.56, 3.0, 1.0] }),
    box([0.08, 2.05, 1.55], 'barclayAquamarinaFloor', { pos: [-12.5, 3.0, 1.0] }),
    // Flanking rustic terracotta amphora urns
    cylinder(0.28, 0.18, 0.82, 8, 'barclayRossoAlicante', { pos: [-11.9, 0.41, -1.6] }),
    cylinder(0.28, 0.18, 0.82, 8, 'barclayRossoAlicante', { pos: [-11.9, 0.41, 4.6] }),
    // Corner potted ficus tree
    cylinder(0.32, 0.24, 0.68, 8, 'barclayRossoAlicante', { pos: [-11.6, 0.34, -2.9] }),
    cylinder(0.08, 0.1, 1.5, 6, 'barclayTamoWood', { pos: [-11.6, 1.35, -2.9] }),
    dodecahedron(0.85, 'treeTuftOlive', { pos: [-11.6, 2.35, -2.9], scale: [1.0, 1.2, 1.0] }),
    // Front window-side seating group facing the huge colonnade windows (x = -9.0, z = 7.2)
    box([5.4, 0.03, 5.2], 'barclayScrollRug', { pos: [-9.0, 0.015, 7.2], receiveShadow: true }),
    box([1.8, 0.1, 1.05], 'barclayTamoWood', { pos: [-9.0, 0.34, 7.2] }),
    box([1.62, 0.28, 0.88], 'barclayTamoWood', { pos: [-9.0, 0.14, 7.2] }),
    cylinder(0.24, 0.14, 0.16, 8, 'barclayBrass', { pos: [-9.0, 0.47, 7.2] }),
    // Curved-arm sage-slate velvet sofa (z = 5.1) facing south colonnade windows
    box([2.72, 0.16, 0.78], 'barclayTamoWood', { pos: [-9.0, 0.08, 5.1] }),
    box([2.5, 0.32, 0.74], 'barclayLoungeUpholstery', { pos: [-9.0, 0.32, 5.1] }),
    box([2.76, 0.56, 0.18], 'barclayLoungeUpholstery', { pos: [-9.0, 0.56, 4.78] }),
    box([0.18, 0.48, 0.82], 'barclayLoungeUpholstery', { pos: [-10.34, 0.44, 5.1] }),
    box([0.18, 0.48, 0.82], 'barclayLoungeUpholstery', { pos: [-7.66, 0.44, 5.1] }),
    // Rear quiet reading group (x = -8.6, z = -1.2)
    box([4.2, 0.03, 3.8], 'barclayScrollRug', { pos: [-8.6, 0.015, -1.2], receiveShadow: true }),
    cylinder(0.58, 0.62, 0.62, 8, 'barclaySageDamask', { pos: [-8.6, 0.31, -1.0] }),
    cylinder(0.22, 0.12, 0.16, 8, 'barclayBrass', { pos: [-8.6, 0.7, -1.0] }),
  );
  colliders.push(
    collider([-12.05, 0.46, 1.0], [0.42, 0.46, 1.35]),
    propCollider([-11.9, 0.45, -1.6], [0.3, 0.45, 0.3]),
    propCollider([-11.9, 0.45, 4.6], [0.3, 0.45, 0.3]),
    collider([-11.6, 0.6, -2.9], [0.35, 0.6, 0.35]),
    collider([-9.0, 0.21, 7.2], [0.92, 0.21, 0.55]),
    collider([-9.0, 0.36, 5.1], [1.45, 0.36, 0.46]),
    collider([-8.6, 0.35, -1.0], [0.64, 0.35, 0.64]),
  );
  children.push(
    child(ochreChair, [-11.1, 0, 7.2], [0, Math.PI * 0.5, 0]),
    child(ochreChair, [-6.9, 0, 7.2], [0, -Math.PI * 0.5, 0]),
    child(ochreChair, [-7.2, 0, -2.1], [0, Math.PI * 0.2, 0]),
    child(ochreChair, [-10.0, 0, -2.1], [0, -Math.PI * 0.2, 0]),
  );

  // RIGHT SEATING AREA WING (local x = +5.1..+12.8 -> world -X): French Limestone & Gilt-Mirror Salon with huge colonnade windows
  parts.push(
    // Ornate tall gilt-framed mirror centered on outer east wall + flanking bronze/alabaster sconces
    box([0.14, 3.8, 2.4], 'barclayBrass', { pos: [12.72, 3.1, 3.6] }),
    box([0.08, 3.4, 2.0], 'barclayGlass', { pos: [12.63, 3.1, 3.6] }),
    box([0.14, 0.5, 0.16], 'barclayBrass', { pos: [12.7, 2.8, 1.4] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [12.6, 3.05, 1.4] }),
    box([0.14, 0.5, 0.16], 'barclayBrass', { pos: [12.7, 2.8, 5.8] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [12.6, 3.05, 5.8] }),
    // Potted indoor ficus trees in corners
    cylinder(0.32, 0.24, 0.68, 8, 'barclayRossoAlicante', { pos: [11.6, 0.34, -2.9] }),
    cylinder(0.08, 0.1, 1.5, 6, 'barclayTamoWood', { pos: [11.6, 1.35, -2.9] }),
    dodecahedron(0.85, 'treeTuftOlive', { pos: [11.6, 2.35, -2.9], scale: [1.0, 1.2, 1.0] }),
    cylinder(0.32, 0.24, 0.68, 8, 'barclayRossoAlicante', { pos: [11.7, 0.34, 9.8] }),
    cylinder(0.08, 0.1, 1.5, 6, 'barclayTamoWood', { pos: [11.7, 1.35, 9.8] }),
    dodecahedron(0.85, 'treeTuftOlive', { pos: [11.7, 2.35, 9.8], scale: [1.0, 1.2, 1.0] }),
    // Front window-side salon (x = 9.0, z = 7.2): scroll rug, sage-damask octagonal table & 4 ochre armchairs
    box([5.4, 0.03, 5.4], 'barclayScrollRug', { pos: [9.0, 0.015, 7.2], receiveShadow: true }),
    cylinder(0.68, 0.72, 0.62, 8, 'barclaySageDamask', { pos: [9.0, 0.31, 7.2] }),
    cylinder(0.28, 0.16, 0.18, 8, 'barclayBrass', { pos: [9.0, 0.7, 7.2] }),
    // Rear lounge seating (x = 8.8, z = -1.2): scroll rug, ochre velvet sofa, Tamo coffee table & 2 armchairs
    box([4.4, 0.03, 4.0], 'barclayScrollRug', { pos: [8.8, 0.015, -1.2], receiveShadow: true }),
    box([2.72, 0.16, 0.78], 'barclayTamoWood', { pos: [8.8, 0.08, -2.5] }),
    box([2.5, 0.32, 0.74], 'barclayOchreVelvet', { pos: [8.8, 0.32, -2.5] }),
    box([2.76, 0.56, 0.18], 'barclayOchreVelvet', { pos: [8.8, 0.56, -2.82] }),
    box([0.18, 0.48, 0.82], 'barclayOchreVelvet', { pos: [7.46, 0.44, -2.5] }),
    box([0.18, 0.48, 0.82], 'barclayOchreVelvet', { pos: [10.14, 0.44, -2.5] }),
    box([1.75, 0.1, 1.0], 'barclayTamoWood', { pos: [8.8, 0.34, -1.0] }),
    box([1.56, 0.28, 0.82], 'barclayTamoWood', { pos: [8.8, 0.14, -1.0] }),
    cylinder(0.24, 0.14, 0.16, 8, 'barclayBrass', { pos: [8.8, 0.47, -1.0] }),
  );
  colliders.push(
    collider([11.6, 0.6, -2.9], [0.35, 0.6, 0.35]),
    collider([11.7, 0.6, 9.8], [0.35, 0.6, 0.35]),
    collider([9.0, 0.35, 7.2], [0.72, 0.35, 0.72]),
    collider([8.8, 0.36, -2.5], [1.45, 0.36, 0.46]),
    collider([8.8, 0.21, -1.0], [0.9, 0.21, 0.52]),
  );
  children.push(
    child(ochreChair, [7.4, 0, 5.8], [0, Math.PI * 0.25, 0]),
    child(ochreChair, [7.4, 0, 8.6], [0, Math.PI * 0.75, 0]),
    child(ochreChair, [10.6, 0, 5.8], [0, -Math.PI * 0.25, 0]),
    child(ochreChair, [10.6, 0, 8.6], [0, -Math.PI * 0.75, 0]),
    child(ochreChair, [7.2, 0, -0.3], [0, Math.PI * 0.7, 0]),
    child(ochreChair, [10.4, 0, -0.3], [0, -Math.PI * 0.7, 0]),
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
  // + PERPENDICULAR HIGH-RISE OFFSHOOT (x = -14.8..-10.0, z = -19.25..-10.65)
  // Screened behind west foyer wall x = -6.8 so zero elevator doors are visible from entrance
  parts.push(
    // Perpendicular offshoot Rosso Alicante floor slab
    box([5.2, 0.5, 8.8], 'barclayRossoFloor', {
      pos: [-12.4, -0.25, -14.95],
      receiveShadow: true,
    }),
    // Main elevator hall north wall (local z = -5.55 -> world north) & east end wall (local x = -18.05)
    box([11.4, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-12.5, 2.4, -5.55],
      receiveShadow: true,
    }),
    box([0.5, 4.8, 5.6], 'barclayRossoAlicante', { pos: [-18.05, 2.4, -8.1], receiveShadow: true }),
    // Main elevator hall south wall split around perpendicular offshoot archway (x in [-14.4, -10.4])
    box([3.65, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-16.225, 2.4, -10.65],
      receiveShadow: true,
    }),
    box([3.6, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-8.6, 2.4, -10.65],
      receiveShadow: true,
    }),
    box([4.0, 0.65, 0.5], 'barclayRossoAlicante', {
      pos: [-12.4, 4.475, -10.65],
      receiveShadow: true,
    }),
    // Statuary bronze archway casing framing the perpendicular high-rise offshoot
    box([0.2, 4.28, 0.66], 'barclayBrass', { pos: [-14.42, 2.14, -10.65] }),
    box([0.2, 4.28, 0.66], 'barclayBrass', { pos: [-10.38, 2.14, -10.65] }),
    box([4.24, 0.22, 0.7], 'barclayBrass', { pos: [-12.4, 4.24, -10.65] }),
    // Dark granite baseboards, bronze chair-rail & crown trim (split around the 3 north low-rise elevator doors)
    box([3.55, 0.42, 0.16], 'barclayPlinth', { pos: [-16.2, 0.21, -10.38] }),
    box([3.55, 0.42, 0.16], 'barclayPlinth', { pos: [-8.6, 0.21, -10.38] }),
    box([1.67, 0.42, 0.16], 'barclayPlinth', { pos: [-17.165, 0.21, -5.82] }),
    box([0.54, 0.42, 0.16], 'barclayPlinth', { pos: [-13.8, 0.21, -5.82] }),
    box([0.54, 0.42, 0.16], 'barclayPlinth', { pos: [-11.0, 0.21, -5.82] }),
    box([1.67, 0.42, 0.16], 'barclayPlinth', { pos: [-7.635, 0.21, -5.82] }),
    box([0.16, 0.42, 5.0], 'barclayPlinth', { pos: [-17.78, 0.21, -8.1] }),
    box([3.55, 0.12, 0.14], 'barclayBrass', { pos: [-16.2, 1.05, -10.38] }),
    box([3.55, 0.12, 0.14], 'barclayBrass', { pos: [-8.6, 1.05, -10.38] }),
    box([1.67, 0.12, 0.14], 'barclayBrass', { pos: [-17.165, 1.05, -5.82] }),
    box([0.54, 0.12, 0.14], 'barclayBrass', { pos: [-13.8, 1.05, -5.82] }),
    box([0.54, 0.12, 0.14], 'barclayBrass', { pos: [-11.0, 1.05, -5.82] }),
    box([1.67, 0.12, 0.14], 'barclayBrass', { pos: [-7.635, 1.05, -5.82] }),
    box([11.2, 0.18, 0.22], 'barclayBrass', { pos: [-12.4, 4.46, -10.36] }),
    box([11.2, 0.18, 0.22], 'barclayBrass', { pos: [-12.4, 4.46, -5.84] }),
    // Coffered lower plaster ceiling (y = 4.65) + recessed cove light strips in main elevator hall
    box([11.6, 0.35, 5.6], 'barclayVaultPlaster', { pos: [-12.4, 4.65, -8.1], castShadow: false }),
    box([10.8, 0.12, 0.18], 'barclayLanternGlow', {
      pos: [-12.4, 4.46, -10.12],
      castShadow: false,
    }),
    box([10.8, 0.12, 0.18], 'barclayLanternGlow', { pos: [-12.4, 4.46, -6.08], castShadow: false }),
    // 2 frosted alabaster ceiling fixtures in main elevator hall
    box([1.1, 0.18, 1.1], 'barclayAlabasterGlow', { pos: [-10.4, 4.4, -8.1] }),
    box([1.28, 0.08, 1.28], 'barclayBrass', { pos: [-10.4, 4.48, -8.1] }),
    box([1.1, 0.18, 1.1], 'barclayAlabasterGlow', { pos: [-14.4, 4.4, -8.1] }),
    box([1.28, 0.08, 1.28], 'barclayBrass', { pos: [-14.4, 4.48, -8.1] }),
    // Directional signage: north low-rise bank (1-30) & south high-rise offshoot archway (31-58)
    plane(
      3.4,
      0.52,
      {
        sign: {
          label: 'FLOORS 1–30',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'LOW-RISE ELEVATORS',
        },
      },
      { pos: [-12.4, 3.88, -5.84], rot: [0, Math.PI, 0] },
    ),
    plane(
      3.4,
      0.52,
      {
        sign: {
          label: 'FLOORS 31–58',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'HIGH-RISE ELEVATORS',
        },
      },
      { pos: [-12.4, 3.86, -10.32] },
    ),
    // Far-east end-wall framed plaque & Tamo wood console table with alabaster lamp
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
    collider([-12.4, -0.25, -14.95], [2.6, 0.25, 4.4]),
    collider([-12.5, 2.4, -5.55], [5.7, 2.4, 0.28]),
    collider([-16.225, 2.4, -10.65], [1.85, 2.4, 0.28]),
    collider([-8.6, 2.4, -10.65], [1.8, 2.4, 0.28]),
    collider([-18.05, 2.4, -8.1], [0.28, 2.4, 2.8]),
    collider([-17.35, 0.46, -8.1], [0.35, 0.46, 1.08]),
  );

  // 3 lower-floor passenger elevators (floors 1–30) on the NORTH wall (local z = -5.82, facing south)
  // Middle elevator centered at local x = -12.4 directly opposite the perpendicular high-rise offshoot
  for (const ex of [-9.6, -12.4, -15.2]) {
    parts.push(
      box([1.85, 2.75, 0.12], 'barclayFiligreeElevator', { pos: [ex, 1.38, -5.82] }),
      box([0.22, 2.95, 0.24], 'barclayBrass', { pos: [ex - 1.02, 1.48, -5.88] }),
      box([0.22, 2.95, 0.24], 'barclayBrass', { pos: [ex + 1.02, 1.48, -5.88] }),
      box([2.26, 0.24, 0.26], 'barclayBrass', { pos: [ex, 2.95, -5.88] }),
      // Red LED "L" floor indicator plaque above each door
      box([0.48, 0.34, 0.12], 'castIron', { pos: [ex, 3.35, -5.88] }),
      box([0.22, 0.18, 0.14], 'cutCrimsonNeon', { pos: [ex, 3.35, -5.92] }),
    );
  }
  // Brass call-button stanchion plates between adjacent low-rise elevator doors
  for (const cx of [-11.0, -13.8]) {
    parts.push(
      box([0.22, 0.42, 0.08], 'barclayBrass', { pos: [cx, 1.25, -5.84] }),
      box([0.08, 0.08, 0.09], 'cutCrimsonNeon', { pos: [cx, 1.33, -5.86] }),
      box([0.08, 0.08, 0.09], 'barclayAlabasterGlow', { pos: [cx, 1.17, -5.86] }),
    );
  }

  // PERPENDICULAR HIGH-RISE ELEVATOR OFFSHOOT (local x = -14.8..-10.0, z = -19.25..-10.65)
  // West wall (local x = -10.0): 3 high-rise elevators servicing floors 31–58
  // East wall (local x = -14.8): bench + large archival mural depicting 10 Barclay Tower in old Manhattan
  parts.push(
    // Offshoot west, east & south end Rosso Alicante walls
    box([0.5, 4.8, 8.8], 'barclayRossoAlicante', {
      pos: [-10.0, 2.4, -14.95],
      receiveShadow: true,
    }),
    box([0.5, 4.8, 8.8], 'barclayRossoAlicante', {
      pos: [-14.8, 2.4, -14.95],
      receiveShadow: true,
    }),
    box([5.3, 4.8, 0.5], 'barclayRossoAlicante', {
      pos: [-12.4, 2.4, -19.25],
      receiveShadow: true,
    }),
    // Dark granite baseboards, bronze chair-rail & crown trim inside offshoot (split around the 3 west high-rise doors)
    box([0.16, 0.42, 0.72], 'barclayPlinth', { pos: [-10.28, 0.21, -11.11] }),
    box([0.16, 0.42, 0.19], 'barclayPlinth', { pos: [-10.28, 0.21, -13.825] }),
    box([0.16, 0.42, 0.19], 'barclayPlinth', { pos: [-10.28, 0.21, -16.275] }),
    box([0.16, 0.42, 0.52], 'barclayPlinth', { pos: [-10.28, 0.21, -18.89] }),
    box([0.16, 0.42, 8.4], 'barclayPlinth', { pos: [-14.52, 0.21, -14.95] }),
    box([4.4, 0.42, 0.16], 'barclayPlinth', { pos: [-12.4, 0.21, -18.98] }),
    box([0.14, 0.12, 0.72], 'barclayBrass', { pos: [-10.28, 1.05, -11.11] }),
    box([0.14, 0.12, 0.19], 'barclayBrass', { pos: [-10.28, 1.05, -13.825] }),
    box([0.14, 0.12, 0.19], 'barclayBrass', { pos: [-10.28, 1.05, -16.275] }),
    box([0.14, 0.12, 0.52], 'barclayBrass', { pos: [-10.28, 1.05, -18.89] }),
    box([0.14, 0.12, 8.4], 'barclayBrass', { pos: [-14.52, 1.05, -14.95] }),
    box([4.4, 0.12, 0.14], 'barclayBrass', { pos: [-12.4, 1.05, -18.98] }),
    box([0.22, 0.18, 8.4], 'barclayBrass', { pos: [-10.3, 4.46, -14.95] }),
    box([0.22, 0.18, 8.4], 'barclayBrass', { pos: [-14.5, 4.46, -14.95] }),
    // Lower plaster ceiling + recessed cove strips + 2 alabaster fixtures
    box([5.4, 0.35, 9.0], 'barclayVaultPlaster', {
      pos: [-12.4, 4.65, -14.95],
      castShadow: false,
    }),
    box([0.18, 0.12, 8.0], 'barclayLanternGlow', {
      pos: [-10.52, 4.46, -14.95],
      castShadow: false,
    }),
    box([0.18, 0.12, 8.0], 'barclayLanternGlow', {
      pos: [-14.28, 4.46, -14.95],
      castShadow: false,
    }),
    box([1.05, 0.18, 1.05], 'barclayAlabasterGlow', { pos: [-12.4, 4.4, -13.1] }),
    box([1.22, 0.08, 1.22], 'barclayBrass', { pos: [-12.4, 4.48, -13.1] }),
    box([1.05, 0.18, 1.05], 'barclayAlabasterGlow', { pos: [-12.4, 4.4, -17.0] }),
    box([1.22, 0.08, 1.22], 'barclayBrass', { pos: [-12.4, 4.48, -17.0] }),
    // High-rise signage above the 3 west-wall elevators
    plane(
      3.4,
      0.52,
      {
        sign: {
          label: 'FLOORS 31–58',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'HIGH-RISE ELEVATORS',
        },
      },
      { pos: [-10.3, 3.86, -15.05], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // South end-wall residential tower plaque
    box([2.55, 0.88, 0.1], 'barclayBrass', { pos: [-12.4, 2.6, -18.96] }),
    plane(
      2.35,
      0.7,
      {
        sign: {
          label: 'TOWER RESIDENCES',
          bg: '#2a1410',
          fg: '#f2d9a0',
          subtitle: 'FLOORS 31–58',
        },
      },
      { pos: [-12.4, 2.6, -18.9] },
    ),
    // EAST WALL (local x = -14.8, facing west toward high-rise elevators): large 10 Barclay in Old Manhattan mural
    box([0.12, 2.62, 5.84], 'barclayBrass', { pos: [-14.52, 2.68, -15.05] }),
    plane(5.6, 2.4, 'barclayOldManhattanMural', {
      pos: [-14.44, 2.68, -15.05],
      rot: [0, Math.PI * 0.5, 0],
    }),
    // Paired bronze/alabaster sconces flanking the Old Manhattan mural
    box([0.14, 0.52, 0.16], 'barclayBrass', { pos: [-14.48, 2.48, -11.75] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [-14.38, 2.74, -11.75] }),
    box([0.14, 0.52, 0.16], 'barclayBrass', { pos: [-14.48, 2.48, -18.35] }),
    cylinder(0.16, 0.11, 0.34, 8, 'barclayAlabasterGlow', { pos: [-14.38, 2.74, -18.35] }),
    // Plush curved-arm ochre velvet & Tamo wood bench centered beneath the mural opposite the high-rise elevators
    box([0.78, 0.44, 2.8], 'barclayOchreVelvet', { pos: [-13.95, 0.32, -15.05] }),
    box([0.72, 0.16, 2.72], 'barclayTamoWood', { pos: [-13.95, 0.08, -15.05] }),
    box([0.78, 0.62, 0.18], 'barclayOchreVelvet', { pos: [-13.95, 0.44, -13.63] }),
    box([0.78, 0.62, 0.18], 'barclayOchreVelvet', { pos: [-13.95, 0.44, -16.47] }),
  );
  colliders.push(
    collider([-10.0, 2.4, -14.95], [0.28, 2.4, 4.4]),
    collider([-14.8, 2.4, -14.95], [0.28, 2.4, 4.4]),
    collider([-12.4, 2.4, -19.25], [2.6, 2.4, 0.28]),
    collider([-13.95, 0.3, -15.05], [0.42, 0.3, 1.48]),
  );

  // 3 high-rise passenger elevators (floors 31–58) on the WEST wall of the offshoot (local x = -10.25, facing east)
  for (const ez of [-12.6, -15.05, -17.5]) {
    parts.push(
      box([1.85, 2.75, 0.12], 'barclayFiligreeElevator', {
        pos: [-10.25, 1.38, ez],
        rot: [0, -Math.PI * 0.5, 0],
      }),
      box([0.24, 2.95, 0.22], 'barclayBrass', { pos: [-10.31, 1.48, ez - 1.02] }),
      box([0.24, 2.95, 0.22], 'barclayBrass', { pos: [-10.31, 1.48, ez + 1.02] }),
      box([0.26, 0.24, 2.26], 'barclayBrass', { pos: [-10.31, 2.95, ez] }),
      // Red LED "L" floor indicator plaque above each high-rise door
      box([0.12, 0.34, 0.48], 'castIron', { pos: [-10.31, 3.35, ez] }),
      box([0.14, 0.18, 0.22], 'cutCrimsonNeon', { pos: [-10.35, 3.35, ez] }),
    );
  }
  // Brass call-button stanchion plates centered in the piers between adjacent high-rise elevator doors
  for (const cz of [-13.825, -16.275]) {
    parts.push(
      box([0.08, 0.42, 0.14], 'barclayBrass', { pos: [-10.27, 1.25, cz] }),
      box([0.09, 0.08, 0.07], 'cutCrimsonNeon', { pos: [-10.29, 1.33, cz] }),
      box([0.09, 0.08, 0.07], 'barclayAlabasterGlow', { pos: [-10.29, 1.17, cz] }),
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
      pointLight([2.6, 3.6, 7.6], 0xffd594, 9, 16, 1.8),
      pointLight([-9.0, 5.2, 6.8], 0xffe0b0, 11, 18, 1.75),
      pointLight([-9.0, 4.8, 0.2], 0xffd594, 10, 16, 1.8),
      pointLight([9.0, 5.2, 6.8], 0xffe0b0, 11, 18, 1.75),
      pointLight([9.0, 4.8, 0.2], 0xffd89c, 10, 16, 1.8),
      pointLight([0, 4.8, -8.0], 0xffcf94, 12, 18, 1.75),
      pointLight([-10.4, 4.0, -8.1], 0xffd296, 10, 15, 1.8),
      pointLight([-14.4, 4.0, -8.1], 0xffd296, 10, 15, 1.8),
      pointLight([-12.4, 3.85, -15.05], 0xffd699, 12, 18, 1.7),
    ],
    halos: [
      halo([-3.5, 2.55, 10.4], [1.4, 1.1], 0xffd58a, 0.34),
      halo([3.5, 2.55, 10.4], [1.4, 1.1], 0xffd58a, 0.34),
      halo([-9.0, 6.48, 6.8], [1.9, 1.3], 0xffe0b0, 0.24),
      halo([-9.0, 6.48, 0.6], [1.9, 1.3], 0xffe0b0, 0.24),
      halo([9.0, 6.48, 6.8], [1.9, 1.3], 0xffe0b0, 0.24),
      halo([9.0, 6.48, 0.6], [1.9, 1.3], 0xffe0b0, 0.24),
      halo([0, 5.3, -8.0], [2.4, 1.6], 0xffe0b0, 0.26),
      halo([-3.6, 3.05, -11.58], [1.0, 0.9], 0xffd89c, 0.28),
      halo([3.6, 3.05, -11.58], [1.0, 0.9], 0xffd89c, 0.28),
      halo([-10.4, 4.35, -8.1], [1.8, 1.2], 0xffe0b0, 0.24),
      halo([-14.4, 4.35, -8.1], [1.8, 1.2], 0xffe0b0, 0.24),
      halo([-12.4, 4.35, -13.1], [1.8, 1.2], 0xffe0b0, 0.24),
      halo([-12.4, 4.35, -17.0], [1.8, 1.2], 0xffe0b0, 0.24),
      halo([-14.32, 2.74, -11.75], [0.9, 0.8], 0xffd89c, 0.24),
      halo([-14.32, 2.74, -18.35], [0.9, 0.8], 0xffd89c, 0.24),
    ],
    children,
  };
}
