import { type Blueprint, box } from '@/world/core/Blueprint';

/**
 * Granite & pixel cedar-slat bench with recessed warm under-bench LED strip.
 */
export function createParkBenchBlueprint(): Blueprint {
  return {
    name: 'Plaza_ParkBench',
    parts: [
      box([0.56, 0.36, 2.9], 'fourSeasonsGranite', { pos: [0, 0.34, 0] }),
      box([0.58, 0.05, 2.8], 'plazaStepLight', { pos: [0, 0.49, 0] }),
      box([0.75, 0.14, 3.2], 'plazaBenchWood', { pos: [0, 0.57, 0] }),
    ],
  };
}
