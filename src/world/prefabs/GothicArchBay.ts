import {
  type Blueprint,
  box,
  cone,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  type PartTag,
  plane,
  pointedArch,
} from '@/world/core/Blueprint';

/**
 * Multi-layered 3D pointed Gothic arch bay with stepped carved stone archivolt,
 * flanking colonnettes, cobalt-gold spandrels, dark bronze rose tracery, and glowing alcove.
 */
export function createGothicArchBayBlueprint(
  variant: 'grand' | 'narrow' | 'storefront',
  options?: { portalOcclusionTag?: PartTag },
): Blueprint {
  const dims =
    variant === 'grand'
      ? { w: 6.6, h: 11.4, depth: 0.9 }
      : variant === 'narrow'
        ? { w: 4.6, h: 10.4, depth: 0.8 }
        : { w: 4.1, h: 7.4, depth: 0.7 };

  const { w, h, depth } = dims;
  const portalOcclusionTag = variant === 'grand' ? options?.portalOcclusionTag : undefined;

  const parts: MeshPartSpec[] = [
    // Deep outer limestone frame with true pointed ogive arch cutout
    pointedArch(w, h, depth, 'woolworthBaseLimestone', {
      pos: [0, 0, 0],
      archWidthRatio: 0.74,
      springRatio: 0.56,
      apexRatio: 0.92,
      segments: 6,
    }),
    // Stepped carved-stone inner archivolt ring
    pointedArch(w * 0.86, h * 0.94, depth * 0.56, 'woolworthCarvedStone', {
      pos: [0, 0, -depth * 0.16],
      archWidthRatio: 0.76,
      springRatio: 0.55,
      apexRatio: 0.91,
      segments: 6,
    }),
  ];

  if (portalOcclusionTag) {
    // Upper arch glow, glass & tracery stay permanently visible above the y = 3.65 transom
    parts.push(
      box([w * 0.76, 6.45, 0.2], 'fourSeasonsLobbyGlow', {
        pos: [0, 6.88, -depth * 0.46],
      }),
      box([w * 0.72, 6.45, 0.12], 'fourSeasonsGlass', {
        pos: [0, 6.88, -depth * 0.3],
      }),
      plane(w * 0.7, 6.1, 'woolworthBronzeTracery', {
        pos: [0, 6.7, -depth * 0.2],
      }),
      // Lower doorway occlusion panels hidden once Woolworth Lobby streams in
      box([w * 0.72, 3.6, 0.2], 'fourSeasonsLobbyGlow', {
        pos: [0, 1.8, -depth * 0.46],
        tag: portalOcclusionTag,
      }),
      box([w * 0.72, 3.6, 0.12], 'fourSeasonsGlass', {
        pos: [0, 1.8, -depth * 0.3],
        tag: portalOcclusionTag,
      }),
      plane(w * 0.7, 3.5, 'woolworthBronzeTracery', {
        pos: [0, 1.75, -depth * 0.2],
        tag: portalOcclusionTag,
      }),
    );
  } else {
    // Glowing interior arcade backdrop, dusk glass pane & alpha-cutout bronze Gothic tracery
    parts.push(
      box([w * 0.76, h * 0.88, 0.2], 'fourSeasonsLobbyGlow', {
        pos: [0, h * 0.44, -depth * 0.46],
      }),
      box([w * 0.72, h * 0.84, 0.12], 'fourSeasonsGlass', {
        pos: [0, h * 0.42, -depth * 0.3],
      }),
      plane(w * 0.7, h * 0.82, 'woolworthBronzeTracery', {
        pos: [0, h * 0.41, -depth * 0.2],
      }),
    );
  }

  // Flanking Gothic colonnette shafts + cobalt-gold spandrel plaques
  const pierOffset = w * 0.4;
  for (const sx of [-pierOffset, pierOffset]) {
    parts.push(
      box([0.52, 0.95, depth * 0.9], 'woolworthCarvedStone', { pos: [sx, 0.475, depth * 0.08] }),
      cylinder(0.17, 0.19, h * 0.54, 6, 'woolworthIvory', {
        pos: [sx, h * 0.27 + 0.5, depth * 0.16],
      }),
      box([0.48, 0.4, 0.48], 'woolworthCarvedStone', {
        pos: [sx, h * 0.54 + 0.4, depth * 0.14],
      }),
      box([w * 0.16, h * 0.11, 0.14], 'woolworthCobaltGold', {
        pos: [sx * 0.88, h * 0.83, depth * 0.36],
      }),
    );
  }

  const halos: HaloSpec[] = [];
  if (variant !== 'storefront') {
    const stileOffset = portalOcclusionTag ? 1.55 : w * 0.18;
    parts.push(
      // Dark bronze portal transom & vertical entrance door stiles
      box([w * 0.72, 0.32, 0.34], 'woolworthDarkBronze', { pos: [0, 3.65, -depth * 0.15] }),
      box([0.16, 3.6, 0.28], 'woolworthDarkBronze', { pos: [-stileOffset, 1.8, -depth * 0.14] }),
      box([0.16, 3.6, 0.28], 'woolworthDarkBronze', { pos: [stileOffset, 1.8, -depth * 0.14] }),
      // Hanging bronze Gothic pendant lantern inside arch soffit
      cylinder(0.03, 0.03, 1.2, 5, 'woolworthDarkBronze', { pos: [0, 5.2, 0.04] }),
      cone(0.32, 0.24, 6, 'woolworthDarkBronze', { pos: [0, 4.6, 0.04] }),
      cylinder(0.24, 0.18, 0.48, 6, 'woolworthLanternGlow', { pos: [0, 4.25, 0.04] }),
    );
    halos.push(halo([0, 4.25, 0.04], [1.9, 1.9], 0xffca7a, 0.56));
  }

  return {
    name: `Gothic_ArchBay_${variant}`,
    parts,
    halos: halos.length > 0 ? halos : undefined,
  };
}
