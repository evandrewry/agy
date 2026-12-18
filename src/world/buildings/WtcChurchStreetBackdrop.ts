import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cylinder,
  type MeshPartSpec,
  plane,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Church Street South & World Trade Center Plaza Backdrop (Vesey -> Fulton -> Dey -> Cortlandt -> Liberty):
 * - Keeps Church St roadway (x in [-68, -48], centerline x = -58) completely open south to z = 260
 * - Barclay-Vesey south half infill (20 Vesey St / St. Peter's Rectory) behind St. Peter's Church
 * - WTC Granite Plaza, Memorial tree grove, low 2 WTC transit pavilion (clear sightline to Oculus)
 * - REX Perelman Performing Arts Center (PAC NYC) glowing translucent marble cube
 * - Santiago Calatrava's soaring white-steel-ribbed WTC Oculus Transportation Hub
 * - 3 WTC (external K-bracing), 4 WTC (minimalist silver-slate glass), Liberty Park & St. Nicholas Shrine
 * - 55 Church Street (Millennium Downtown New York black mirror-glass slab)
 */
export function createWtcChurchStreetBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  // =========================================================================
  // 1. BARCLAY-VESEY SOUTH INFILL (behind St. Peter's & 10 Barclay, z = 32..45.8)
  // =========================================================================
  parts.push(
    box([26.0, 26.0, 13.6], 'federalLimestone', {
      pos: [-32.8, 13.0, 38.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([38.0, 30.0, 13.6], 'parkRowBeauxArts', {
      pos: [-0.2, 15.0, 38.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([65.0, 0.85, 14.0], 'stPetersSmoothGranite', { pos: [-13.5, 29.8, 38.9] }),
    // South Vesey / Church St crosswalk & sidewalk connection
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [-0.25, 0.075, 47.0] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 48.0] }),
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [-0.25, 0.075, 53.0] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 52.0] }),
  );

  // =========================================================================
  // 2. CHURCH STREET SOUTH STREETSCAPE & CROSS STREETS (z = 46..260)
  // =========================================================================
  parts.push(
    box([4.0, 0.15, 214.0], 'sidewalkConcrete', {
      pos: [-70.0, 0.075, 153.0],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 214.0], 'graniteCurb', { pos: [-68.0, 0.08, 153.0] }),
    box([4.0, 0.15, 214.0], 'sidewalkConcrete', {
      pos: [-46.0, 0.075, 153.0],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 214.0], 'graniteCurb', { pos: [-48.0, 0.08, 153.0] }),
  );

  for (let z = 12.0; z <= 252.0; z += 7.5) {
    parts.push(box([0.16, 0.014, 2.8], 'roadPaintWhite', { pos: [-58.0, 0.007, z] }));
  }

  const crossZs: readonly { label: string; z: number }[] = [
    { label: 'VESEY ST', z: 50.0 },
    { label: 'FULTON ST', z: 96.0 },
    { label: 'DEY ST', z: 136.0 },
    { label: 'CORTLANDT ST', z: 172.0 },
    { label: 'LIBERTY ST', z: 212.0 },
  ];
  for (const cross of crossZs) {
    for (let x = -66.0; x <= -50.0; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cross.z] }));
    }
    if (cross.z >= 96.0) {
      children.push(
        child(createCornerStreetSignBlueprint(cross.label, 'CHURCH ST'), [-69.0, 0, cross.z - 4.2]),
      );
    }
  }
  for (const lz of [64.0, 88.0, 114.0, 146.0, 184.0, 224.0]) {
    children.push(
      child(streetLamp, [-68.8, 0, lz], [0, -Math.PI * 0.5, 0]),
      child(streetLamp, [-47.2, 0, lz], [0, Math.PI * 0.5, 0]),
    );
  }

  // =========================================================================
  // 3. WTC GRANITE PLAZA, MEMORIAL GROVE & LOW 2 WTC PAVILION
  // =========================================================================
  parts.push(
    // Pale granite plaza surface keeping clear of One WTC cylinder at [-168, 68]
    box([95.4, 0.16, 156.0], 'stPetersSmoothGranite', {
      pos: [-118.3, 0.08, 132.0],
      receiveShadow: true,
    }),
    // Dark sunken 9/11 Memorial reflecting pool rims west of 3/4 WTC
    box([26.0, 0.55, 26.0], 'javitsDarkGranite', { pos: [-143.0, 0.35, 118.0] }),
    box([22.0, 0.62, 22.0], 'castIron', { pos: [-143.0, 0.42, 118.0] }),
    box([26.0, 0.55, 26.0], 'javitsDarkGranite', { pos: [-143.0, 0.35, 160.0] }),
    box([22.0, 0.62, 22.0], 'castIron', { pos: [-143.0, 0.42, 160.0] }),
    // Low 2 WTC North Plaza Transit Pavilion (kept at 8.5m so Oculus wings soar cleanly behind)
    box([35.0, 8.5, 29.5], 'javitsDarkGranite', {
      pos: [-88.5, 4.25, 69.25],
      receiveShadow: true,
    }),
    box([35.4, 0.5, 29.9], 'stPetersSmoothGranite', { pos: [-88.5, 8.65, 69.25] }),
    // East & north transit lobby canopy trims
    box([0.9, 0.45, 26.2], 'church100SpandrelMetal', { pos: [-70.65, 6.05, 69.25] }),
    box([30.2, 0.45, 0.9], 'church100SpandrelMetal', { pos: [-88.5, 6.05, 54.15] }),
    // East & north mullioned glass bays (recessed glow with dark steel vertical piers)
    box([0.28, 4.4, 24.4], 'fourSeasonsLobbyGlow', { pos: [-70.96, 3.25, 69.25] }),
    box([28.4, 4.4, 0.28], 'fourSeasonsLobbyGlow', { pos: [-88.5, 3.25, 54.46] }),
    box([0.42, 0.95, 25.0], 'javitsDarkGranite', { pos: [-70.9, 0.55, 69.25] }),
    box([29.0, 0.95, 0.42], 'javitsDarkGranite', { pos: [-88.5, 0.55, 54.4] }),
  );
  for (let mz = 57.2; mz <= 81.2; mz += 3.0) {
    parts.push(box([0.44, 4.9, 0.42], 'javitsDarkGranite', { pos: [-70.88, 3.4, mz] }));
  }
  for (let mx = -102.5; mx <= -74.5; mx += 3.5) {
    parts.push(box([0.42, 4.9, 0.44], 'javitsDarkGranite', { pos: [mx, 3.4, 54.38] }));
  }
  parts.push(
    box([0.44, 0.28, 25.0], 'javitsDarkGranite', { pos: [-70.88, 4.15, 69.25] }),
    box([29.0, 0.28, 0.44], 'javitsDarkGranite', { pos: [-88.5, 4.15, 54.38] }),
  );
  // Swamp white oak memorial grove framing the plaza without obscuring Oculus sightline
  for (const [tx, tz] of [
    [-76, 58],
    [-76, 80],
    [-124, 96],
    [-124, 136],
    [-124, 174],
    [-156, 102],
    [-156, 138],
    [-156, 176],
  ] as const) {
    children.push(child(oliveTree, [tx, 0.16, tz], undefined, 0.96));
  }

  // =========================================================================
  // 4. PERELMAN PERFORMING ARTS CENTER (PAC NYC, x in [-138, -110], z in [58, 86])
  // =========================================================================
  parts.push(
    box([29.0, 4.5, 29.0], 'javitsDarkGranite', { pos: [-124.0, 2.25, 72.0] }),
    box([28.0, 32.0, 28.0], 'pacTranslucentMarble', {
      pos: [-124.0, 20.5, 72.0],
      receiveShadow: true,
    }),
    box([28.4, 0.9, 28.4], 'church100SpandrelMetal', { pos: [-124.0, 36.8, 72.0] }),
    // Glowing grand lobby reveal facing east over the 2 WTC plaza
    box([0.35, 3.2, 16.0], 'fourSeasonsLobbyGlow', { pos: [-109.45, 2.0, 72.0] }),
  );

  // =========================================================================
  // 5. THE OCULUS — WTC TRANSPORTATION HUB (x = -96.5, z = 109.0)
  // =========================================================================
  const ocX = -96.5;
  const ocZ = 109.0;
  parts.push(
    // Bright marble base plinth & stepped inner dusk-glass hall tucked cleanly inside the rib cage
    box([50.0, 0.85, 36.0], 'oculusWhiteSteel', { pos: [ocX, 0.425, ocZ], receiveShadow: true }),
    box([30.0, 11.4, 11.2], 'oculusGlassGlow', { pos: [ocX, 6.55, ocZ] }),
    box([40.0, 8.6, 8.2], 'oculusGlassGlow', { pos: [ocX, 5.15, ocZ] }),
    // Glowing elliptical upper skylight spine
    box([34.0, 2.8, 3.6], 'oculusGlassGlow', { pos: [ocX, 14.6, ocZ] }),
    // East entrance glass portal facing Church St with crisp dark framing
    box([1.2, 8.8, 11.4], 'oculusGlassGlow', { pos: [-72.2, 4.9, ocZ] }),
    box([1.8, 0.9, 13.4], 'oculusWhiteSteel', { pos: [-72.0, 9.75, ocZ] }),
    box([1.5, 9.2, 0.85], 'oculusWhiteSteel', { pos: [-72.0, 5.05, ocZ - 6.1] }),
    box([1.5, 9.2, 0.85], 'oculusWhiteSteel', { pos: [-72.0, 5.05, ocZ + 6.1] }),
    box([1.35, 8.8, 0.35], 'javitsDarkGranite', { pos: [-71.8, 4.9, ocZ - 2.2] }),
    box([1.35, 8.8, 0.35], 'javitsDarkGranite', { pos: [-71.8, 4.9, ocZ + 2.2] }),
    box([1.35, 0.35, 11.4], 'javitsDarkGranite', { pos: [-71.8, 4.8, ocZ] }),
    plane(
      5.4,
      1.1,
      {
        sign: {
          label: 'WTC OCULUS',
          bg: '#eef2f6',
          fg: '#1f2833',
          subtitle: 'TRANSPORTATION HUB',
        },
      },
      { pos: [-71.05, 11.0, ocZ], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // 19 pairs of lower inward-curving ribs + soaring outward-flaring Calatrava wing blades
  // (unit boxes scaled per instance so BlueprintBuilder batches all 76 ribs into 1 InstancedMesh)
  for (let i = 0; i < 19; i += 1) {
    const rx = -118.1 + i * 2.4;
    const u = (rx - ocX) / 23.0;
    const env = Math.sqrt(Math.max(0.16, 1 - u * u * 0.82));
    const lowerH = 19.0 * env;
    const lowerZOff = 9.5 * env;
    const wingLen = 24.0 * env;

    for (const side of [-1, 1] as const) {
      // Lower curved haunch rib rising inward from the plaza to the skylight spine
      parts.push(
        box([1, 1, 1], 'oculusWhiteSteel', {
          pos: [rx, lowerH * 0.45, ocZ + side * lowerZOff],
          rot: [-side * 0.35, 0, 0],
          scale: [0.92, lowerH, 1.35],
        }),
        // Upper soaring outward-flaring wing blade cresting at y ≈ 42m
        box([1, 1, 1], 'oculusWhiteSteel', {
          pos: [rx, 15.0 * env + wingLen * 0.42, ocZ + side * (3.6 + wingLen * 0.24)],
          rot: [side * 0.52, 0, 0],
          scale: [0.78, wingLen, 1.65],
        }),
      );
    }
  }

  // =========================================================================
  // 6. 3 WTC, 4 WTC, LIBERTY PARK & ST. NICHOLAS SHRINE
  // =========================================================================
  parts.push(
    // 3 World Trade Center (175 Greenwich St, x in [-112, -71], z in [132, 168], height 232m)
    box([41.0, 172.0, 36.0], 'wtc3BracedGlass', {
      pos: [-91.5, 86.0, 150.0],
      receiveShadow: true,
    }),
    box([41.6, 2.8, 36.6], 'church100SpandrelMetal', { pos: [-91.5, 172.0, 150.0] }),
    box([34.5, 30.0, 32.0], 'wtc3BracedGlass', { pos: [-93.5, 187.0, 150.0] }),
    box([35.1, 2.6, 32.6], 'church100SpandrelMetal', { pos: [-93.5, 202.0, 150.0] }),
    box([28.5, 30.0, 27.0], 'wtc3BracedGlass', { pos: [-95.5, 217.0, 150.0] }),
    // Proud external diagonal K-bracing struts on north & east Church St facades
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 134.0] }),
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 166.0] }),
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 150.0] }),
    box([1.1, 172.0, 0.95], 'oculusWhiteSteel', { pos: [-110.0, 86.0, 131.8] }),
    box([1.1, 172.0, 0.95], 'oculusWhiteSteel', { pos: [-91.5, 86.0, 131.8] }),

    // 4 World Trade Center (150 Greenwich St, x in [-112, -71], z in [174, 208], height 204m)
    box([41.0, 12.0, 34.0], 'javitsDarkGranite', { pos: [-91.5, 6.0, 191.0] }),
    box([41.0, 140.0, 34.0], 'wtc4MirrorGlass', {
      pos: [-91.5, 82.0, 191.0],
      receiveShadow: true,
    }),
    box([41.4, 2.2, 34.4], 'church100SpandrelMetal', { pos: [-91.5, 152.0, 191.0] }),
    box([31.0, 52.0, 26.0], 'wtc4MirrorGlass', { pos: [-96.5, 178.0, 191.0] }),

    // Liberty Park elevated deck & St. Nicholas Greek Orthodox National Shrine
    box([30.0, 7.0, 18.0], 'javitsDarkGranite', { pos: [-133.0, 3.5, 223.0] }),
    box([30.0, 0.6, 18.0], 'cityHallLawn', { pos: [-133.0, 7.3, 223.0] }),
    box([14.0, 10.5, 14.0], 'pacTranslucentMarble', { pos: [-133.0, 12.8, 223.0] }),
    cylinder(5.4, 6.2, 6.2, 12, 'pacTranslucentMarble', { pos: [-133.0, 20.8, 223.0] }),
    cylinder(1.2, 5.4, 3.0, 12, 'oculusWhiteSteel', { pos: [-133.0, 25.0, 223.0] }),
  );

  // Diagonal K-bracing bars along 3 WTC north & east faces
  for (let by = 22.0; by <= 150.0; by += 32.0) {
    parts.push(
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-70.7, by, 142.0],
        rot: [0.46, 0, 0],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-70.7, by, 158.0],
        rot: [-0.46, 0, 0],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-82.0, by, 131.7],
        rot: [0, 0, 0.48],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-101.0, by, 131.7],
        rot: [0, 0, -0.48],
      }),
    );
  }

  // =========================================================================
  // 7. 55 CHURCH STREET — MILLENNIUM DOWNTOWN NY (East of Church, z = 102..132)
  // =========================================================================
  parts.push(
    box([30.0, 158.0, 28.0], 'canyonBlackSteel', {
      pos: [-30.0, 79.0, 117.0],
      receiveShadow: true,
    }),
    box([30.6, 2.4, 28.6], 'javitsDarkGranite', { pos: [-30.0, 157.5, 117.0] }),
    // Dark steel entry canopy, stone bulkhead & recessed mullioned lobby windows on Fulton face
    box([28.8, 0.5, 1.1], 'church100SpandrelMetal', { pos: [-30.0, 5.25, 102.6] }),
    box([26.8, 3.8, 0.28], 'fourSeasonsLobbyGlow', { pos: [-30.0, 2.95, 102.96] }),
    box([27.4, 0.9, 0.42], 'javitsDarkGranite', { pos: [-30.0, 0.5, 102.9] }),
    box([27.4, 0.28, 0.44], 'javitsDarkGranite', { pos: [-30.0, 3.85, 102.88] }),
  );
  for (let mx = -43.4; mx <= -16.6; mx += 3.35) {
    parts.push(box([0.46, 4.7, 0.44], 'javitsDarkGranite', { pos: [mx, 2.85, 102.88] }));
  }

  // =========================================================================
  // 8. TRINITY PLACE / RECTOR STREET SOUTH CORRIDOR HORIZON CLOSERS (z = 216..288)
  // =========================================================================
  parts.push(
    box([34.0, 118.0, 32.0], 'equitableGranite', { pos: [-26.0, 59.0, 232.0] }),
    box([46.0, 136.0, 28.0], 'wtc4MirrorGlass', { pos: [-59.0, 68.0, 274.0] }),
    box([36.0, 92.0, 24.0], 'canyonBlackSteel', { pos: [-96.0, 46.0, 254.0] }),
  );

  return {
    name: 'WTC_Church_Street_South_Backdrop',
    parts,
    children,
  };
}
