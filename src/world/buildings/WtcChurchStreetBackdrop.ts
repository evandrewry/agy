import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  type MeshPartSpec,
  plane,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Church Street South & World Trade Center Plaza Backdrop at uniform 0.70x scale
 * (Vesey 52 -> Fulton 97 -> Dey 145 -> Cortlandt 186 -> Liberty 240).
 */
export function createWtcChurchStreetBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  // 1. Barclay-Vesey south infill (hollowed at y=0..5.2, x=9.4..15.4 for 10 Barclay high-rise elevator offshoot), Vesey St & Fulton St
  parts.push(
    // West ground-floor infill (x = -19.2..+9.4, y = 0..5.2)
    box([28.6, 5.2, 6.9], 'parkRowBeauxArts', {
      pos: [-4.9, 2.6, 42.25],
      castShadow: true,
      receiveShadow: true,
    }),
    // East ground-floor infill (x = +15.4..+18.8, y = 0..5.2)
    box([3.4, 5.2, 6.9], 'parkRowBeauxArts', {
      pos: [17.1, 2.6, 42.25],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper infill facade spanning full width (x = -19.2..+18.8, y = 5.2..30.0)
    box([38.0, 24.8, 6.9], 'parkRowBeauxArts', {
      pos: [-0.2, 17.6, 42.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([38.5, 0.85, 7.3], 'stPetersSmoothGranite', { pos: [-0.2, 29.8, 42.25] }),
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [-0.25, 0.075, 47.0] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 48.0] }),
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [-0.25, 0.075, 57.0] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 56.0] }),
    // Fulton St (z = 97.0) north & south sidewalks + curbs + 55 Church St recessed plaza apron
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', {
      pos: [-0.25, 0.075, 91.5],
      receiveShadow: true,
    }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 92.5] }),
    box([92.0, 0.15, 2.0], 'sidewalkConcrete', {
      pos: [-0.25, 0.075, 103.0],
      receiveShadow: true,
    }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [-0.25, 0.08, 102.0] }),
    box([33.5, 0.15, 5.0], 'sidewalkConcrete', {
      pos: [-28.75, 0.075, 106.5],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([-5.2, 2.6, 42.25], [14.6, 2.6, 3.55]),
    collider([17.4, 2.6, 42.25], [2.0, 2.6, 3.55]),
    collider([-0.2, 17.6, 42.25], [19.6, 12.4, 3.55]),
    collider([-0.25, 0.075, 47.0], [46.0, 0.075, 1.0]),
    collider([-0.25, 0.075, 57.0], [46.0, 0.075, 1.0]),
    collider([-0.25, 0.075, 91.5], [46.0, 0.075, 1.0]),
    collider([-0.25, 0.075, 103.0], [46.0, 0.075, 1.0]),
    collider([-28.75, 0.075, 106.5], [16.75, 0.075, 2.5]),
  );
  for (let x = -42.0; x <= 42.0; x += 6.5) {
    parts.push(
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, 52.0] }),
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, 97.0] }),
    );
  }
  for (const cx of [-49.2, 49.2]) {
    for (let z = 48.6; z <= 55.4; z += 1.3) {
      parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
    for (let z = 93.2; z <= 101.2; z += 1.3) {
      parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  // 2. Church St South streetscape & cross streets (z = 46..290)
  parts.push(
    box([4.0, 0.15, 244.0], 'sidewalkConcrete', {
      pos: [-70.0, 0.075, 168.0],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 244.0], 'graniteCurb', { pos: [-68.0, 0.08, 168.0] }),
    box([4.0, 0.15, 244.0], 'sidewalkConcrete', {
      pos: [-46.0, 0.075, 168.0],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 244.0], 'graniteCurb', { pos: [-48.0, 0.08, 168.0] }),
  );
  colliders.push(
    collider([-70.0, 0.075, 78.0], [2.0, 0.075, 32.0]),
    collider([-46.0, 0.075, 78.0], [2.0, 0.075, 32.0]),
  );
  for (let z = 12.0; z <= 284.0; z += 7.5) {
    parts.push(box([0.16, 0.014, 2.8], 'roadPaintWhite', { pos: [-58.0, 0.007, z] }));
  }

  const crossZs: readonly { label: string; z: number }[] = [
    { label: 'VESEY ST', z: 52.0 },
    { label: 'FULTON ST', z: 97.0 },
    { label: 'DEY ST', z: 145.0 },
    { label: 'CORTLANDT ST', z: 186.0 },
    { label: 'LIBERTY ST', z: 240.0 },
  ];
  for (const cross of crossZs) {
    for (let x = -66.0; x <= -50.0; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cross.z] }));
    }
    if (cross.z >= 97.0) {
      children.push(
        child(createCornerStreetSignBlueprint(cross.label, 'CHURCH ST'), [-69.0, 0, cross.z - 5.2]),
      );
    }
  }
  for (const lz of [66.0, 88.0, 120.0, 164.0, 212.0, 256.0]) {
    children.push(
      child(streetLamp, [-68.8, 0, lz], [0, -Math.PI * 0.5, 0]),
      child(streetLamp, [-47.2, 0, lz], [0, Math.PI * 0.5, 0]),
    );
  }

  // 3. WTC Granite Plaza, Memorial Grove & Low 2 WTC Pavilion (Vesey 58 -> Fulton 91)
  parts.push(
    box([95.4, 0.16, 180.0], 'stPetersSmoothGranite', {
      pos: [-118.3, 0.08, 148.0],
      receiveShadow: true,
    }),
    box([26.0, 0.55, 26.0], 'javitsDarkGranite', { pos: [-143.0, 0.35, 134.0] }),
    box([22.0, 0.62, 22.0], 'castIron', { pos: [-143.0, 0.42, 134.0] }),
    box([26.0, 0.55, 26.0], 'javitsDarkGranite', { pos: [-143.0, 0.35, 186.0] }),
    box([22.0, 0.62, 22.0], 'castIron', { pos: [-143.0, 0.42, 186.0] }),
    box([35.0, 8.5, 29.5], 'javitsDarkGranite', {
      pos: [-88.5, 4.25, 74.5],
      receiveShadow: true,
    }),
    box([35.4, 0.5, 29.9], 'stPetersSmoothGranite', { pos: [-88.5, 8.65, 74.5] }),
    box([0.9, 0.45, 26.2], 'church100SpandrelMetal', { pos: [-70.65, 6.05, 74.5] }),
    box([30.2, 0.45, 0.9], 'church100SpandrelMetal', { pos: [-88.5, 6.05, 59.4] }),
    box([0.28, 4.4, 24.4], 'fourSeasonsLobbyGlow', { pos: [-70.96, 3.25, 74.5] }),
    box([28.4, 4.4, 0.28], 'fourSeasonsLobbyGlow', { pos: [-88.5, 3.25, 59.71] }),
    box([0.42, 0.95, 25.0], 'javitsDarkGranite', { pos: [-70.9, 0.55, 74.5] }),
    box([29.0, 0.95, 0.42], 'javitsDarkGranite', { pos: [-88.5, 0.55, 59.65] }),
  );
  for (let mz = 62.5; mz <= 86.5; mz += 3.0) {
    parts.push(box([0.44, 4.9, 0.42], 'javitsDarkGranite', { pos: [-70.88, 3.4, mz] }));
  }
  for (let mx = -102.5; mx <= -74.5; mx += 3.5) {
    parts.push(box([0.42, 4.9, 0.44], 'javitsDarkGranite', { pos: [mx, 3.4, 59.63] }));
  }
  parts.push(
    box([0.44, 0.28, 25.0], 'javitsDarkGranite', { pos: [-70.88, 4.15, 74.5] }),
    box([29.0, 0.28, 0.44], 'javitsDarkGranite', { pos: [-88.5, 4.15, 59.63] }),
  );
  for (const [tx, tz] of [
    [-76, 62],
    [-76, 86],
    [-124, 110],
    [-124, 158],
    [-124, 200],
    [-156, 116],
    [-156, 158],
    [-156, 200],
  ] as const) {
    children.push(child(oliveTree, [tx, 0.16, tz], undefined, 0.96));
  }

  // 4. PAC NYC (z = 74.5)
  parts.push(
    box([29.0, 4.5, 29.0], 'javitsDarkGranite', { pos: [-124.0, 2.25, 74.5] }),
    box([28.0, 32.0, 28.0], 'pacTranslucentMarble', {
      pos: [-124.0, 20.5, 74.5],
      receiveShadow: true,
    }),
    box([28.4, 0.9, 28.4], 'church100SpandrelMetal', { pos: [-124.0, 36.8, 74.5] }),
    box([0.35, 3.2, 16.0], 'fourSeasonsLobbyGlow', { pos: [-109.45, 2.0, 74.5] }),
  );

  // 5. The Oculus (x = -96.5, z = 124.0)
  const ocX = -96.5;
  const ocZ = 124.0;
  parts.push(
    box([50.0, 0.85, 36.0], 'oculusWhiteSteel', { pos: [ocX, 0.425, ocZ], receiveShadow: true }),
    box([30.0, 11.4, 11.2], 'oculusGlassGlow', { pos: [ocX, 6.55, ocZ] }),
    box([40.0, 8.6, 8.2], 'oculusGlassGlow', { pos: [ocX, 5.15, ocZ] }),
    box([34.0, 2.8, 3.6], 'oculusGlassGlow', { pos: [ocX, 14.6, ocZ] }),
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
  for (let i = 0; i < 19; i += 1) {
    const rx = -118.1 + i * 2.4;
    const u = (rx - ocX) / 23.0;
    const env = Math.sqrt(Math.max(0.16, 1 - u * u * 0.82));
    const lowerH = 19.0 * env;
    const lowerZOff = 9.5 * env;
    const wingLen = 24.0 * env;
    for (const side of [-1, 1] as const) {
      parts.push(
        box([1, 1, 1], 'oculusWhiteSteel', {
          pos: [rx, lowerH * 0.45, ocZ + side * lowerZOff],
          rot: [-side * 0.35, 0, 0],
          scale: [0.92, lowerH, 1.35],
        }),
        box([1, 1, 1], 'oculusWhiteSteel', {
          pos: [rx, 15.0 * env + wingLen * 0.42, ocZ + side * (3.6 + wingLen * 0.24)],
          rot: [side * 0.52, 0, 0],
          scale: [0.78, wingLen, 1.65],
        }),
      );
    }
  }

  // 6. 3 WTC (z = 172), 4 WTC (z = 216), Liberty Park & St. Nicholas Shrine (z = 250)
  parts.push(
    box([41.0, 172.0, 36.0], 'wtc3BracedGlass', { pos: [-91.5, 86.0, 172.0], receiveShadow: true }),
    box([41.6, 2.8, 36.6], 'church100SpandrelMetal', { pos: [-91.5, 172.0, 172.0] }),
    box([34.5, 30.0, 32.0], 'wtc3BracedGlass', { pos: [-93.5, 187.0, 172.0] }),
    box([35.1, 2.6, 32.6], 'church100SpandrelMetal', { pos: [-93.5, 202.0, 172.0] }),
    box([28.5, 30.0, 27.0], 'wtc3BracedGlass', { pos: [-95.5, 217.0, 172.0] }),
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 156.0] }),
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 188.0] }),
    box([0.95, 172.0, 1.2], 'oculusWhiteSteel', { pos: [-70.8, 86.0, 172.0] }),
    box([1.1, 172.0, 0.95], 'oculusWhiteSteel', { pos: [-110.0, 86.0, 153.8] }),
    box([1.1, 172.0, 0.95], 'oculusWhiteSteel', { pos: [-91.5, 86.0, 153.8] }),

    box([41.0, 12.0, 34.0], 'javitsDarkGranite', { pos: [-91.5, 6.0, 216.0] }),
    box([41.0, 140.0, 34.0], 'wtc4MirrorGlass', { pos: [-91.5, 82.0, 216.0], receiveShadow: true }),
    box([41.4, 2.2, 34.4], 'church100SpandrelMetal', { pos: [-91.5, 152.0, 216.0] }),
    box([31.0, 52.0, 26.0], 'wtc4MirrorGlass', { pos: [-96.5, 178.0, 216.0] }),

    box([30.0, 7.0, 18.0], 'javitsDarkGranite', { pos: [-133.0, 3.5, 250.0] }),
    box([30.0, 0.6, 18.0], 'cityHallLawn', { pos: [-133.0, 7.3, 250.0] }),
    box([14.0, 10.5, 14.0], 'pacTranslucentMarble', { pos: [-133.0, 12.8, 250.0] }),
    cylinder(5.4, 6.2, 6.2, 12, 'pacTranslucentMarble', { pos: [-133.0, 20.8, 250.0] }),
    cylinder(1.2, 5.4, 3.0, 12, 'oculusWhiteSteel', { pos: [-133.0, 25.0, 250.0] }),
  );
  for (let by = 22.0; by <= 150.0; by += 32.0) {
    parts.push(
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-70.7, by, 164.0],
        rot: [0.46, 0, 0],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-70.7, by, 180.0],
        rot: [-0.46, 0, 0],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-82.0, by, 153.7],
        rot: [0, 0, 0.48],
      }),
      box([0.85, 34.0, 0.85], 'church100SpandrelMetal', {
        pos: [-101.0, by, 153.7],
        rot: [0, 0, -0.48],
      }),
    );
  }

  // 7. 55 Church Street — Millennium Downtown NY (z = 124.0)
  parts.push(
    box([30.0, 158.0, 30.0], 'canyonBlackSteel', {
      pos: [-30.0, 79.0, 124.0],
      receiveShadow: true,
    }),
    box([30.6, 2.4, 30.6], 'javitsDarkGranite', { pos: [-30.0, 157.5, 124.0] }),
    box([28.8, 0.5, 1.1], 'church100SpandrelMetal', { pos: [-30.0, 5.25, 108.6] }),
    box([26.8, 3.8, 0.28], 'fourSeasonsLobbyGlow', { pos: [-30.0, 2.95, 108.96] }),
    box([27.4, 0.9, 0.42], 'javitsDarkGranite', { pos: [-30.0, 0.5, 108.9] }),
    box([27.4, 0.28, 0.44], 'javitsDarkGranite', { pos: [-30.0, 3.85, 108.88] }),
  );
  for (let mx = -43.4; mx <= -16.6; mx += 3.35) {
    parts.push(box([0.46, 4.7, 0.44], 'javitsDarkGranite', { pos: [mx, 2.85, 108.88] }));
  }

  // 8. South corridor horizon closers
  parts.push(
    box([34.0, 118.0, 32.0], 'equitableGranite', { pos: [-26.0, 59.0, 260.0] }),
    box([46.0, 136.0, 28.0], 'wtc4MirrorGlass', { pos: [-59.0, 68.0, 312.0] }),
    box([36.0, 92.0, 24.0], 'canyonBlackSteel', { pos: [-96.0, 46.0, 288.0] }),
  );

  colliders.push(
    collider([-88.5, 4.5, 74.5], [17.6, 4.5, 14.85]),
    collider([-30.0, 12.0, 124.0], [15.1, 12.0, 15.1]),
  );

  return { name: 'WTC_Church_Street_South_Backdrop', parts, colliders, children };
}
