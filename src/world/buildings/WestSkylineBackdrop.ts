import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cylinder,
  type MeshPartSpec,
} from '@/world/core/Blueprint';
import { createChurchStreetPostOfficeBlueprint } from '@/world/buildings/ChurchStreetPostOffice';
import { createOneHundredChurchStreetBlueprint } from '@/world/buildings/OneHundredChurchStreet';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * West across Church Street backdrop:
 * - 100 Church Street (Emery Roth 1958 Mid-Century Modern, Barclay to Park Place)
 * - 90 Church Street (1937 Classical Revival / WPA Art Deco U.S. Post Office, Barclay to Vesey)
 * - Barclay St West, Vesey St & West Broadway streetscape framing
 * - BMCC Fiterman Hall, 7 World Trade Center, One WTC + Spire & waterfront backdrop
 */
export function createWestSkylineBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Continuous granite curbs along West Church St (north & south of Barclay St)
    box([0.22, 0.16, 32.0], 'graniteCurb', { pos: [-68.0, 0.08, -21.2] }),
    box([0.22, 0.16, 40.8], 'graniteCurb', { pos: [-68.0, 0.08, 25.6] }),
  ];

  // Barclay St West & Vesey St sidewalks/curbs segmented around West Broadway (x in [-118..-106])
  const blockSegments: readonly { cx: number; w: number }[] = [
    { cx: -89.0, w: 34.0 }, // Church St (-72) to West Broadway (-106)
    { cx: -138.0, w: 40.0 }, // West of West Broadway (-118..-158)
  ];

  for (const seg of blockSegments) {
    parts.push(
      // Barclay St West sidewalks (north & south)
      box([seg.w, 0.15, 4.7], 'sidewalkConcrete', {
        pos: [seg.cx, 0.075, -7.6],
        receiveShadow: true,
      }),
      box([seg.w, 0.16, 0.22], 'graniteCurb', { pos: [seg.cx, 0.08, -5.25] }),
      box([seg.w, 0.15, 4.7], 'sidewalkConcrete', {
        pos: [seg.cx, 0.075, 7.6],
        receiveShadow: true,
      }),
      box([seg.w, 0.16, 0.22], 'graniteCurb', { pos: [seg.cx, 0.08, 5.25] }),
      // Vesey St sidewalks & curbs along south face of 90 Church St (z = 46..58, 12m ROW)
      box([seg.w, 0.15, 2.0], 'sidewalkConcrete', {
        pos: [seg.cx, 0.075, 47.0],
        receiveShadow: true,
      }),
      box([seg.w, 0.16, 0.22], 'graniteCurb', { pos: [seg.cx, 0.08, 48.0] }),
      box([seg.w, 0.15, 2.0], 'sidewalkConcrete', {
        pos: [seg.cx, 0.075, 57.0],
        receiveShadow: true,
      }),
      box([seg.w, 0.16, 0.22], 'graniteCurb', { pos: [seg.cx, 0.08, 56.0] }),
    );
  }

  // West Broadway sidewalk strips along western faces of 90 & 100 Church St
  parts.push(
    box([2.0, 0.15, 27.2], 'sidewalkConcrete', { pos: [-107.0, 0.075, -23.6] }),
    box([0.22, 0.16, 27.2], 'graniteCurb', { pos: [-108.0, 0.08, -23.6] }),
    box([2.0, 0.15, 36.0], 'sidewalkConcrete', { pos: [-107.0, 0.075, 28.0] }),
    box([0.22, 0.16, 36.0], 'graniteCurb', { pos: [-108.0, 0.08, 28.0] }),
  );

  // Centerline roadway dashes along Barclay St West & Vesey St
  for (let x = -74.0; x >= -154.0; x -= 6.5) {
    if (x > -118.0 && x < -106.0) continue;
    parts.push(
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, 0] }),
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, 52.0] }),
    );
  }

  // Crosswalks across Barclay St at West Broadway (x = -106..-118)
  for (const cx of [-106.8, -117.2]) {
    for (let z = -4.2; z <= 4.2; z += 1.2) {
      parts.push(box([2.4, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  // Western WTC / Tribeca Skyline Monuments behind 90 & 100 Church St
  parts.push(
    // BMCC Fiterman Hall directly west of 100 Church St across West Broadway
    box([24.4, 8.0, 27.0], 'javitsDarkGranite', { pos: [-130.0, 4.0, -23.6] }),
    box([24.0, 46.0, 26.8], 'federalLimestone', {
      pos: [-130.0, 31.0, -23.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.0, 5.0, 22.0], 'cityHallLimestone', { pos: [-130.0, 56.5, -23.6] }),

    // 7 World Trade Center directly west of 90 Church St between Barclay & Vesey
    box([34.4, 14.0, 30.4], 'church100SpandrelMetal', { pos: [-136.0, 7.0, 26.0] }),
    box([34.0, 6.0, 30.1], 'attLouverDark', { pos: [-136.0, 7.0, 26.0] }),
    box([34.0, 198.0, 30.0], 'sevenWtcGlass', {
      pos: [-136.0, 113.0, 26.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([34.4, 4.0, 30.4], 'church100SpandrelMetal', { pos: [-136.0, 214.0, 26.0] }),

    // One World Trade Center & Spire rising SW behind 90 Church St & 7 WTC
    cylinder(13.5, 22.0, 290.0, 8, 'oneWtcGlass', {
      pos: [-172.0, 145.0, 82.0],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cylinder(0.45, 1.8, 72.0, 6, 'oneWtcSpire', { pos: [-172.0, 326.0, 82.0] }),

    // Distant western Greenwich / waterfront framing block
    box([24.0, 84.0, 34.0], 'federalLimestone', { pos: [-182.0, 42.0, -14.0] }),
  );

  // NYC DOT Corner Street Signs & West Church St Street Lamps
  const streetLamp = createStreetLampBlueprint();
  const children: BlueprintChild[] = [
    child(createOneHundredChurchStreetBlueprint(), [0, 0, 0]),
    child(createChurchStreetPostOfficeBlueprint(), [0, 0, 0]),
    child(createCornerStreetSignBlueprint('BARCLAY ST', 'CHURCH ST'), [-69.0, 0, -9.2]),
    child(createCornerStreetSignBlueprint('VESEY ST', 'CHURCH ST'), [-69.0, 0, 47.0]),
    child(createCornerStreetSignBlueprint('BARCLAY ST', 'W BROADWAY'), [-107.0, 0, 9.2]),
    child(streetLamp, [-69.0, 0, -14.0], [0, -Math.PI * 0.5, 0]),
    child(streetLamp, [-69.0, 0, -32.0], [0, -Math.PI * 0.5, 0]),
    child(streetLamp, [-69.0, 0, 14.0], [0, -Math.PI * 0.5, 0]),
    child(streetLamp, [-69.0, 0, 36.0], [0, -Math.PI * 0.5, 0]),
    child(streetLamp, [-76.0, 0, 5.85], [0, Math.PI, 0]),
    child(streetLamp, [-76.0, 0, -5.85]),
  ];

  return {
    name: 'West_Church_Street_Backdrop',
    parts,
    children,
  };
}
