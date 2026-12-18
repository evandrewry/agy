import { type Blueprint, box, cylinder } from '@/world/core/Blueprint';

/**
 * West across Church Street backdrop skyline:
 * 90 Church Street, 100 Church Street, 7 World Trade Center, and One WTC + Spire.
 */
export function createWestSkylineBackdropBlueprint(): Blueprint {
  return {
    name: 'West_Church_Street_Backdrop',
    parts: [
      box([26.0, 74.0, 36.0], 'federalLimestone', { pos: [-81.0, 37.0, -26.0] }),
      box([16.0, 8.0, 24.0], 'federalLimestone', { pos: [-81.0, 78.0, -26.0] }),
      box([28.0, 86.0, 36.0], 'office100Glass', { pos: [-82.0, 43.0, 28.0] }),
      box([36.0, 192.0, 24.0], 'sevenWtcGlass', { pos: [-122.0, 96.0, -28.0] }),
      cylinder(13.5, 22.0, 290.0, 8, 'oneWtcGlass', {
        pos: [-148.0, 145.0, 42.0],
        rot: [0, Math.PI * 0.125, 0],
      }),
      cylinder(0.45, 1.8, 72.0, 6, 'oneWtcSpire', { pos: [-148.0, 326.0, 42.0] }),
    ],
  };
}
