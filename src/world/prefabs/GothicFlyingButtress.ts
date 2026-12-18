import { type Blueprint, box, child } from '@/world/core/Blueprint';
import { createGothicGargoyleBlueprint } from '@/world/prefabs/GothicGargoyle';
import { createGothicPinnacleBlueprint } from '@/world/prefabs/GothicPinnacle';

/**
 * Double-tier Gothic flying buttress extending along +Z from an upper tower wall,
 * anchored by an outer buttress pier topped with a crocket pinnacle and perched gargoyle.
 */
export function createGothicFlyingButtressBlueprint(): Blueprint {
  const compactPinnacle = createGothicPinnacleBlueprint('compact');
  const gargoyle = createGothicGargoyleBlueprint();

  return {
    name: 'Gothic_FlyingButtress',
    parts: [
      // Outer vertical stepped buttress pier at z = 2.9m
      box([1.25, 3.6, 1.35], 'woolworthCarvedStone', { pos: [0, 1.8, 2.9] }),
      box([1.05, 3.2, 1.1], 'woolworthIvory', { pos: [0, 5.2, 2.9] }),
      // Upper and lower inclined diagonal flyer arches
      box([0.62, 0.72, 3.6], 'woolworthCarvedStone', { pos: [0, 6.1, 1.45], rot: [0.46, 0, 0] }),
      box([0.56, 0.62, 3.5], 'woolworthCarvedStone', { pos: [0, 4.1, 1.45], rot: [0.44, 0, 0] }),
      // Vertical pierced tracery struts bridging the flyers
      box([0.36, 1.9, 0.36], 'woolworthCarvedStone', { pos: [0, 5.1, 1.0] }),
      box([0.36, 1.9, 0.36], 'woolworthCarvedStone', { pos: [0, 5.1, 1.9] }),
    ],
    children: [child(compactPinnacle, [0, 6.8, 2.9]), child(gargoyle, [0, 4.9, 3.45])],
  };
}
