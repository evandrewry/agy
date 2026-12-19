import {
  type Blueprint,
  box,
  child,
  collider,
  cylinder,
  type PartTag,
} from '@/world/core/Blueprint';

/**
 * Bronze-and-glass architectural revolving door drum with open walkable front/back
 * passages, a tagged spinning 4-wing rotor, and slim side-drum colliders.
 */
export function createRevolvingDoorBlueprint(rotorTag?: PartTag): Blueprint {
  const rotor: Blueprint = {
    name: 'Barclay_RevolvingDoor_Rotor',
    parts: [
      // Central brass spindle
      cylinder(0.08, 0.08, 2.72, 8, 'barclayBrass', { pos: [0, 1.36, 0] }),
      // Crossing semi-transparent glass wings (2.46m wide span, 2.38m tall)
      box([2.46, 2.38, 0.04], 'barclayGlass', { pos: [0, 1.34, 0] }),
      box([0.04, 2.38, 2.46], 'barclayGlass', { pos: [0, 1.34, 0] }),
      // Slim bronze perimeter frames (top/bottom/outer stiles) along X wing
      box([2.52, 0.14, 0.09], 'barclayBronze', { pos: [0, 2.58, 0] }),
      box([2.52, 0.24, 0.09], 'barclayBronze', { pos: [0, 0.14, 0] }),
      box([0.09, 2.58, 0.09], 'barclayBronze', { pos: [-1.24, 1.34, 0] }),
      box([0.09, 2.58, 0.09], 'barclayBronze', { pos: [1.24, 1.34, 0] }),
      // Slim bronze perimeter frames along Z wing
      box([0.09, 0.14, 2.52], 'barclayBronze', { pos: [0, 2.58, 0] }),
      box([0.09, 0.24, 2.52], 'barclayBronze', { pos: [0, 0.14, 0] }),
      box([0.09, 2.58, 0.09], 'barclayBronze', { pos: [0, 1.34, -1.24] }),
      box([0.09, 2.58, 0.09], 'barclayBronze', { pos: [0, 1.34, 1.24] }),
      // Horizontal brass push bars at waist/hand height
      box([2.24, 0.07, 0.13], 'barclayBrass', { pos: [0, 1.15, 0] }),
      box([0.13, 0.07, 2.24], 'barclayBrass', { pos: [0, 1.15, 0] }),
    ],
  };

  return {
    name: 'Barclay_RevolvingDoor',
    parts: [
      // Outer circular bronze drum cornice
      cylinder(1.44, 1.44, 0.34, 14, 'barclayBronze', { pos: [0, 2.88, 0] }),
      // Curved glass side drum shells leaving front (-Z) and back (+Z) wide open
      cylinder(1.38, 1.38, 2.7, 10, 'barclayGlass', {
        pos: [0, 1.36, 0],
        openEnded: true,
        thetaStart: Math.PI * 0.28,
        thetaLength: Math.PI * 0.44,
      }),
      cylinder(1.38, 1.38, 2.7, 10, 'barclayGlass', {
        pos: [0, 1.36, 0],
        openEnded: true,
        thetaStart: Math.PI * 1.28,
        thetaLength: Math.PI * 0.44,
      }),
      // Four vertical bronze corner drum stiles framing front/back thresholds
      box([0.14, 2.82, 0.14], 'barclayBronze', { pos: [-1.06, 1.4, -0.92] }),
      box([0.14, 2.82, 0.14], 'barclayBronze', { pos: [1.06, 1.4, -0.92] }),
      box([0.14, 2.82, 0.14], 'barclayBronze', { pos: [-1.06, 1.4, 0.92] }),
      box([0.14, 2.82, 0.14], 'barclayBronze', { pos: [1.06, 1.4, 0.92] }),
    ],
    colliders: [
      collider([-1.36, 1.4, 0], [0.16, 1.4, 0.72]),
      collider([1.36, 1.4, 0], [0.16, 1.4, 0.72]),
    ],
    children: [child(rotor, [0, 0, 0], [0, Math.PI * 0.25, 0], undefined, rotorTag)],
  };
}
