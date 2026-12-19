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
  pointedArch,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import { createElevatorDoorBayBlueprint } from '@/world/prefabs/InteriorFurniture';

/**
 * Woolworth Building First-Floor Lobby (233 Broadway — "Cathedral of Commerce"):
 * Photo-grounded Cass Gilbert interior:
 * - Diagonal cream/honey marble floor with terracotta cabochon intersections
 * - Rich veined Skyros marble cruciform arcade piers with polychrome grotesque corbels
 * - Shimmering gold/teal/cobalt Byzantine mosaic vaults, central starburst crossing dome
 *   & deeply coffered flat side-aisle ceilings (no hanging nave chandeliers blocking vault sightline)
 * - Off-axis octagonal verdigris-bronze security desk & "233" bronze building directory board
 * - Tiffany etched-bronze elevators with pierced Gothic transoms, Cutler mail chute & floor-dial board
 * - Grand 16-step dark grey-purple marble stair rising beneath the amber-gold stained-glass skylight
 * - Mezzanine with crimson runners, Commerce & Labor lunette murals & Irving National Bank portal/clock
 */
export function createWoolworthLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Diagonal diamond marble floor (y = 0 walkable surface)
  parts.push(
    box([26.0, 0.5, 34.35], 'woolworthLobbyFloor', {
      pos: [0, -0.25, 0.175],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([0, -0.25, 0.175], [13.0, 0.25, 17.175]));

  // Perimeter Skyros marble walls + lower dark bronze wainscot trim (entrance wall split for x in [-1.55, +1.55])
  parts.push(
    box([26.8, 12.2, 0.6], 'woolworthSkyrosMarble', { pos: [0, 6.1, -17.1], receiveShadow: true }),
    box([11.85, 12.2, 0.6], 'woolworthSkyrosMarble', {
      pos: [-7.475, 6.1, 17.1],
      receiveShadow: true,
    }),
    box([11.85, 12.2, 0.6], 'woolworthSkyrosMarble', {
      pos: [7.475, 6.1, 17.1],
      receiveShadow: true,
    }),
    box([3.1, 8.4, 0.6], 'woolworthSkyrosMarble', { pos: [0, 8.0, 17.1], receiveShadow: true }),
    box([0.6, 12.2, 34.8], 'woolworthSkyrosMarble', { pos: [-13.1, 6.1, 0], receiveShadow: true }),
    box([0.6, 12.2, 34.8], 'woolworthSkyrosMarble', { pos: [13.1, 6.1, 0], receiveShadow: true }),
    box([25.8, 0.55, 0.2], 'darkMetal', { pos: [0, 0.275, -16.75] }),
    box([0.2, 0.55, 33.8], 'darkMetal', { pos: [-12.75, 0.275, 0] }),
    box([0.2, 0.55, 33.8], 'darkMetal', { pos: [12.75, 0.275, 0] }),
  );
  colliders.push(
    collider([0, 6.0, -17.1], [13.4, 6.0, 0.35]),
    collider([-7.475, 6.0, 17.1], [5.925, 6.0, 0.35]),
    collider([7.475, 6.0, 17.1], [5.925, 6.0, 0.35]),
    collider([0, 8.0, 17.1], [1.55, 4.2, 0.35]),
    collider([-13.1, 6.0, 0], [0.35, 6.0, 17.4]),
    collider([13.1, 6.0, 0], [0.35, 6.0, 17.4]),
  );

  // Side aisles: flat deeply coffered gilded bronze & blue-green ceilings
  // Central nave: Byzantine rosette mosaic barrel vault + starburst dome + skylight over staircase
  parts.push(
    box([7.4, 0.45, 34.0], 'woolworthSideCoffer', { pos: [-9.3, 8.8, 0], castShadow: false }),
    box([7.4, 0.45, 34.0], 'woolworthSideCoffer', { pos: [9.3, 8.8, 0], castShadow: false }),
    // Sloped mosaic barrel-vault haunches
    box([3.2, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [-5.8, 10.6, 0],
      rot: [0, 0, 0.68],
      castShadow: false,
    }),
    box([3.2, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [5.8, 10.6, 0],
      rot: [0, 0, -0.68],
      castShadow: false,
    }),
    box([3.4, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [-3.4, 12.25, 0],
      rot: [0, 0, 0.34],
      castShadow: false,
    }),
    box([3.4, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [3.4, 12.25, 0],
      rot: [0, 0, -0.34],
      castShadow: false,
    }),
    // Crown vault cap south of crossing & north behind skylight
    box([6.4, 0.45, 11.4], 'woolworthByzantineMosaic', {
      pos: [0, 13.25, 11.2],
      castShadow: false,
    }),
    box([6.4, 0.45, 4.0], 'woolworthByzantineMosaic', {
      pos: [0, 13.25, -15.2],
      castShadow: false,
    }),
    // Central crossing radial gold-and-teal starburst mosaic dome medallion (z = 0.6)
    box([6.6, 0.36, 9.8], 'woolworthStarburstDome', { pos: [0, 13.22, 0.6], castShadow: false }),
    // Large amber-gold leaded stained-glass skylight positioned directly over the grand staircase & mezzanine (z = -5.0..-13.5)
    box([6.6, 0.25, 8.5], 'woolworthStainedSkylight', {
      pos: [0, 13.15, -9.25],
      castShadow: false,
    }),
    // Gilded skylight frame trim & warm concealed cornice cove uplights
    box([6.9, 0.42, 0.35], 'goldAccent', { pos: [0, 12.95, -5.0], castShadow: false }),
    box([6.9, 0.42, 0.35], 'goldAccent', { pos: [0, 12.95, -13.5], castShadow: false }),
    box([0.35, 0.42, 8.5], 'goldAccent', { pos: [-3.35, 12.95, -9.25], castShadow: false }),
    box([0.35, 0.42, 8.5], 'goldAccent', { pos: [3.35, 12.95, -9.25], castShadow: false }),
    box([0.22, 0.14, 30.0], 'woolworthLanternGlow', { pos: [-5.1, 9.18, 0], castShadow: false }),
    box([0.22, 0.14, 30.0], 'woolworthLanternGlow', { pos: [5.1, 9.18, 0], castShadow: false }),
  );

  // Cruciform Skyros marble arcade piers, gilded ribs, wall sconces & grotesque corbels
  const pierZs = [11.2, 5.6, 0.0, -4.4] as const;
  for (const pz of pierZs) {
    for (const side of [-1, 1] as const) {
      const px = side * 5.8;
      parts.push(
        box([1.35, 0.65, 1.35], 'darkMetal', { pos: [px, 0.325, pz] }),
        box([1.1, 8.2, 1.1], 'woolworthSkyrosMarble', {
          pos: [px, 4.75, pz],
          castShadow: true,
          receiveShadow: true,
        }),
        cylinder(0.16, 0.16, 8.0, 6, 'woolworthGildedCorbel', {
          pos: [px - side * 0.56, 4.75, pz],
        }),
        box([1.42, 0.42, 1.42], 'woolworthGildedCorbel', { pos: [px, 8.95, pz] }),
        // Polychrome grotesque corbel tribute figures (Cass Gilbert & F.W. Woolworth)
        dodecahedron(0.32, 'woolworthGildedCorbel', {
          pos: [px - side * 0.92, 8.45, pz],
          scale: [0.9, 1.25, 0.9],
        }),
        // Rectangular frosted-glass bronze wall sconce mounted on nave face of pier
        box([0.16, 0.56, 0.28], 'woolworthLanternGlow', { pos: [px - side * 0.6, 3.2, pz] }),
        box([0.2, 0.12, 0.34], 'goldAccent', { pos: [px - side * 0.6, 3.5, pz] }),
        box([0.2, 0.12, 0.34], 'goldAccent', { pos: [px - side * 0.6, 2.9, pz] }),
      );
      colliders.push(collider([px, 4.5, pz], [0.68, 4.5, 0.68]));
    }

    parts.push(
      box([11.8, 0.32, 0.42], 'goldAccent', { pos: [0, 12.78, pz], castShadow: false }),
      pointedArch(11.6, 3.6, 0.4, 'goldAccent', {
        pos: [0, 9.1, pz],
        archWidthRatio: 0.84,
        springRatio: 0.35,
        apexRatio: 0.95,
        castShadow: false,
      }),
    );
  }

  for (let i = 0; i < pierZs.length - 1; i += 1) {
    const midZ = (pierZs[i] + pierZs[i + 1]) * 0.5;
    const span = Math.abs(pierZs[i] - pierZs[i + 1]);
    for (const side of [-1, 1] as const) {
      parts.push(
        pointedArch(span, 3.2, 0.42, 'woolworthSkyrosMarble', {
          pos: [side * 5.8, 7.6, midZ],
          rot: [0, Math.PI * 0.5, 0],
          archWidthRatio: 0.78,
          springRatio: 0.4,
          apexRatio: 0.92,
          castShadow: false,
        }),
      );
    }
  }

  // Off-axis octagonal verdigris-bronze security/concierge desk (keeps x = 0 aisle raycast clear)
  parts.push(
    cylinder(1.05, 1.12, 1.02, 8, 'woolworthVerdigrisDesk', { pos: [-3.4, 0.51, 5.2] }),
    cylinder(1.16, 1.16, 0.1, 8, 'woolworthSkyrosMarble', { pos: [-3.4, 1.06, 5.2] }),
    cylinder(1.1, 1.1, 0.08, 8, 'goldAccent', { pos: [-3.4, 0.08, 5.2] }),
    // Tall glass-and-bronze "233" building directory board mounted opposite on east pier face
    box([0.16, 2.35, 1.55], 'goldAccent', { pos: [5.16, 2.2, 5.6] }),
    box([0.1, 2.15, 1.38], 'woolworthDirectoryBoard', { pos: [5.07, 2.2, 5.6] }),
  );
  colliders.push(collider([-3.4, 0.58, 5.2], [1.14, 0.58, 1.14]));

  // Tiffany etched-bronze elevator banks + brass floor-dial indicator board + Cutler mail chute
  const elevatorBay = createElevatorDoorBayBlueprint('woolworthElevatorBronze', 'goldAccent');
  for (const ez of [8.4, 2.8, -2.2]) {
    children.push(
      child(elevatorBay, [-12.68, 0, ez], [0, Math.PI * 0.5, 0]),
      child(elevatorBay, [12.68, 0, ez], [0, -Math.PI * 0.5, 0]),
    );
  }
  parts.push(
    // Historic ornate gilded Cutler mail chute + floor-dial indicator board
    box([0.28, 7.2, 0.44], 'goldAccent', { pos: [-12.65, 3.6, 5.6] }),
    box([0.34, 0.9, 0.58], 'darkMetal', { pos: [-12.62, 1.15, 5.6] }),
    box([0.18, 1.5, 0.72], 'darkMetal', { pos: [-12.65, 2.3, 4.6] }),
    box([0.12, 1.28, 0.56], 'goldAccent', { pos: [-12.56, 2.3, 4.6] }),
  );

  // Walkable 16-step grand dark grey-purple marble staircase (z = -3.8 -> -11.0 to y = 3.6m)
  const stairSteps = 16;
  const stepRise = 3.6 / stairSteps;
  const stepDepth = 0.45;
  const stairWidth = 6.8;
  for (let i = 0; i < stairSteps; i += 1) {
    const topY = (i + 1) * stepRise;
    const zCenter = -4.025 - i * stepDepth;
    const treadWidth = i === 0 ? stairWidth + 0.9 : stairWidth;
    parts.push(
      box([treadWidth, topY, stepDepth + 0.04], 'woolworthStairMarble', {
        pos: [0, topY * 0.5, zCenter],
        receiveShadow: true,
      }),
    );
    colliders.push(
      collider([0, topY * 0.5, zCenter], [treadWidth * 0.5, topY * 0.5, stepDepth * 0.5]),
    );
  }
  // Marble balustrades, Gothic cast-bronze panels & center brass handrail
  for (const side of [-1, 1] as const) {
    parts.push(
      box([0.42, 1.08, 0.54], 'goldAccent', { pos: [side * 3.58, 0.54, -3.9] }),
      box([0.28, 0.92, 8.2], 'woolworthSkyrosMarble', {
        pos: [side * 3.58, 2.55, -7.5],
        rot: [0.46, 0, 0],
      }),
      box([0.34, 0.14, 8.25], 'goldAccent', {
        pos: [side * 3.58, 3.05, -7.5],
        rot: [0.46, 0, 0],
      }),
    );
    colliders.push(collider([side * 3.58, 2.2, -7.5], [0.22, 2.2, 3.7]));
  }

  // Mezzanine balcony (y = 3.6m, z = -11.2..-16.8) with crimson runners & filigree bronze balconies
  parts.push(
    box([25.6, 0.4, 5.6], 'woolworthSkyrosMarble', { pos: [0, 3.4, -14.0], receiveShadow: true }),
    box([24.4, 0.03, 2.2], 'woolworthMezzCarpet', { pos: [0, 3.615, -13.9] }),
    // Left & right projecting bronze filigree mezzanine balcony balustrades
    box([9.2, 1.05, 0.28], 'woolworthElevatorBronze', { pos: [-8.2, 4.125, -11.35] }),
    box([9.2, 0.12, 0.38], 'goldAccent', { pos: [-8.2, 4.68, -11.35] }),
    box([9.2, 1.05, 0.28], 'woolworthElevatorBronze', { pos: [8.2, 4.125, -11.35] }),
    box([9.2, 0.12, 0.38], 'goldAccent', { pos: [8.2, 4.68, -11.35] }),
    // West mezzanine back wall: round-arched Irving National Bank portal, circular clock & flanking tracery windows
    pointedArch(6.0, 5.0, 0.42, 'woolworthSkyrosMarble', {
      pos: [0, 3.6, -16.6],
      archWidthRatio: 0.72,
      springRatio: 0.62,
      apexRatio: 0.94,
    }),
    box([3.8, 4.2, 0.16], 'woolworthElevatorBronze', { pos: [0, 5.7, -16.68] }),
    cylinder(0.86, 0.86, 0.18, 12, 'goldAccent', {
      pos: [0, 9.25, -16.58],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.68, 0.68, 0.22, 12, 'barclayAlabasterGlow', {
      pos: [0, 9.25, -16.56],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    // Flanking Gothic-tracery arched windows on mezzanine rear wall
    box([2.8, 4.2, 0.2], 'woolworthStainedSkylight', { pos: [-6.4, 6.4, -16.68] }),
    box([2.8, 4.2, 0.2], 'woolworthStainedSkylight', { pos: [6.4, 6.4, -16.68] }),
    plane(
      5.4,
      0.95,
      {
        sign: {
          label: 'THE WOOLWORTH BUILDING',
          bg: '#1a130c',
          fg: '#f5dc96',
          subtitle: '1913 · CATHEDRAL OF COMMERCE',
        },
      },
      { pos: [0, 10.65, -16.62] },
    ),
    // Mezzanine transept murals: "COMMERCE" (west) & "LABOR" (east) above gilded trefoil niches
    box([0.22, 3.6, 5.0], 'woolworthMuralCommerce', { pos: [-12.66, 7.2, -14.0] }),
    box([0.24, 0.22, 5.3], 'goldAccent', { pos: [-12.62, 5.32, -14.0] }),
    box([0.22, 3.6, 5.0], 'woolworthMuralLabor', { pos: [12.66, 7.2, -14.0] }),
    box([0.24, 0.22, 5.3], 'goldAccent', { pos: [12.62, 5.32, -14.0] }),
  );
  colliders.push(
    collider([0, 3.4, -14.0], [12.8, 0.2, 2.8]),
    collider([-8.2, 4.2, -11.35], [4.6, 0.6, 0.2]),
    collider([8.2, 4.2, -11.35], [4.6, 0.6, 0.2]),
  );

  // 233 Broadway Exit Vestibule at z = +16.4 (open center x in [-1.55, +1.55] meets exterior revolving door)
  parts.push(
    box([2.35, 4.4, 0.2], 'fourSeasonsGlass', { pos: [-2.725, 2.2, 16.68] }),
    box([2.35, 4.4, 0.2], 'fourSeasonsGlass', { pos: [2.725, 2.2, 16.68] }),
    box([7.2, 3.6, 0.18], 'woolworthStainedSkylight', { pos: [0, 7.4, 16.68] }),
    box([8.4, 0.35, 0.6], 'goldAccent', { pos: [0, 4.45, 16.5] }),
    plane(
      4.2,
      0.78,
      {
        sign: {
          label: '233 BROADWAY EXIT',
          bg: '#1c1813',
          fg: '#ebd08a',
          subtitle: 'THE WOOLWORTH BUILDING',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 5.15, 16.55], rot: [0, Math.PI, 0] },
    ),
  );

  return {
    name: 'Woolworth_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([0, 11.4, 0.6], 0xffe2a3, 16, 30, 1.7),
      pointLight([0, 11.2, -9.2], 0xffd98a, 15, 24, 1.7),
      pointLight([-9.2, 5.2, 4.0], 0xffd088, 9, 18, 1.8),
      pointLight([9.2, 5.2, 4.0], 0xffd088, 9, 18, 1.8),
      pointLight([0, 6.2, -13.6], 0xffcf82, 11, 20, 1.8),
      pointLight([0, 5.8, 11.0], 0xffd896, 10, 20, 1.8),
    ],
    halos: [
      halo([0, 12.2, -9.25], [6.4, 3.4], 0xffe09c, 0.24),
      halo([0, 12.0, 0.6], [4.6, 2.8], 0xffe2a0, 0.16),
    ],
    children,
  };
}
