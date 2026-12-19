import { type Blueprint, box, collider, type MeshPartSpec, plane } from '@/world/core/Blueprint';

/**
 * Adds a faceted WPA Art Deco / Federalist sculpted limestone corner eagle at the
 * 6th-floor cornice parapet of 90 Church Street.
 */
function addLimestoneEagle(
  parts: MeshPartSpec[],
  x: number,
  y: number,
  z: number,
  rotY: number,
): void {
  parts.push(
    // Stepped classical pedestal plinth
    box([1.9, 0.85, 1.9], 'church90CarvedStone', {
      pos: [x, y + 0.42, z],
      rot: [0, rotY, 0],
    }),
    // Sculpted eagle torso & folded talons
    box([0.92, 1.85, 0.96], 'church90CarvedStone', {
      pos: [x, y + 1.65, z],
      rot: [0, rotY, 0],
      castShadow: true,
    }),
    // Crowned eagle head & beak crest
    box([0.62, 0.72, 0.78], 'church90CarvedStone', {
      pos: [x, y + 2.85, z],
      rot: [0, rotY, 0],
    }),
  );

  // Pair of spread geometric limestone wings perpendicular to eagle facing direction
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  for (const side of [-1, 1] as const) {
    parts.push(
      box([0.36, 1.75, 1.15], 'church90CarvedStone', {
        pos: [x + side * cos * 0.72, y + 1.92, z - side * sin * 0.72],
        rot: [0, rotY, -side * 0.36],
        castShadow: true,
      }),
    );
  }
}

/**
 * 90 Church Street (United States Post Office – Church Street Station & Federal Office Building):
 * Designed 1935–37 by Cross & Cross, Pennington, Lewis & Mills & Louis A. Simon in a monumental
 * blend of Classical Revival and PWA/WPA Federalist Art Deco, filling the block on the west side of
 * Church Street between Barclay St & Vesey St (`x in [-106.0, -70.6]`, `z in [+10.0, +46.0]`):
 * - Rusticated grey granite ground-story plinth with aluminum-grilled federal windows & grand portals
 * - 6-story Indiana limestone block encircled by giant fluted classical pilasters, triglyphs & eagles
 * - Recessed 15-story H-shaped upper limestone tower with open Church St light court & corner acroteria
 */
export function createChurchStreetPostOfficeBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // =========================================================================
    // 1. MONUMENTAL RUSTICATED GRANITE BASE & CLASSICAL PORTALS (y = 0..7.6m)
    // =========================================================================
    box([35.4, 7.2, 36.0], 'stPetersGranite', {
      pos: [-88.3, 3.6, 28.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([36.0, 1.3, 36.6], 'stPetersGranite', { pos: [-88.3, 0.65, 28.0] }),
    box([36.2, 0.7, 36.8], 'church90CarvedStone', { pos: [-88.3, 7.4, 28.0] }),

    // North Entrance Portal facing Barclay Street (-Z at x = -84.0, z = 10.0)
    box([5.2, 0.18, 0.55], 'stPetersSmoothGranite', { pos: [-84.0, 0.09, 9.35] }),
    box([5.2, 0.36, 0.5], 'stPetersSmoothGranite', { pos: [-84.0, 0.18, 9.65] }),
    box([5.2, 0.54, 0.45], 'stPetersSmoothGranite', { pos: [-84.0, 0.27, 9.95] }),
    box([0.9, 6.2, 0.55], 'church90CarvedStone', { pos: [-86.1, 3.6, 9.85] }),
    box([0.9, 6.2, 0.55], 'church90CarvedStone', { pos: [-81.9, 3.6, 9.85] }),
    box([5.6, 1.15, 0.42], 'church90CarvedStone', { pos: [-84.0, 6.25, 9.92] }),
    box([3.4, 5.1, 0.22], 'fourSeasonsLobbyGlow', { pos: [-84.0, 3.1, 9.94] }),
    box([3.4, 0.26, 0.28], 'church90AluminumGrille', { pos: [-84.0, 3.9, 9.88] }),
    box([0.95, 0.55, 0.22], 'barclayBrass', { pos: [-84.0, 5.18, 9.82] }),
    plane(
      4.8,
      0.78,
      {
        sign: {
          label: 'UNITED STATES POST OFFICE',
          subtitle: 'CHURCH STREET STATION · 90 CHURCH ST',
          bg: '#e2dac9',
          fg: '#2b2722',
        },
      },
      { pos: [-84.0, 6.25, 9.7], rot: [0, Math.PI, 0] },
    ),

    // East Entrance Portal facing Church Street (+X at x = -70.6, z = 24.0)
    box([0.55, 0.18, 5.2], 'stPetersSmoothGranite', { pos: [-69.95, 0.09, 24.0] }),
    box([0.5, 0.36, 5.2], 'stPetersSmoothGranite', { pos: [-70.25, 0.18, 24.0] }),
    box([0.45, 0.54, 5.2], 'stPetersSmoothGranite', { pos: [-70.55, 0.27, 24.0] }),
    box([0.55, 6.2, 0.9], 'church90CarvedStone', { pos: [-70.48, 3.6, 21.9] }),
    box([0.55, 6.2, 0.9], 'church90CarvedStone', { pos: [-70.48, 3.6, 26.1] }),
    box([0.52, 1.15, 5.6], 'church90CarvedStone', { pos: [-70.48, 6.25, 24.0] }),
    box([0.22, 5.1, 3.4], 'fourSeasonsLobbyGlow', { pos: [-70.56, 3.1, 24.0] }),
    box([0.28, 0.26, 3.4], 'church90AluminumGrille', { pos: [-70.5, 3.9, 24.0] }),
    box([0.22, 0.55, 0.95], 'barclayBrass', { pos: [-70.44, 5.18, 24.0] }),
    plane(
      4.8,
      0.78,
      {
        sign: {
          label: 'UNITED STATES POST OFFICE',
          subtitle: '90 CHURCH ST · FEDERAL BUILDING',
          bg: '#e2dac9',
          fg: '#2b2722',
        },
      },
      { pos: [-70.2, 6.25, 24.0], rot: [0, Math.PI * 0.5, 0] },
    ),

    // =========================================================================
    // 2. 6-STORY CLASSICAL INDIANA LIMESTONE COLONNADE BLOCK (y = 7.6..30.5m)
    // =========================================================================
    box([35.2, 20.6, 35.8], 'church90Limestone', {
      pos: [-88.3, 17.9, 28.0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Monumental Classical Corner Piers (NE, SE, NW)
    box([2.4, 20.8, 2.4], 'church90CarvedStone', { pos: [-71.2, 18.0, 10.6] }),
    box([2.4, 20.8, 2.4], 'church90CarvedStone', { pos: [-71.2, 18.0, 45.4] }),
    box([2.4, 20.8, 2.4], 'church90CarvedStone', { pos: [-105.4, 18.0, 10.6] }),

    // Stepped Architrave, Doric Frieze Belt & Heavy Overhanging Classical Cornice
    box([36.2, 0.7, 36.8], 'church90CarvedStone', { pos: [-88.3, 27.75, 28.0] }),
    box([36.0, 1.35, 36.6], 'church90CarvedStone', { pos: [-88.3, 28.5, 28.0] }),
    box([37.2, 0.95, 37.8], 'church90CarvedStone', {
      pos: [-88.3, 29.35, 28.0],
      castShadow: true,
    }),
    box([35.6, 0.9, 36.2], 'church90CarvedStone', { pos: [-88.3, 30.1, 28.0] }),

    // =========================================================================
    // 3. RECESSED H-SHAPED 15-STORY LIMESTONE TOWER (y = 29.6..65.0m)
    // =========================================================================
    // North Wing (Barclay St side, z in [12.5..23.1], east face at x = -73.8)
    box([29.0, 29.6, 10.6], 'church90UpperLimestone', {
      pos: [-88.3, 44.4, 17.8],
      castShadow: true,
      receiveShadow: true,
    }),
    // South Wing (Vesey St side, z in [32.9..43.5], east face at x = -73.8)
    box([29.0, 29.6, 10.6], 'church90UpperLimestone', {
      pos: [-88.3, 44.4, 38.2],
      castShadow: true,
      receiveShadow: true,
    }),
    // Recessed Central Connecting Spine (creating 4.5m deep east light court at z = 28.0)
    box([20.0, 29.6, 10.4], 'church90UpperLimestone', {
      pos: [-88.3, 44.4, 28.0],
      castShadow: true,
      receiveShadow: true,
    }),
    // 15th-floor upper classical cornice capping both wings & central spine
    box([29.8, 1.0, 11.4], 'church90CarvedStone', { pos: [-88.3, 59.6, 17.8] }),
    box([29.8, 1.0, 11.4], 'church90CarvedStone', { pos: [-88.3, 59.6, 38.2] }),
    box([20.8, 1.0, 11.2], 'church90CarvedStone', { pos: [-88.3, 59.6, 28.0] }),
    // Recessed mechanical penthouse
    box([18.0, 5.0, 14.0], 'church90CarvedStone', { pos: [-88.3, 62.5, 28.0] }),
    box([18.3, 2.2, 14.3], 'church90AluminumGrille', { pos: [-88.3, 62.8, 28.0] }),
  ];

  // Recessed tall federal postal-hall windows with vertical aluminum grilles along Barclay St & Church St
  for (const wx of [-102.0, -98.0, -94.0, -90.0, -78.0, -74.0]) {
    parts.push(
      box([2.2, 4.3, 0.2], 'fourSeasonsLobbyGlow', { pos: [wx, 3.6, 9.94] }),
      box([0.2, 4.5, 0.26], 'church90AluminumGrille', { pos: [wx - 0.55, 3.6, 9.9] }),
      box([0.2, 4.5, 0.26], 'church90AluminumGrille', { pos: [wx + 0.55, 3.6, 9.9] }),
      box([2.5, 0.35, 0.32], 'church90CarvedStone', { pos: [wx, 5.9, 9.88] }),
    );
  }
  for (const wz of [13.8, 17.6, 30.4, 34.2, 38.0, 42.0]) {
    parts.push(
      box([0.2, 4.3, 2.2], 'fourSeasonsLobbyGlow', { pos: [-70.56, 3.6, wz] }),
      box([0.26, 4.5, 0.2], 'church90AluminumGrille', { pos: [-70.52, 3.6, wz - 0.55] }),
      box([0.26, 4.5, 0.2], 'church90AluminumGrille', { pos: [-70.52, 3.6, wz + 0.55] }),
      box([0.32, 0.35, 2.5], 'church90CarvedStone', { pos: [-70.5, 5.9, wz] }),
    );
  }

  // Tripartite vertical mullions inside the Barclay & Church entrance portals
  for (const dx of [-85.15, -84.0, -82.85]) {
    parts.push(box([0.16, 5.1, 0.26], 'church90AluminumGrille', { pos: [dx, 3.1, 9.9] }));
  }
  for (const dz of [22.85, 24.0, 25.15]) {
    parts.push(box([0.26, 5.1, 0.16], 'church90AluminumGrille', { pos: [-70.52, 3.1, dz] }));
  }

  // Giant Classical Fluted Pilaster Colonnade (9 pilasters on Church St, 9 pilasters on Barclay St)
  for (let i = 0; i < 9; i += 1) {
    const cz = 13.6 + i * 3.6;
    parts.push(
      box([0.65, 19.6, 1.25], 'church90CarvedStone', {
        pos: [-70.45, 17.9, cz],
        castShadow: true,
      }),
      box([0.82, 0.9, 1.5], 'church90CarvedStone', { pos: [-70.42, 8.0, cz] }),
      box([0.88, 1.1, 1.56], 'church90CarvedStone', { pos: [-70.4, 27.1, cz] }),
    );

    const cx = -102.4 + i * 3.5;
    parts.push(
      box([1.25, 19.6, 0.65], 'church90CarvedStone', {
        pos: [cx, 17.9, 9.95],
        castShadow: true,
      }),
      box([1.5, 0.9, 0.82], 'church90CarvedStone', { pos: [cx, 8.0, 9.92] }),
      box([1.56, 1.1, 0.88], 'church90CarvedStone', { pos: [cx, 27.1, 9.9] }),
    );
  }

  // Rhythmic Oversized Doric Triglyph Blocks along the Church St & Barclay St Entablature Frieze
  for (let tz = 11.4; tz <= 44.6; tz += 2.2) {
    parts.push(box([0.45, 1.05, 0.55], 'church90CarvedStone', { pos: [-70.1, 28.5, tz] }));
  }
  for (let tx = -104.2; tx <= -72.0; tx += 2.2) {
    parts.push(box([0.55, 1.05, 0.45], 'church90CarvedStone', { pos: [tx, 28.5, 9.6] }));
  }

  // Monumental Federalist / Art Deco Stylized Limestone Eagles perched on 6th-floor cornice corners
  addLimestoneEagle(parts, -70.8, 30.5, 10.4, Math.PI * 0.25);
  addLimestoneEagle(parts, -70.8, 30.5, 45.6, Math.PI * 0.75);
  addLimestoneEagle(parts, -105.8, 30.5, 10.4, -Math.PI * 0.25);

  // Upper H-tower vertical limestone piers & sculpted corner acroteria
  for (const [px, pz] of [
    [-73.9, 12.6],
    [-73.9, 22.8],
    [-73.9, 33.2],
    [-73.9, 43.4],
    [-102.7, 12.6],
    [-102.7, 43.4],
  ] as const) {
    parts.push(
      box([1.15, 29.8, 1.15], 'church90CarvedStone', { pos: [px, 44.5, pz] }),
      box([1.5, 2.2, 1.5], 'church90CarvedStone', { pos: [px, 61.1, pz] }),
    );
  }
  for (const wx of [-95.5, -88.3, -81.1]) {
    parts.push(
      box([0.95, 29.4, 0.55], 'church90CarvedStone', { pos: [wx, 44.4, 12.45] }),
      box([0.95, 29.4, 0.55], 'church90CarvedStone', { pos: [wx, 44.4, 43.55] }),
    );
  }

  return {
    name: 'Church_90_US_Post_Office',
    parts,
    colliders: [collider([-88.3, 12.0, 28.0], [17.75, 12.0, 18.05])],
  };
}
