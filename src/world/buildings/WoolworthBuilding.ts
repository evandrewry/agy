import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  cone,
  cylinder,
  dodecahedron,
  halo,
  type MeshPartSpec,
  octahedron,
  PART_TAG,
  plane,
  pointedArch,
  pointLight,
  SIGN_FINISH,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createGothicArchBayBlueprint } from '@/world/prefabs/GothicArchBay';
import { createGothicFlyingButtressBlueprint } from '@/world/prefabs/GothicFlyingButtress';
import {
  createGothicGargoyleBlueprint,
  createGothicOwlBlueprint,
} from '@/world/prefabs/GothicGargoyle';
import { createGothicPinnacleBlueprint } from '@/world/prefabs/GothicPinnacle';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';
import { createWoolworthStorefrontBayBlueprint } from '@/world/prefabs/WoolworthStorefrontBay';

/**
 * The Woolworth Building (233 Broadway / 1–15 Barclay St — "The Cathedral of Commerce"):
 * Authentic U-shaped massing based on Cass Gilbert's 1913 plan and street-level photography:
 * - East Broadway frontage (x = 48.0): triple Gothic cathedral arches & heraldic owls
 * - South Barclay St (z = -10.0) & North Park Place (z = -37.2): 8 flat-headed rectangular
 *   retail/portal bays framed by grey granite plinths, dark bronze mullions, pierced Gothic
 *   quatrefoil frieze, 2nd-floor flattened Tudor arches & 4th-floor paired lancet gallery
 * - Two lower copper-gabled wings (79..86.4m) bridged by 4 west-court structural sky-ties
 *   above the low 2-story skylit staircase hall behind the 30 Park Place limestone annex
 * - Soaring 14.6 x 14.8m square central tower rising from 77.2m to 232.5m spire
 */
export function createWoolworthBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];

  const grandArch = createGothicArchBayBlueprint('grand', {
    portalOcclusionTag: PART_TAG.woolworthOcclusion,
  });
  const narrowArch = createGothicArchBayBlueprint('narrow');
  const revolvingDoor = createRevolvingDoorBlueprint(PART_TAG.woolworthRevolvingRotor);
  const retailBay = createWoolworthStorefrontBayBlueprint('retail');
  const portalBay = createWoolworthStorefrontBayBlueprint('portal');
  const marqueePortalBay = createWoolworthStorefrontBayBlueprint('portal-marquee');
  const gargoyle = createGothicGargoyleBlueprint();
  const owl = createGothicOwlBlueprint();
  const tallPinnacle = createGothicPinnacleBlueprint('tall');
  const compactPinnacle = createGothicPinnacleBlueprint('compact');
  const flyingButtress = createGothicFlyingButtressBlueprint();

  const towerCenterX = 40.7;
  const towerCenterZ = -23.6;

  // Center spinning bronze-and-glass revolving door inside 233 Broadway Grand Arch
  children.push(child(revolvingDoor, [47.35, 0.16, towerCenterZ], [0, Math.PI * 0.5, 0]));

  // =========================================================================
  // 1. FLOORS 1–4 MONUMENTAL LIMESTONE U-SHAPED BASE (HOLLOW SHELL, y = 0..15.2m)
  // =========================================================================
  parts.push(
    // South Wing outer limestone backing + west end + upper court wall + roof slab
    box([34.0, 15.2, 0.4], 'woolworthBaseLimestone', {
      pos: [31.0, 7.6, -10.55],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.5, 15.2, 8.0], 'woolworthBaseLimestone', {
      pos: [14.25, 7.6, -14.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([19.4, 3.4, 0.5], 'woolworthBaseLimestone', { pos: [23.7, 13.5, -18.0] }),
    box([34.0, 0.6, 8.0], 'woolworthBaseLimestone', { pos: [31.0, 14.9, -14.0], castShadow: true }),
    box([34.0, 4.75, 0.9], 'woolworthBaseLimestone', { pos: [31.0, 12.825, -10.45] }),
    // East Central Spine roof slab + upper west court wall above staircase hall
    box([14.6, 0.6, 11.2], 'woolworthBaseLimestone', {
      pos: [towerCenterX, 14.9, towerCenterZ],
      castShadow: true,
    }),
    box([0.6, 3.4, 11.2], 'woolworthBaseLimestone', { pos: [33.4, 13.5, towerCenterZ] }),
    // North Wing outer limestone backing + west end + upper court wall + roof slab
    box([34.0, 15.2, 0.4], 'woolworthBaseLimestone', {
      pos: [31.0, 7.6, -36.65],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.5, 15.2, 8.0], 'woolworthBaseLimestone', {
      pos: [14.25, 7.6, -33.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([19.4, 3.4, 0.5], 'woolworthBaseLimestone', { pos: [23.7, 13.5, -29.2] }),
    box([34.0, 0.6, 8.0], 'woolworthBaseLimestone', { pos: [31.0, 14.9, -33.2], castShadow: true }),
    box([34.0, 4.75, 0.9], 'woolworthBaseLimestone', { pos: [31.0, 12.825, -36.75] }),
    // Broadway east header wall above triple Broadway arches + solid SE/NE retail corner piers
    box([1.2, 4.0, 27.2], 'woolworthBaseLimestone', { pos: [47.4, 13.2, towerCenterZ] }),
    box([1.2, 11.2, 4.0], 'woolworthBaseLimestone', { pos: [47.4, 5.6, -12.8] }),
    box([1.2, 11.2, 4.0], 'woolworthBaseLimestone', { pos: [47.4, 5.6, -34.4] }),
    // Continuous 4th-story carved stone cornice collar wrapping the U-shape without overlap
    box([34.8, 0.9, 8.8], 'woolworthCarvedStone', { pos: [31.2, 14.95, -14.0] }),
    box([34.8, 0.9, 8.8], 'woolworthCarvedStone', { pos: [31.2, 14.95, -33.2] }),
    box([15.4, 0.9, 10.4], 'woolworthCarvedStone', { pos: [40.9, 14.95, towerCenterZ] }),
    // Hollowed skylit Staircase Hall inside West Light Court behind Park Place Annex (skylight ridge 13.25m < 14.0m sightline)
    box([0.5, 12.0, 11.2], 'woolworthBaseLimestone', {
      pos: [14.25, 6.0, towerCenterZ],
      receiveShadow: true,
    }),
    box([19.4, 0.45, 11.2], 'woolworthCarvedStone', {
      pos: [23.7, 12.025, towerCenterZ],
      castShadow: true,
    }),
    trianglePrism(5.6, 1.0, 14.8, 'woolworthLanternGlow', {
      pos: [16.6, 12.25, towerCenterZ],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([14.8, 0.16, 0.22], 'woolworthDarkBronze', { pos: [24.0, 13.22, towerCenterZ] }),
  );
  for (const rx of [18.4, 21.8, 25.2, 28.6]) {
    parts.push(box([0.14, 0.12, 5.6], 'woolworthDarkBronze', { pos: [rx, 12.35, towerCenterZ] }));
  }

  // Barclay Street South Ground Floor: 7 flat-headed retail bays + recessed 5 Barclay St portal
  for (const rx of [16.1, 20.3, 24.5, 28.7, 32.9, 41.9, 45.9]) {
    children.push(child(retailBay, [rx, 0, -10.25]));
  }
  children.push(child(portalBay, [37.4, 0, -10.25]));

  // Park Place North Ground Floor: 7 flat-headed retail bays + 2 Park Place marquee portal
  for (const rx of [16.1, 20.3, 24.5, 28.7, 32.9, 41.9, 45.9]) {
    children.push(child(retailBay, [rx, 0, -36.95], [0, Math.PI, 0]));
  }
  children.push(child(marqueePortalBay, [37.4, 0, -36.95], [0, Math.PI, 0]));

  // 4th-Floor Gothic Lancet Gallery Windows along both Barclay St & Park Place
  for (const gx of [16.1, 20.3, 24.5, 28.7, 32.9, 37.4, 41.9, 45.9]) {
    parts.push(
      box([2.2, 2.8, 0.14], 'woolworthCobaltGold', { pos: [gx, 12.6, -9.98] }),
      box([0.9, 2.4, 0.16], 'fourSeasonsGlass', { pos: [gx - 0.52, 12.5, -9.94] }),
      box([0.9, 2.4, 0.16], 'fourSeasonsGlass', { pos: [gx + 0.52, 12.5, -9.94] }),
      box([0.16, 2.8, 0.2], 'woolworthIvory', { pos: [gx, 12.6, -9.92] }),
      box([2.2, 2.8, 0.14], 'woolworthCobaltGold', { pos: [gx, 12.6, -37.22] }),
      box([0.9, 2.4, 0.16], 'fourSeasonsGlass', { pos: [gx - 0.52, 12.5, -37.26] }),
      box([0.9, 2.4, 0.16], 'fourSeasonsGlass', { pos: [gx + 0.52, 12.5, -37.26] }),
      box([0.16, 2.8, 0.2], 'woolworthIvory', { pos: [gx, 12.6, -37.28] }),
    );
  }

  // Woolworth bronze marquee plaque & heraldic owls flanking 5 Barclay St entrance
  parts.push(
    plane(
      3.4,
      0.66,
      {
        sign: {
          label: 'WOOLWORTH',
          bg: '#241c14',
          fg: '#e8c77a',
          subtitle: '5 BARCLAY ST · EST. 1913',
        },
      },
      { pos: [37.4, 4.05, -9.95] },
    ),
  );
  for (const ox of [34.4, 40.4]) {
    children.push(child(owl, [ox, 10.6, -9.85]));
  }

  // East Broadway Elevation Grand Triple Arcade + crest centered under tower (z = -23.6) facing City Hall Park
  children.push(
    child(narrowArch, [47.65, 0, -17.6], [0, Math.PI * 0.5, 0]),
    child(grandArch, [47.7, 0, towerCenterZ], [0, Math.PI * 0.5, 0]),
    child(narrowArch, [47.65, 0, -29.6], [0, Math.PI * 0.5, 0]),
    child(owl, [47.95, 10.6, -20.2], [0, Math.PI * 0.5, 0]),
    child(owl, [47.95, 10.6, -27.0], [0, Math.PI * 0.5, 0]),
  );
  parts.push(
    box([0.28, 1.38, 1.15], 'woolworthCobaltGold', { pos: [47.98, 12.6, towerCenterZ] }),
    dodecahedron(0.42, 'goldAccent', {
      pos: [48.16, 12.65, towerCenterZ],
      scale: [0.7, 1.3, 1.0],
    }),
    plane(
      4.2,
      0.8,
      {
        sign: {
          label: '233 BROADWAY',
          bg: '#1f1812',
          fg: '#ebd094',
          subtitle: 'THE WOOLWORTH BUILDING',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [48.16, 4.25, towerCenterZ], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // 4th-Floor Balcony Balustrade, Pier Finials & Street-Visible Sentinel Gargoyles
  parts.push(
    box([34.8, 0.24, 0.28], 'woolworthCarvedStone', { pos: [31.2, 16.05, -9.68] }),
    box([34.8, 0.24, 0.28], 'woolworthCarvedStone', { pos: [31.2, 16.05, -37.52] }),
    box([0.28, 0.24, 27.2], 'woolworthCarvedStone', { pos: [48.32, 16.05, towerCenterZ] }),
  );
  for (let bx = 14.5; bx <= 47.5; bx += 2.2) {
    parts.push(
      box([0.28, 0.72, 0.28], 'woolworthCarvedStone', { pos: [bx, 15.6, -9.68] }),
      box([0.28, 0.72, 0.28], 'woolworthCarvedStone', { pos: [bx, 15.6, -37.52] }),
    );
  }
  for (let bz = -36.6; bz <= -10.6; bz += 2.6) {
    parts.push(box([0.28, 0.72, 0.28], 'woolworthCarvedStone', { pos: [48.32, 15.6, bz] }));
  }

  for (const gx of [14.8, 26.6, 35.1, 39.7, 47.2]) {
    children.push(
      child(gargoyle, [gx, 15.1, -9.65]),
      child(gargoyle, [gx, 15.1, -37.55], [0, Math.PI, 0]),
    );
  }
  for (const gz of [-11.4, -17.6, towerCenterZ, -29.6, -35.8]) {
    children.push(child(gargoyle, [48.35, 15.1, gz], [0, Math.PI * 0.5, 0]));
  }
  for (const fx of [26.6, 35.1, 39.7, 47.2]) {
    children.push(child(compactPinnacle, [fx, 15.4, -9.75], undefined, 0.78));
  }

  // =========================================================================
  // 2. FLOORS 5–24 U-SHAPED TERRACOTTA WINGS, COURT WALLS & PIERS (y = 15.2..77.2m)
  // =========================================================================
  parts.push(
    // South Wing shaft (Barclay St frontage, x in [14.0, 48.0], z in [-18.0, -10.0])
    box([34.0, 62.0, 8.0], 'woolworthShaftLower', {
      pos: [31.0, 46.2, -14.0],
      castShadow: true,
      receiveShadow: true,
    }),
    // North Wing shaft (Park Place frontage, x in [14.0, 48.0], z in [-37.2, -29.2])
    box([34.0, 62.0, 8.0], 'woolworthShaftLower', {
      pos: [31.0, 46.2, -33.2],
      castShadow: true,
      receiveShadow: true,
    }),
    // East Central Spine connecting the wings along Broadway (x in [33.4, 48.0], z in [-29.2, -18.0])
    box([14.6, 62.0, 11.2], 'woolworthShaftLower', {
      pos: [towerCenterX, 46.2, towerCenterZ],
      castShadow: true,
      receiveShadow: true,
    }),
  );

  // Diagonal protruding diamond-section vertical piers along outer streets, west ends & court walls
  for (const pxPos of [14.8, 19.2, 23.6, 28.0, 33.4, 38.2, 43.0, 47.4]) {
    parts.push(
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [pxPos, 46.2, -9.95],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [pxPos, 46.2, -37.25],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pxCourt of [14.8, 19.2, 23.6, 28.0, 32.6]) {
    parts.push(
      // South Wing inner courtyard face (facing north into the wide open court)
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [pxCourt, 46.2, -18.05],
        rot: [0, Math.PI * 0.25, 0],
      }),
      // North Wing inner courtyard face (facing south into the wide open court)
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [pxCourt, 46.2, -29.15],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pzWest of [-10.8, -14.0, -17.2, -30.0, -33.2, -36.4]) {
    parts.push(
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [13.95, 46.2, pzWest],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pzCourtWall of [-20.8, -26.4]) {
    parts.push(
      box([1.05, 70.0, 1.05], 'woolworthIvory', {
        pos: [33.35, 42.2, pzCourtWall],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pzEast of [-10.8, -16.2, -20.8, -26.4, -31.0, -36.4]) {
    parts.push(
      box([1.05, 62.0, 1.05], 'woolworthIvory', {
        pos: [48.05, 46.2, pzEast],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }

  // Horizontal belt courses & bronze spandrel bands wrapping the U-plan
  for (const by of [29.0, 44.5, 60.0]) {
    parts.push(
      box([34.6, 0.9, 8.6], 'woolworthCarvedStone', { pos: [31.0, by, -14.0] }),
      box([34.6, 0.9, 8.6], 'woolworthCarvedStone', { pos: [31.0, by, -33.2] }),
      box([15.2, 0.9, 10.6], 'woolworthCarvedStone', { pos: [towerCenterX, by, towerCenterZ] }),
    );
  }
  for (const sy of [66.5, 69.5]) {
    parts.push(
      box([34.3, 1.0, 8.3], 'woolworthDarkBronze', { pos: [31.0, sy, -14.0] }),
      box([34.3, 1.0, 8.3], 'woolworthDarkBronze', { pos: [31.0, sy, -33.2] }),
      box([14.9, 1.0, 10.9], 'woolworthDarkBronze', { pos: [towerCenterX, sy, towerCenterZ] }),
    );
  }
  // 4 horizontal steel-and-stone sky-tie bridges bracing the open west light court (per photo 50)
  for (const ty of [28.0, 44.0, 60.0, 74.0]) {
    parts.push(
      box([1.1, 0.95, 11.4], 'woolworthCarvedStone', {
        pos: [19.2, ty, towerCenterZ],
        castShadow: true,
        receiveShadow: true,
      }),
    );
  }

  // =========================================================================
  // 3. FLOORS 25–28 OGEE CANOPIES, GARGOYLES & TWIN COPPER WING ROOFS (y = 70..86.4m)
  // =========================================================================
  for (const cx of [17.0, 21.4, 25.8, 30.2, 35.8, 40.7, 45.4]) {
    parts.push(
      box([3.0, 5.6, 0.18], 'woolworthCobaltGold', { pos: [cx, 73.1, -9.92] }),
      pointedArch(3.8, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [cx, 70.0, -9.9],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
      box([3.0, 5.6, 0.18], 'woolworthCobaltGold', { pos: [cx, 73.1, -37.28] }),
      pointedArch(3.8, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [cx, 70.0, -37.3],
        rot: [0, Math.PI, 0],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }
  // Courtyard-facing 26th-story canopies on both wings
  for (const cxCourt of [17.0, 21.4, 25.8, 30.2]) {
    parts.push(
      box([3.0, 5.6, 0.18], 'woolworthCobaltGold', { pos: [cxCourt, 73.1, -18.08] }),
      pointedArch(3.8, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [cxCourt, 70.0, -18.1],
        rot: [0, Math.PI, 0],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
      box([3.0, 5.6, 0.18], 'woolworthCobaltGold', { pos: [cxCourt, 73.1, -29.12] }),
      pointedArch(3.8, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [cxCourt, 70.0, -29.1],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }
  // West plaza-facing wing ends + court back wall ogee canopies
  for (const czWest of [-12.4, -15.6, -31.6, -34.8]) {
    parts.push(
      box([0.18, 5.6, 2.5], 'woolworthCobaltGold', { pos: [13.92, 73.1, czWest] }),
      pointedArch(3.0, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [13.9, 70.0, czWest],
        rot: [0, -Math.PI * 0.5, 0],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }
  parts.push(
    box([0.18, 5.6, 3.6], 'woolworthCobaltGold', { pos: [33.32, 73.1, towerCenterZ] }),
    pointedArch(4.2, 7.6, 0.7, 'woolworthCarvedStone', {
      pos: [33.3, 70.0, towerCenterZ],
      rot: [0, -Math.PI * 0.5, 0],
      archWidthRatio: 0.72,
      springRatio: 0.56,
      apexRatio: 0.92,
    }),
  );
  // Broadway east elevation canopies
  for (const czEast of [-13.4, -18.5, towerCenterZ, -28.7, -33.8]) {
    parts.push(
      box([0.18, 5.6, 3.2], 'woolworthCobaltGold', { pos: [48.08, 73.1, czEast] }),
      pointedArch(4.0, 7.6, 0.7, 'woolworthCarvedStone', {
        pos: [48.1, 70.0, czEast],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }

  // Wing Eaves Heavy Gothic Cornice Shoulder wrapping the U-plan (y = 77.2..79.0m)
  parts.push(
    box([34.8, 1.8, 8.8], 'woolworthCarvedStone', { pos: [31.0, 78.1, -14.0] }),
    box([34.8, 1.8, 8.8], 'woolworthCarvedStone', { pos: [31.0, 78.1, -33.2] }),
    box([15.4, 1.8, 10.4], 'woolworthCarvedStone', { pos: [towerCenterX, 78.1, towerCenterZ] }),
  );

  // Projecting wing cornice gargoyles along Barclay St, Broadway & West Plaza wing corners
  for (const gx of [14.8, 23.6, 33.4, 40.7, 47.2]) {
    children.push(child(gargoyle, [gx, 77.4, -9.45], undefined, 1.6));
  }
  for (const gz of [-16.2, towerCenterZ, -31.0]) {
    children.push(child(gargoyle, [48.55, 77.4, gz], [0, Math.PI * 0.5, 0], 1.6));
  }
  for (const gzWest of [-10.8, -17.2, -30.0, -36.4]) {
    children.push(child(gargoyle, [13.55, 77.4, gzWest], [0, -Math.PI * 0.5, 0], 1.5));
  }

  // Twin Parallel Verdigris & Gold Copper Wing Roofs (y = 79.0..86.4m) framing the wide open court
  for (const wingZ of [-14.0, -33.2]) {
    parts.push(
      trianglePrism(8.0, 7.4, 19.4, 'woolworthVerdigrisGold', {
        pos: [14.0, 79.0, wingZ],
        rot: [0, Math.PI * 0.5, 0],
      }),
      box([19.4, 0.5, 0.5], 'goldAccent', { pos: [23.7, 86.4, wingZ] }),
      pointedArch(6.0, 6.4, 0.7, 'woolworthCarvedStone', {
        pos: [14.05, 79.0, wingZ],
        rot: [0, -Math.PI * 0.5, 0],
      }),
    );
    children.push(
      child(tallPinnacle, [14.8, 79.0, wingZ + 3.2], undefined, 0.72),
      child(tallPinnacle, [14.8, 79.0, wingZ - 3.2], undefined, 0.72),
    );
  }
  // Eaves pinnacles lining South & North wings along street and courtyard rims
  for (const pxPos of [19.2, 23.6, 28.0]) {
    children.push(
      child(compactPinnacle, [pxPos, 79.0, -10.1], undefined, 0.86),
      child(compactPinnacle, [pxPos, 79.0, -17.9], undefined, 0.86),
      child(compactPinnacle, [pxPos, 79.0, -29.3], undefined, 0.86),
      child(compactPinnacle, [pxPos, 79.0, -37.1], undefined, 0.86),
    );
  }

  // East Broadway wing shoulder caps outside the central square tower (z in [-16.2,-10.0] & [-37.2,-31.0])
  parts.push(
    trianglePrism(6.2, 5.8, 14.6, 'woolworthVerdigrisGold', {
      pos: [33.4, 79.0, -13.1],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([14.6, 0.45, 0.45], 'goldAccent', { pos: [towerCenterX, 84.8, -13.1] }),
    trianglePrism(6.2, 5.8, 14.6, 'woolworthVerdigrisGold', {
      pos: [33.4, 79.0, -34.1],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([14.6, 0.45, 0.45], 'goldAccent', { pos: [towerCenterX, 84.8, -34.1] }),
  );
  children.push(
    child(tallPinnacle, [47.0, 79.0, -10.8], undefined, 0.72),
    child(tallPinnacle, [47.0, 79.0, -36.4], undefined, 0.72),
  );

  // =========================================================================
  // 4. FLOORS 29–53 TALL SQUARE BROADWAY TOWER, BUTTRESSES & OCTAGONAL CROWN (y = 77.2..188m)
  // =========================================================================
  // Central Square Shaft (14.6 x 78.8 x 14.8 at center x = 40.7, z = -23.6) rising cleanly over wings
  parts.push(
    box([14.6, 78.8, 14.8], 'woolworthShaftUpper', {
      pos: [towerCenterX, 116.6, towerCenterZ],
      castShadow: true,
    }),
    box([14.9, 1.0, 15.1], 'woolworthDarkBronze', { pos: [towerCenterX, 116.0, towerCenterZ] }),
    box([14.9, 1.0, 15.1], 'woolworthDarkBronze', { pos: [towerCenterX, 146.5, towerCenterZ] }),
  );
  for (const tx of [33.9, 38.4, 43.0, 47.5]) {
    parts.push(
      box([1.0, 78.8, 1.0], 'woolworthIvory', {
        pos: [tx, 116.6, -16.15],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([1.0, 78.8, 1.0], 'woolworthIvory', {
        pos: [tx, 116.6, -31.05],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const tz of [-16.8, -21.3, -25.9, -30.4]) {
    parts.push(
      box([1.0, 78.8, 1.0], 'woolworthIvory', {
        pos: [48.05, 116.6, tz],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([1.0, 78.8, 1.0], 'woolworthIvory', {
        pos: [33.35, 116.6, tz],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }

  // Double-Tier Flying Buttresses on North & South wing shoulders (seated solidly at y = 79.0m)
  children.push(
    child(flyingButtress, [towerCenterX, 79.0, -16.4], undefined, 1.2),
    child(flyingButtress, [towerCenterX, 79.0, -30.8], [0, Math.PI, 0], 1.2),
  );

  // 45th-Floor Setback Watchtower Pinnacles & Corner Gargoyles (y = 156.0m)
  parts.push(
    box([15.4, 1.6, 15.6], 'woolworthCarvedStone', { pos: [towerCenterX, 156.0, towerCenterZ] }),
  );
  const corners45: readonly [number, number, number][] = [
    [33.9, -16.8, -Math.PI * 0.25],
    [47.5, -16.8, Math.PI * 0.25],
    [33.9, -30.4, -Math.PI * 0.75],
    [47.5, -30.4, Math.PI * 0.75],
  ];
  for (const [cx, cz, cornerYaw] of corners45) {
    children.push(
      child(tallPinnacle, [cx, 156.2, cz], undefined, 1.08),
      child(gargoyle, [cx, 155.4, cz], [0, cornerYaw, 0], 1.95),
    );
  }

  // Floors 46–50 Setback Square Shaft (12.0 x 20.0 x 12.0) + Deep Lancet Arches & Upper Buttresses
  parts.push(
    box([12.0, 20.0, 12.0], 'woolworthShaftUpper', { pos: [towerCenterX, 166.0, towerCenterZ] }),
    pointedArch(9.2, 16.5, 0.75, 'woolworthCarvedStone', { pos: [towerCenterX, 157.0, -17.55] }),
    pointedArch(9.2, 16.5, 0.75, 'woolworthCarvedStone', {
      pos: [towerCenterX, 157.0, -29.65],
      rot: [0, Math.PI, 0],
    }),
    pointedArch(9.2, 16.5, 0.75, 'woolworthCarvedStone', {
      pos: [46.75, 157.0, towerCenterZ],
      rot: [0, Math.PI * 0.5, 0],
    }),
    pointedArch(9.2, 16.5, 0.75, 'woolworthCarvedStone', {
      pos: [34.65, 157.0, towerCenterZ],
      rot: [0, -Math.PI * 0.5, 0],
    }),
  );
  children.push(
    child(flyingButtress, [towerCenterX, 156.6, -17.7], undefined, 0.48),
    child(flyingButtress, [towerCenterX, 156.6, -29.5], [0, Math.PI, 0], 0.48),
    child(flyingButtress, [46.6, 156.6, towerCenterZ], [0, Math.PI * 0.5, 0], 0.48),
    child(flyingButtress, [34.8, 156.6, towerCenterZ], [0, -Math.PI * 0.5, 0], 0.48),
  );

  // Floors 51–53 Octagonal Belvedere Crown + Four Tall Corner Tourelles & Guardians (y = 176..188m)
  parts.push(
    cylinder(6.2, 6.6, 12.0, 8, 'woolworthIvory', {
      pos: [towerCenterX, 182.0, towerCenterZ],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cylinder(6.9, 6.9, 1.4, 8, 'woolworthCarvedStone', {
      pos: [towerCenterX, 188.2, towerCenterZ],
      rot: [0, Math.PI * 0.125, 0],
    }),
  );
  for (let i = 0; i < 8; i += 1) {
    const theta = (i / 8) * Math.PI * 2;
    parts.push(
      box([1.45, 7.6, 0.45], 'woolworthCobaltGold', {
        pos: [towerCenterX + Math.sin(theta) * 6.0, 182.0, towerCenterZ + Math.cos(theta) * 6.0],
        rot: [0, theta, 0],
      }),
    );
  }
  const corners52: readonly [number, number, number][] = [
    [35.2, -18.1, -Math.PI * 0.25],
    [46.2, -18.1, Math.PI * 0.25],
    [35.2, -29.1, -Math.PI * 0.75],
    [46.2, -29.1, Math.PI * 0.75],
  ];
  for (const [cx, cz, cornerYaw] of corners52) {
    children.push(
      child(tallPinnacle, [cx, 176.0, cz], undefined, 1.32),
      child(gargoyle, [cx, 187.5, cz], [0, cornerYaw, 0], 2.0),
    );
  }

  // =========================================================================
  // 5. THREE-TIER VERDIGRIS & GOLD-LEAF SPIRE CROWN (y = 188..232.5m)
  // =========================================================================
  parts.push(
    cone(8.6, 25.0, 4, 'woolworthVerdigrisGold', {
      pos: [towerCenterX, 201.0, towerCenterZ],
      rot: [0, Math.PI * 0.25, 0],
    }),
    cylinder(2.9, 3.3, 6.0, 8, 'woolworthLanternGlow', {
      pos: [towerCenterX, 214.8, towerCenterZ],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cone(3.6, 10.0, 8, 'woolworthVerdigrisGold', {
      pos: [towerCenterX, 222.5, towerCenterZ],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cylinder(0.2, 0.65, 5.2, 6, 'goldAccent', { pos: [towerCenterX, 229.8, towerCenterZ] }),
    octahedron(0.7, 'goldAccent', { pos: [towerCenterX, 232.5, towerCenterZ] }),
  );

  // Projecting gabled spire dormers + Tier 2 lantern ribs around the 4 cardinal faces
  const dormerAngles = [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5];
  for (const angle of dormerAngles) {
    parts.push(
      pointedArch(3.0, 5.2, 1.9, 'woolworthCarvedStone', {
        pos: [towerCenterX + Math.sin(angle) * 4.7, 190.6, towerCenterZ + Math.cos(angle) * 4.7],
        rot: [0, angle, 0],
      }),
      trianglePrism(3.0, 3.2, 2.0, 'woolworthVerdigrisGold', {
        pos: [towerCenterX + Math.sin(angle) * 3.6, 195.4, towerCenterZ + Math.cos(angle) * 3.6],
        rot: [0, angle, 0],
      }),
    );
  }
  for (let i = 0; i < 8; i += 1) {
    const theta = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
    parts.push(
      box([0.36, 6.2, 0.36], 'woolworthIvory', {
        pos: [towerCenterX + Math.sin(theta) * 3.15, 214.8, towerCenterZ + Math.cos(theta) * 3.15],
      }),
    );
  }

  return {
    name: 'Woolworth_Building',
    parts,
    colliders: [
      // South & North Wing outer perimeter walls (x in [14.0, 48.0])
      collider([31.0, 12.0, -10.45], [17.0, 12.0, 0.45]),
      collider([31.0, 12.0, -36.75], [17.0, 12.0, 0.45]),
      // West wing ends + low court wall (y <= 12.2m, clear below y=14m upper court sightline) + court roof
      collider([14.25, 12.0, -14.0], [0.4, 12.0, 4.0]),
      collider([14.25, 12.0, -33.2], [0.4, 12.0, 4.0]),
      collider([14.25, 6.1, towerCenterZ], [0.4, 6.1, 5.6]),
      collider([23.7, 12.1, towerCenterZ], [9.7, 0.25, 5.6]),
      // East Broadway wall split around 233 Broadway revolving door portal (z in [-25.1, -22.1], y in [0, 3.6])
      collider([47.6, 12.0, -16.05], [0.45, 12.0, 6.05]),
      collider([47.6, 12.0, -31.15], [0.45, 12.0, 6.05]),
      collider([47.6, 13.8, towerCenterZ], [0.45, 10.2, 1.7]),
    ],
    lights: [
      pointLight([37.4, 6.2, -8.2], 0xffcc7a, 14, 20, 1.35),
      pointLight([49.8, 5.2, -23.6], 0xffcc7a, 16, 22, 1.35),
    ],
    halos: [halo([towerCenterX, 232.5, towerCenterZ], [5.8, 5.8], 0xffe09c, 0.68)],
    children,
  };
}
