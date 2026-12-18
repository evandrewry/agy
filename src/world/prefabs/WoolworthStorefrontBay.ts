import { type Blueprint, box, type MeshPartSpec, pointedArch } from '@/world/core/Blueprint';

export type WoolworthStorefrontVariant = 'retail' | 'portal' | 'portal-marquee';

/**
 * Authentic Woolworth Building ground-to-3rd-floor north/south street bay:
 * - Strictly flat-headed rectangular ground floor (no ground-level arches) framed by
 *   polished grey granite plinths and dark bronze mullions/transoms
 * - Pierced Gothic quatrefoil frieze belt course dividing the 1st and 2nd stories
 * - Tall 2nd-3rd-floor flattened Tudor Gothic arch framing multi-light ivory mullions
 */
export function createWoolworthStorefrontBayBlueprint(
  variant: WoolworthStorefrontVariant,
): Blueprint {
  const isPortal = variant !== 'retail';
  const w = isPortal ? 4.6 : 4.1;
  const halfW = w * 0.5;
  const pierW = 0.68;
  const innerW = w - pierW * 2;
  const depth = 0.85;

  const parts: MeshPartSpec[] = [];

  // Flanking granite plinth bases + cream limestone structural piers (y = 0..10.5m)
  for (const sx of [-(halfW - pierW * 0.5), halfW - pierW * 0.5]) {
    parts.push(
      box([pierW, 1.65, depth], 'fourSeasonsGranite', { pos: [sx, 0.825, 0] }),
      box([pierW, 8.85, depth], 'woolworthBaseLimestone', { pos: [sx, 6.075, 0] }),
      // Carved stone grotesque corbel near top of 2nd-3rd story arch spring
      box([0.34, 0.42, 0.36], 'woolworthCarvedStone', { pos: [sx, 9.5, 0.48] }),
    );
  }

  // Ground Floor (y = 0..4.4m): strictly rectangular flat-headed storefronts or portals
  if (isPortal) {
    // 5 Barclay St / 2 Park Place deeply recessed flat-linteled vestibule & bronze doors
    parts.push(
      box([innerW, 0.1, 0.72], 'fourSeasonsGranite', { pos: [0, 0.05, -0.22] }),
      box([innerW, 3.7, 0.16], 'fourSeasonsLobbyGlow', { pos: [0, 1.9, -0.58] }),
      box([0.12, 3.7, 0.56], 'woolworthDarkBronze', { pos: [-(innerW * 0.5 - 0.06), 1.9, -0.3] }),
      box([0.12, 3.7, 0.56], 'woolworthDarkBronze', { pos: [innerW * 0.5 - 0.06, 1.9, -0.3] }),
      box([innerW, 3.55, 0.08], 'fourSeasonsGlass', { pos: [0, 1.85, -0.35] }),
      box([0.12, 2.75, 0.14], 'woolworthDarkBronze', { pos: [0, 1.4, -0.31] }),
      box([0.1, 3.55, 0.14], 'woolworthDarkBronze', { pos: [-0.9, 1.85, -0.31] }),
      box([0.1, 3.55, 0.14], 'woolworthDarkBronze', { pos: [0.9, 1.85, -0.31] }),
      box([innerW, 0.14, 0.16], 'woolworthDarkBronze', { pos: [0, 2.75, -0.3] }),
      box([innerW + 0.04, 0.76, 0.44], 'woolworthDarkBronze', { pos: [0, 4.04, -0.05] }),
      box([innerW + 0.08, 0.1, 0.48], 'barclayBronze', { pos: [0, 3.68, -0.01] }),
    );

    if (variant === 'portal-marquee') {
      // 2 Park Place projecting flat dark-metal entrance marquee
      parts.push(
        box([3.6, 0.36, 1.85], 'woolworthDarkBronze', {
          pos: [0, 4.15, 1.05],
          castShadow: true,
        }),
        box([3.3, 0.08, 1.55], 'fourSeasonsMarqueeGlow', { pos: [0, 3.95, 1.02] }),
      );
    }
  } else {
    // 3-pane flat-headed rectangular retail storefront with dark bronze mullions & fascia
    parts.push(
      box([innerW, 0.38, 0.4], 'woolworthDarkBronze', { pos: [0, 0.19, -0.1] }),
      box([innerW, 3.6, 0.14], 'fourSeasonsLobbyGlow', { pos: [0, 2.0, -0.32] }),
      box([innerW, 3.5, 0.08], 'fourSeasonsGlass', { pos: [0, 2.0, -0.18] }),
      box([0.09, 3.6, 0.16], 'woolworthDarkBronze', { pos: [-innerW / 6, 2.0, -0.1] }),
      box([0.09, 3.6, 0.16], 'woolworthDarkBronze', { pos: [innerW / 6, 2.0, -0.1] }),
      box([innerW, 0.12, 0.18], 'woolworthDarkBronze', { pos: [0, 2.85, -0.08] }),
      box([innerW + 0.04, 0.84, 0.36], 'woolworthDarkBronze', { pos: [0, 3.97, -0.02] }),
      box([innerW + 0.08, 0.1, 0.44], 'barclayBronze', { pos: [0, 3.52, 0.02] }),
    );
  }

  // Pierced Gothic quatrefoil frieze belt course (y = 4.4..4.95m)
  parts.push(
    box([w - 0.2, 0.56, 0.82], 'woolworthCarvedStone', { pos: [0, 4.68, 0.04] }),
    box([innerW + 0.16, 0.28, 0.86], 'woolworthDarkBronze', { pos: [0, 4.66, 0.06] }),
    box([w - 0.1, 0.12, 0.9], 'woolworthCarvedStone', { pos: [0, 4.92, 0.07] }),
  );

  // 2nd–3rd Floor Wide Flattened Tudor Gothic Arch (y = 4.95..10.45m)
  parts.push(
    pointedArch(w - 0.65, 5.5, 0.72, 'woolworthCarvedStone', {
      pos: [0, 4.95, 0.04],
      archWidthRatio: 0.86,
      springRatio: 0.78,
      apexRatio: 0.92,
      segments: 6,
    }),
    box([innerW, 5.2, 0.14], 'fourSeasonsLobbyGlow', { pos: [0, 7.6, -0.26] }),
    box([innerW, 5.1, 0.08], 'fourSeasonsGlass', { pos: [0, 7.6, -0.14] }),
    box([innerW, 0.22, 0.24], 'woolworthIvory', { pos: [0, 7.85, -0.04] }),
  );

  const mullionXs = isPortal ? [-innerW * 0.25, 0, innerW * 0.25] : [-innerW / 6, innerW / 6];
  for (const mx of mullionXs) {
    parts.push(box([0.12, 5.1, 0.2], 'woolworthIvory', { pos: [mx, 7.55, -0.06] }));
  }

  return {
    name: `Woolworth_Storefront_${variant}`,
    parts,
  };
}
