import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  cone,
  cylinder,
  halo,
  type MaterialId,
  type MeshPartSpec,
  plane,
  pointLight,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import { createCutCafeUnitBlueprint } from '@/world/prefabs/BistroSet';

/**
 * Four Seasons Hotel New York Downtown / 30 Park Place:
 * RAMSA pale Indiana limestone tower, curved bronze-and-glass entrance marquee,
 * angled flagpoles, and CUT by Wolfgang Puck burgundy striped sidewalk cafe.
 */
export function createFourSeasonsHotelBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([36.0, 11.2, 27.2], 'fourSeasonsLimestone', {
      pos: [-28.0, 5.6, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([36.2, 1.35, 27.4], 'fourSeasonsGranite', { pos: [-28.0, 0.84, -23.6] }),
    box([8.2, 4.4, 0.4], 'fourSeasonsLobbyGlow', { pos: [-26.0, 2.35, -10.15] }),
    box([7.2, 3.9, 0.12], 'fourSeasonsGlass', { pos: [-26.0, 2.2, -10.0] }),
    // Curved entrance marquee rim + lit soffit + crisp Four Seasons sign
    cylinder(4.5, 4.5, 0.48, 12, 'barclayBronze', {
      pos: [-26.0, 4.55, -10.0],
      rot: [0, Math.PI, 0],
      scale: [1.05, 1.0, 0.56],
      castShadow: true,
      openEnded: false,
      thetaStart: -0.5 * Math.PI,
      thetaLength: Math.PI,
    }),
    cylinder(4.1, 4.1, 0.08, 12, 'fourSeasonsMarqueeGlow', {
      pos: [-26.0, 4.3, -10.0],
      rot: [0, Math.PI, 0],
      scale: [1.02, 1.0, 0.52],
      openEnded: false,
      thetaStart: -0.5 * Math.PI,
      thetaLength: Math.PI,
    }),
    plane(
      4.2,
      0.85,
      {
        sign: {
          label: 'FOUR SEASONS',
          bg: '#201c18',
          fg: '#e3cca0',
          subtitle: '27 BARCLAY STREET',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-26.0, 4.88, -7.52] },
    ),
  ];

  for (const dx of [-29.6, -27.8, -26.0, -24.2, -22.4]) {
    parts.push(box([0.18, 4.2, 0.25], 'barclayBronze', { pos: [dx, 2.25, -9.96] }));
  }

  // Three angled flagpoles above entrance marquee
  const flagConfigs: readonly [number, MaterialId][] = [
    [-28.0, 'flagUs'],
    [-26.0, 'flagCanada'],
    [-24.0, 'flagNavy'],
  ];
  for (const [fx, flagMat] of flagConfigs) {
    parts.push(
      cylinder(0.04, 0.05, 2.8, 6, 'barclayBronze', {
        pos: [fx, 6.2, -9.2],
        rot: [Math.PI * 0.24, 0, 0],
      }),
      box([1.15, 0.72, 0.04], flagMat, {
        pos: [fx, 6.85, -8.25],
        rot: [0, Math.PI * 0.14, 0],
      }),
    );
  }

  // Three RAMSA tall dark-bronze mullioned Four Seasons ground-floor windows along east Barclay St frontage
  for (const wx of [-18.2, -14.6, -11.6]) {
    parts.push(
      box([2.6, 4.3, 0.16], 'fourSeasonsLobbyGlow', { pos: [wx, 2.85, -9.98] }),
      box([2.45, 4.1, 0.1], 'fourSeasonsGlass', { pos: [wx, 2.85, -9.93] }),
      box([2.6, 0.14, 0.22], 'barclayBronze', { pos: [wx, 3.85, -9.9] }),
      box([0.12, 4.25, 0.22], 'barclayBronze', { pos: [wx - 0.65, 2.85, -9.9] }),
      box([0.12, 4.25, 0.22], 'barclayBronze', { pos: [wx + 0.65, 2.85, -9.9] }),
    );
  }

  // CUT by Wolfgang Puck — 99 Church Street entrance on west facade (x = -46.0, facing -X)
  parts.push(
    // Recessed blackened-bronze glass double doors + brass pulls at z = -22.5
    box([0.28, 4.15, 3.2], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.25, -22.5] }),
    box([0.16, 3.9, 2.95], 'fourSeasonsGlass', { pos: [-46.12, 2.2, -22.5] }),
    box([0.26, 4.2, 0.18], 'castIron', { pos: [-46.12, 2.25, -24.05] }),
    box([0.26, 4.2, 0.18], 'castIron', { pos: [-46.12, 2.25, -20.95] }),
    box([0.24, 4.1, 0.14], 'castIron', { pos: [-46.13, 2.25, -22.5] }),
    box([0.26, 0.16, 3.2], 'castIron', { pos: [-46.13, 3.55, -22.5] }),
    box([0.1, 0.95, 0.08], 'goldAccent', { pos: [-46.22, 1.5, -22.68] }),
    box([0.1, 0.95, 0.08], 'goldAccent', { pos: [-46.22, 1.5, -22.32] }),
    // Projecting flat matte-black rectangular canopy + brushed-brass "CUT" fascia sign
    box([1.75, 0.34, 4.6], 'castIron', { pos: [-46.85, 4.1, -22.5], castShadow: true }),
    box([1.55, 0.06, 4.2], 'fourSeasonsMarqueeGlow', { pos: [-46.85, 3.9, -22.5] }),
    plane(
      2.8,
      0.66,
      {
        sign: {
          label: 'CUT',
          bg: '#14100e',
          fg: '#ffe4a8',
          subtitle: 'BY WOLFGANG PUCK',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-47.76, 4.12, -22.5], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // Flanking tall dark-bronze wall plaques ("99" north pier, "CUT" south pier)
    box([0.16, 2.1, 0.95], 'castIron', { pos: [-46.04, 2.5, -25.4] }),
    plane(
      0.86,
      1.85,
      {
        sign: {
          label: '99',
          bg: '#1f1a16',
          fg: '#ebd09a',
          subtitle: 'CHURCH STREET',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-46.13, 2.5, -25.4], rot: [0, -Math.PI * 0.5, 0] },
    ),
    box([0.16, 2.1, 0.95], 'castIron', { pos: [-46.04, 2.5, -19.6] }),
    plane(
      0.86,
      1.85,
      {
        sign: {
          label: 'CUT',
          bg: '#5e141e',
          fg: '#f2dec0',
          subtitle: 'BY WOLFGANG PUCK',
        },
      },
      { pos: [-46.13, 2.5, -19.6], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );
  // Flanking dark bronze planters with trimmed boxwood topiaries
  for (const pz of [-20.5, -24.5]) {
    parts.push(
      box([0.68, 0.72, 0.68], 'castIron', { pos: [-46.5, 0.51, pz] }),
      cylinder(0.32, 0.28, 0.62, 7, 'annexIvy', { pos: [-46.5, 1.15, pz] }),
    );
  }
  // 5 tall blackened-bronze multi-pane warm-glowing bar & dining windows along Church St
  for (const wz of [-13.2, -16.6, -28.4, -31.8, -35.0]) {
    parts.push(
      box([0.18, 4.3, 2.5], 'fourSeasonsLobbyGlow', { pos: [-46.02, 2.75, wz] }),
      box([0.12, 4.1, 2.32], 'fourSeasonsGlass', { pos: [-46.08, 2.75, wz] }),
      box([0.2, 0.22, 2.66], 'castIron', { pos: [-46.1, 4.88, wz] }),
      box([0.18, 0.12, 2.48], 'castIron', { pos: [-46.1, 3.65, wz] }),
      box([0.18, 4.2, 0.1], 'castIron', { pos: [-46.1, 2.75, wz - 0.58] }),
      box([0.18, 4.2, 0.1], 'castIron', { pos: [-46.1, 2.75, wz + 0.58] }),
    );
  }

  // 6 tall warm-lit multi-pane retail & gallery windows along east podium facing Public Plaza Park
  for (const wz of [-12.6, -16.8, -21.4, -25.6, -30.2, -34.4]) {
    parts.push(
      box([0.16, 4.3, 3.0], 'fourSeasonsLobbyGlow', { pos: [-9.96, 2.85, wz] }),
      box([0.1, 4.1, 2.85], 'fourSeasonsGlass', { pos: [-9.91, 2.85, wz] }),
      box([0.16, 0.12, 3.0], 'fourSeasonsTableWhite', { pos: [-9.88, 3.8, wz] }),
      box([0.16, 4.2, 0.1], 'fourSeasonsTableWhite', { pos: [-9.88, 2.85, wz - 0.7] }),
      box([0.16, 4.2, 0.1], 'fourSeasonsTableWhite', { pos: [-9.88, 2.85, wz + 0.7] }),
    );
  }
  parts.push(
    plane(
      1.25,
      0.85,
      {
        sign: {
          label: 'OPEN TO PUBLIC',
          bg: '#232426',
          fg: '#e3cca0',
          subtitle: 'PUBLIC PLAZA',
        },
      },
      { pos: [-9.95, 2.15, -10.75], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // Upper 82-story limestone shaft, corner piers, setbacks & crowned pinnacles
  parts.push(
    box([34.5, 141.0, 19.2], 'fourSeasonsShaft', {
      pos: [-28.0, 81.7, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
  );
  for (const pxPos of [-45.1, -35.6, -20.4, -10.9]) {
    parts.push(box([1.4, 143.0, 1.4], 'fourSeasonsLimestone', { pos: [pxPos, 82.3, -13.9] }));
  }
  parts.push(
    box([25.0, 32.0, 14.8], 'fourSeasonsSetback', { pos: [-28.0, 168.0, -23.8] }),
    box([16.5, 24.0, 11.2], 'fourSeasonsLimestone', { pos: [-28.0, 196.0, -23.8] }),
  );
  for (const cx of [-34.0, -22.0]) {
    parts.push(
      cone(1.1, 6.5, 4, 'fourSeasonsPinnacle', {
        pos: [cx, 211.0, -19.9],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }

  // CUT sidewalk dining units aligned along the west Church St frontage (curb at x = -48.6)
  const cutCafe = createCutCafeUnitBlueprint();
  const children: BlueprintChild[] = [-13.8, -17.0, -28.4, -31.6].map((cz) =>
    child(cutCafe, [-46.85, 0.15, cz], [0, -Math.PI * 0.5, 0]),
  );

  return {
    name: 'Four_Seasons_Hotel',
    parts,
    colliders: [collider([-28.0, 12.0, -23.6], [18.0, 12.0, 13.6])],
    lights: [
      pointLight([-26.0, 3.9, -8.3], 0xffd28e, 14, 18, 1.4),
      pointLight([-48.8, 4.2, -22.5], 0xffcc88, 10, 20, 1.4),
    ],
    halos: [
      halo([-26.0, 4.0, -8.4], [3.2, 2.2], 0xffd188, 0.58),
      halo([-46.85, 3.55, -22.5], [2.2, 1.4], 0xffc878, 0.25),
    ],
    children,
  };
}
