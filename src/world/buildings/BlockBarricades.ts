import {
  type Blueprint,
  type BlueprintChild,
  child,
  collider,
  type ColliderSpec,
} from '@/world/core/Blueprint';
import {
  createPoliceBarrierBlueprint,
  createTrafficConeBlueprint,
} from '@/world/prefabs/PoliceBarrier';

/**
 * Physical NYPD sawhorse police barricades, traffic cones, and full-height invisible
 * perimeter walls sealing every external street and plaza exit around the 7-edge
 * playable Lower Manhattan polygon:
 *   Broadway (Chambers -> Park Pl) -> Park Pl (Broadway -> Church) ->
 *   Church (Park Pl -> Fulton) -> Fulton (Church -> Broadway) ->
 *   Broadway (Fulton -> Park Row) -> Park Row / Centre St (Broadway -> Chambers) ->
 *   Chambers (Centre St -> Broadway).
 */
export function createBlockBarricadesBlueprint(): Blueprint {
  const barrier = createPoliceBarrierBlueprint();
  const cone = createTrafficConeBlueprint();
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  const addXRun = (
    targetChildren: BlueprintChild[],
    targetColliders: ColliderSpec[],
    xStart: number,
    xEnd: number,
    z: number,
    yAt: (x: number) => number,
    halfXOverride?: number,
    cones?: readonly (readonly [number, number])[],
  ): void => {
    const span = xEnd - xStart;
    const count = Math.max(1, Math.floor(span / 2.45));
    if (count === 1) {
      const mx = (xStart + xEnd) * 0.5;
      targetChildren.push(child(barrier, [mx, yAt(mx), z]));
    } else {
      const step = span / count;
      for (let i = 0; i < count; i += 1) {
        const bx = xStart + (i + 0.5) * step;
        targetChildren.push(child(barrier, [bx, yAt(bx), z]));
      }
    }
    if (cones) {
      for (const [cx, cz] of cones) {
        targetChildren.push(child(cone, [cx, yAt(cx), cz]));
      }
    }
    targetColliders.push(
      collider([(xStart + xEnd) * 0.5, 6.0, z], [halfXOverride ?? span * 0.5 + 0.2, 6.0, 0.45]),
    );
  };

  const addZRun = (
    targetChildren: BlueprintChild[],
    targetColliders: ColliderSpec[],
    x: number,
    zStart: number,
    zEnd: number,
    yAt: (z: number) => number,
    halfZOverride?: number,
    cones?: readonly (readonly [number, number])[],
  ): void => {
    const span = zEnd - zStart;
    const count = Math.max(1, Math.floor(span / 2.45));
    if (count === 1) {
      const mz = (zStart + zEnd) * 0.5;
      targetChildren.push(child(barrier, [x, yAt(mz), mz], [0, Math.PI * 0.5, 0]));
    } else {
      const step = span / count;
      for (let i = 0; i < count; i += 1) {
        const bz = zStart + (i + 0.5) * step;
        targetChildren.push(child(barrier, [x, yAt(bz), bz], [0, Math.PI * 0.5, 0]));
      }
    }
    if (cones) {
      for (const [cx, cz] of cones) {
        targetChildren.push(child(cone, [cx, yAt(cz), cz]));
      }
    }
    targetColliders.push(
      collider([x, 6.0, (zStart + zEnd) * 0.5], [0.45, 6.0, halfZOverride ?? span * 0.5 + 0.2]),
    );
  };

  const zero = (): number => 0.0;
  const curb = (): number => 0.15;

  // 1. Broadway North of Chambers St (z = -189.2, x in [47.8, 73.0])
  addXRun(
    children,
    colliders,
    47.8,
    73.0,
    -189.2,
    (x) => (x < 49.8 || x > 68.0 ? 0.15 : 0.0),
    13.0,
    [
      [50.2, -188.4],
      [67.2, -188.4],
    ],
  );

  // 2. Chambers St West of Broadway (x = 47.6, z in [-189.2, -173.4])
  addZRun(
    children,
    colliders,
    47.6,
    -189.2,
    -173.4,
    (z) => (z < -187.0 || z > -175.2 ? 0.15 : 0.0),
    8.2,
    [
      [48.4, -186.2],
      [48.4, -176.0],
    ],
  );

  // 3. Warren St West of Broadway (x = 47.6, z in [-140.6, -127.2])
  addZRun(
    children,
    colliders,
    47.6,
    -140.6,
    -127.2,
    (z) => (z < -138.8 || z > -129.0 ? 0.15 : 0.0),
    6.9,
    [
      [48.4, -138.0],
      [48.4, -129.8],
    ],
  );

  // 4. Murray St West of Broadway (x = 47.6, z in [-94.7, -81.3])
  addZRun(
    children,
    colliders,
    47.6,
    -94.7,
    -81.3,
    (z) => (z < -92.9 || z > -83.1 ? 0.15 : 0.0),
    6.9,
    [
      [48.4, -92.1],
      [48.4, -83.9],
    ],
  );

  // 5. Church St North of Park Place (z = -50.4, x in [-70.6, -45.8])
  addXRun(
    children,
    colliders,
    -70.6,
    -45.8,
    -50.4,
    (x) => (x < -68.0 || x > -48.0 ? 0.15 : 0.0),
    12.8,
    [
      [-67.2, -49.6],
      [-48.8, -49.6],
    ],
  );

  // 6. Park Place West of Church St (x = -70.4, z in [-50.6, -37.0])
  addZRun(
    children,
    colliders,
    -70.4,
    -50.6,
    -37.0,
    (z) => (z < -48.6 || z > -38.8 ? 0.15 : 0.0),
    7.0,
    [
      [-69.6, -47.8],
      [-69.6, -39.6],
    ],
  );

  // 7. Barclay St West of Church St (x = -70.4, z in [-10.2, +10.2])
  addZRun(children, colliders, -70.4, -10.2, 10.2, (z) => (Math.abs(z) > 5.3 ? 0.15 : 0.0), 10.5, [
    [-69.6, -4.6],
    [-69.6, 4.6],
  ]);

  // 8. Vesey St West of Church St (x = -70.4, z in [45.8, 59.8])
  addZRun(children, colliders, -70.4, 45.8, 59.8, (z) => (z < 48.0 || z > 56.0 ? 0.15 : 0.0), 7.2, [
    [-69.6, 48.6],
    [-69.6, 55.4],
  ]);

  // 9. Fulton St West of Church St / WTC Plaza (x = -70.4, z in [89.2, 104.2])
  addZRun(
    children,
    colliders,
    -70.4,
    89.2,
    104.2,
    (z) => (z < 92.5 || z > 102.0 ? 0.15 : 0.0),
    7.7,
    [
      [-69.6, 93.0],
      [-69.6, 101.0],
    ],
  );

  // 10. Church St South of Fulton St (z = +104.0) + 55 Church west setback & 195 Broadway alley
  addXRun(
    children,
    colliders,
    -70.8,
    -44.8,
    104.0,
    (x) => (x < -68.0 || x > -48.0 ? 0.15 : 0.0),
    13.2,
    [
      [-67.2, 103.2],
      [-48.8, 103.2],
    ],
  );
  addZRun(children, colliders, -45.0, 104.0, 109.2, curb, 2.8);
  addXRun(children, colliders, -15.2, -11.8, 104.0, curb, 2.0);

  // 11. Broadway South of Fulton St (z = +103.8, x in [45.5, 72.4])
  addXRun(
    children,
    colliders,
    45.5,
    72.4,
    103.8,
    (x) => (x < 48.0 || x > 68.0 ? 0.15 : 0.0),
    13.6,
    [
      [48.8, 103.0],
      [67.2, 103.0],
    ],
  );

  // 12. Fulton St East of Broadway (x = +72.0, z in [90.2, 104.0])
  addZRun(
    children,
    colliders,
    72.0,
    90.2,
    104.0,
    (z) => (z < 92.5 || z > 102.0 ? 0.15 : 0.0),
    7.1,
    [
      [71.2, 93.2],
      [71.2, 101.0],
    ],
  );

  // 13. Ann St Broadway East stub (x = +72.0, z in [51.2, 58.8])
  addZRun(children, colliders, 72.0, 51.2, 58.8, curb, 3.9);

  // 14. Elk St North of Chambers St (z = -189.2, x in [145.8, 166.2])
  addXRun(
    children,
    colliders,
    145.8,
    166.2,
    -189.2,
    (x) => (x < 148.8 || x > 158.2 ? 0.15 : 0.0),
    10.4,
    [
      [149.6, -188.4],
      [157.4, -188.4],
    ],
  );

  // 15. Park Row Seg 1 & Seg 2 east side-street exits (aligned in ParkRowFacades local frames)
  const seg1Children: BlueprintChild[] = [];
  const seg1Colliders: ColliderSpec[] = [];
  const seg2Children: BlueprintChild[] = [];
  const seg2Colliders: ColliderSpec[] = [];

  // 15a. Ann St SE gap & 15b. Beekman St SE gap
  addXRun(seg1Children, seg1Colliders, 10.8, 24.5, -0.4, curb, 7.0);
  addXRun(seg1Children, seg1Colliders, 88.5, 102.5, -0.4, curb, 7.0);

  // 15c. Spruce St SE gap & 15d. Frankfort St SE gap in Seg 2 frame
  addXRun(seg2Children, seg2Colliders, -5.6, 10.4, 9.0, curb, 8.2);
  addXRun(seg2Children, seg2Colliders, 43.8, 62.6, 9.0, curb, 9.6, [
    [46.0, 8.2],
    [60.0, 8.2],
  ]);

  seg1Children.push(
    child(
      {
        name: 'Block_Barricades_ParkRow_Seg2',
        colliders: seg2Colliders,
        children: seg2Children,
      },
      [142.0, 0, -9.0],
      [0, 0.267, 0],
    ),
  );
  children.push(
    child(
      {
        name: 'Block_Barricades_ParkRow',
        colliders: seg1Colliders,
        children: seg1Children,
      },
      [63.9, 0, 58.8],
      [0, 0.72, 0],
    ),
  );

  // 16. Brooklyn Bridge Promenade Ramp Mouth (aligned in BrooklynBridge local frame)
  const bridgeChildren: BlueprintChild[] = [];
  const bridgeColliders: ColliderSpec[] = [];
  addZRun(bridgeChildren, bridgeColliders, 0.4, -11.6, 13.6, () => 0.25, 13.0, [
    [-0.5, -6.0],
    [-0.5, 6.0],
  ]);
  children.push(
    child(
      {
        name: 'Block_Barricades_BrooklynBridge',
        colliders: bridgeColliders,
        children: bridgeChildren,
      },
      [206.0, 0, -104.0],
      [0, -0.24, 0],
    ),
  );

  // 17. Centre Street Corridor east/north exits (aligned in Centre_Street_Corridor local frame)
  const centreChildren: BlueprintChild[] = [];
  const centreColliders: ColliderSpec[] = [];
  addXRun(centreChildren, centreColliders, 0.8, 8.6, -11.4, zero, 4.1);
  addZRun(centreChildren, centreColliders, 8.4, -43.8, -11.2, zero, 16.5, [
    [7.5, -15.0],
    [7.5, -39.0],
  ]);
  addZRun(centreChildren, centreColliders, 9.0, -92.8, -73.4, zero, 9.8, [
    [8.1, -86.5],
    [8.1, -78.5],
  ]);
  addXRun(centreChildren, centreColliders, -16.0, 9.4, -88.5, zero, 13.0, [
    [-6.0, -87.6],
    [6.0, -87.6],
  ]);
  children.push(
    child(
      {
        name: 'Block_Barricades_CentreSt',
        colliders: centreColliders,
        children: centreChildren,
      },
      [206.0, 0, -104.0],
      [0, -0.183, 0],
    ),
  );

  return {
    name: 'Block_Perimeter_Barricades',
    colliders,
    children,
  };
}
