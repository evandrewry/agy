import {
  type Blueprint,
  box,
  collider,
  type MeshPartSpec,
  plane,
  SIGN_FINISH,
} from '@/world/core/Blueprint';

/**
 * 100 Church Street (Emery Roth & Sons, 1958 Mid-Century Modern office building):
 * Full block on the west side of Church Street between Barclay St & Park Place
 * (`x in [-106.0, -70.6]`, `z in [-37.2, -10.0]`):
 * - Ground-floor commercial & lobby stainless-steel colonnade over dark granite core
 * - 13-story main curtain-wall block of silver-blue aluminum spandrels, slate-navy panels & glazing
 * - Symmetrical 14th-floor setback tower, duplex glass-box penthouse & mechanical crown
 */
export function createOneHundredChurchStreetBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // =========================================================================
    // 1. GROUND-FLOOR COMMERCIAL & LOBBY STAINLESS ARCADE (y = 0..6.8m)
    // =========================================================================
    box([33.2, 6.4, 24.8], 'javitsDarkGranite', {
      pos: [-88.3, 3.2, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    // Illuminated ground-floor storefronts & lobby curtain wall along Church St, Barclay St & Park Pl
    box([0.18, 4.6, 22.4], 'fourSeasonsLobbyGlow', { pos: [-71.55, 2.55, -23.6] }),
    box([0.1, 4.5, 22.2], 'fourSeasonsGlass', { pos: [-71.44, 2.55, -23.6] }),
    box([30.8, 4.6, 0.18], 'fourSeasonsLobbyGlow', { pos: [-88.3, 2.55, -11.05] }),
    box([30.6, 4.5, 0.1], 'fourSeasonsGlass', { pos: [-88.3, 2.55, -10.94] }),
    box([30.8, 4.6, 0.18], 'fourSeasonsLobbyGlow', { pos: [-88.3, 2.55, -36.15] }),
    box([30.6, 4.5, 0.1], 'fourSeasonsGlass', { pos: [-88.3, 2.55, -36.26] }),

    // 2nd-floor projecting brushed-aluminum fascia belt & soffit framing the colonnade
    box([35.6, 0.85, 27.4], 'church100SpandrelMetal', {
      pos: [-88.3, 6.45, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([35.2, 0.35, 27.0], 'darkMetal', { pos: [-88.3, 5.95, -23.6] }),

    // Church Street main lobby marquee + glowing address plaque
    box([0.45, 0.9, 5.0], 'darkMetal', { pos: [-70.58, 5.4, -23.6] }),
    box([0.9, 0.25, 5.4], 'church100SpandrelMetal', { pos: [-70.28, 4.85, -23.6] }),
    plane(
      4.6,
      0.82,
      {
        sign: {
          label: '100 CHURCH STREET',
          subtitle: 'EMERY ROTH · 1958',
          bg: '#161f29',
          fg: '#e3ebf2',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-70.34, 5.4, -23.6], rot: [0, Math.PI * 0.5, 0] },
    ),

    // Barclay Street corner signage
    box([4.4, 0.86, 0.35], 'darkMetal', { pos: [-77.0, 5.4, -10.06] }),
    plane(
      4.2,
      0.78,
      {
        sign: {
          label: '100 CHURCH STREET',
          bg: '#161f29',
          fg: '#e3ebf2',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-77.0, 5.4, -9.88] },
    ),

    // =========================================================================
    // 2. 13-STORY MID-CENTURY MODERN CURTAIN-WALL MASS (y = 6.8..47.8m)
    // =========================================================================
    box([35.4, 41.0, 27.2], 'office100Glass', {
      pos: [-88.3, 27.3, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([35.8, 0.7, 27.6], 'church100SpandrelMetal', { pos: [-88.3, 47.95, -23.6] }),

    // =========================================================================
    // 3. 14TH-FLOOR SYMMETRICAL SETBACK TOWER & GLASS PENTHOUSE (y = 48..75.6m)
    // =========================================================================
    box([28.2, 18.4, 21.0], 'office100Glass', {
      pos: [-88.3, 57.2, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.6, 0.8, 21.4], 'church100SpandrelMetal', { pos: [-88.3, 66.4, -23.6] }),
    // Setback 14th-floor roof terrace parapet rails
    box([0.1, 0.85, 25.0], 'darkMetal', { pos: [-71.0, 48.65, -23.6] }),
    box([33.2, 0.85, 0.1], 'darkMetal', { pos: [-88.3, 48.65, -10.4] }),

    // Duplex glass-box penthouse & louvered mechanical crown
    box([21.0, 5.6, 15.0], 'office100Glass', { pos: [-88.3, 69.6, -23.6], castShadow: true }),
    box([21.5, 0.55, 15.5], 'church100SpandrelMetal', { pos: [-88.3, 72.5, -23.6] }),
    box([14.0, 3.2, 10.0], 'attLouverDark', { pos: [-88.3, 74.0, -23.6] }),
  ];

  // Brushed stainless-steel colonnade columns & upper curtain-wall vertical piers
  const churchPierZs = [-36.8, -32.4, -28.0, -23.6, -19.2, -14.8, -10.4];
  for (const pz of churchPierZs) {
    parts.push(
      box([0.55, 6.4, 0.55], 'church100SpandrelMetal', { pos: [-70.9, 3.2, pz] }),
      box([0.38, 41.0, 0.38], 'church100SpandrelMetal', { pos: [-70.55, 27.3, pz] }),
    );
  }
  for (const mz of [-34.6, -30.2, -25.8, -21.4, -17.0, -12.6]) {
    parts.push(box([0.18, 4.6, 0.2], 'darkMetal', { pos: [-71.48, 2.55, mz] }));
  }

  const barclayPierXs = [-105.6, -100.0, -94.2, -88.3, -82.4, -76.6];
  for (const px of barclayPierXs) {
    parts.push(
      box([0.55, 6.4, 0.55], 'church100SpandrelMetal', { pos: [px, 3.2, -10.4] }),
      box([0.38, 41.0, 0.38], 'church100SpandrelMetal', { pos: [px, 27.3, -9.95] }),
      box([0.55, 6.4, 0.55], 'church100SpandrelMetal', { pos: [px, 3.2, -36.8] }),
      box([0.38, 41.0, 0.38], 'church100SpandrelMetal', { pos: [px, 27.3, -37.25] }),
    );
  }
  for (const mx of [-102.8, -97.1, -91.2, -85.3, -79.5, -73.8]) {
    parts.push(
      box([0.2, 4.6, 0.18], 'darkMetal', { pos: [mx, 2.55, -10.98] }),
      box([0.2, 4.6, 0.18], 'darkMetal', { pos: [mx, 2.55, -36.22] }),
    );
  }

  // Stainless corner & bay piers on the 14th-floor setback tower
  for (const wz of [-33.8, -28.7, -23.6, -18.5, -13.4]) {
    parts.push(box([0.34, 18.4, 0.34], 'church100SpandrelMetal', { pos: [-74.15, 57.2, wz] }));
  }
  for (const wx of [-102.0, -95.2, -88.3, -81.4]) {
    parts.push(box([0.34, 18.4, 0.34], 'church100SpandrelMetal', { pos: [wx, 57.2, -13.05] }));
  }

  return {
    name: 'Church_100_Building',
    parts,
    colliders: [collider([-88.3, 12.0, -23.6], [17.75, 12.0, 13.65])],
  };
}
