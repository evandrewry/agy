import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  dodecahedron,
  halo,
  type MeshPartSpec,
  plane,
  pointLight,
  pointedArch,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createElevatorDoorBayBlueprint,
  createInteriorChandelierBlueprint,
} from '@/world/prefabs/InteriorFurniture';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';

/**
 * Woolworth Building First-Floor Lobby ("Cathedral of Commerce"):
 * Cruciform veined Skyros marble arcade, Byzantine glass-mosaic barrel-vaulted ceiling,
 * luminous stained-glass skylight, grotesque gilded corbels, Gothic bronze elevator banks,
 * walkable 16-step grand central staircase ascending to a mezzanine overlook.
 */
export function createWoolworthLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Solid mosaic marble floor (y = 0 walkable surface)
  parts.push(
    box([26.0, 0.5, 34.0], 'woolworthLobbyFloor', {
      pos: [0, -0.25, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([0, -0.25, 0], [13.0, 0.25, 17.0]));

  // Perimeter Skyros marble walls (enclosed room with dusk-lit Barclay St exit bay)
  parts.push(
    box([26.8, 12.2, 0.6], 'woolworthSkyrosMarble', {
      pos: [0, 6.1, -17.1],
      receiveShadow: true,
    }),
    box([26.8, 12.2, 0.6], 'woolworthSkyrosMarble', {
      pos: [0, 6.1, 17.1],
      receiveShadow: true,
    }),
    box([0.6, 12.2, 34.8], 'woolworthSkyrosMarble', {
      pos: [-13.1, 6.1, 0],
      receiveShadow: true,
    }),
    box([0.6, 12.2, 34.8], 'woolworthSkyrosMarble', {
      pos: [13.1, 6.1, 0],
      receiveShadow: true,
    }),
    // Lower dark bronze wainscot baseboard trim
    box([25.8, 0.55, 0.2], 'darkMetal', { pos: [0, 0.275, -16.75] }),
    box([0.2, 0.55, 33.8], 'darkMetal', { pos: [-12.75, 0.275, 0] }),
    box([0.2, 0.55, 33.8], 'darkMetal', { pos: [12.75, 0.275, 0] }),
  );
  colliders.push(
    collider([0, 6.0, -17.1], [13.4, 6.0, 0.35]),
    collider([0, 6.0, 17.1], [13.4, 6.0, 0.35]),
    collider([-13.1, 6.0, 0], [0.35, 6.0, 17.4]),
    collider([13.1, 6.0, 0], [0.35, 6.0, 17.4]),
  );

  // Stepped Byzantine gold-mosaic barrel-vaulted ceiling (castShadow: false so interiors stay bright)
  parts.push(
    // Lower side-aisle ceilings
    box([7.4, 0.45, 34.0], 'woolworthByzantineMosaic', {
      pos: [-9.3, 8.8, 0],
      castShadow: false,
    }),
    box([7.4, 0.45, 34.0], 'woolworthByzantineMosaic', {
      pos: [9.3, 8.8, 0],
      castShadow: false,
    }),
    // Sloped mosaic barrel-vault haunches
    box([3.2, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [-5.8, 10.6, 0],
      rot: [0, 0, 0.68],
      castShadow: false,
    }),
    box([3.2, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [5.8, 10.6, 0],
      rot: [0, 0, -0.68],
      castShadow: false,
    }),
    box([3.4, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [-3.4, 12.25, 0],
      rot: [0, 0, 0.34],
      castShadow: false,
    }),
    box([3.4, 0.4, 34.0], 'woolworthByzantineMosaic', {
      pos: [3.4, 12.25, 0],
      rot: [0, 0, -0.34],
      castShadow: false,
    }),
    // Crown vault cap (north & south of central skylight)
    box([6.4, 0.45, 13.0], 'woolworthByzantineMosaic', {
      pos: [0, 13.25, -10.5],
      castShadow: false,
    }),
    box([6.4, 0.45, 11.8], 'woolworthByzantineMosaic', {
      pos: [0, 13.25, 11.1],
      castShadow: false,
    }),
    // Luminous central crossing stained-glass skylight
    box([6.6, 0.25, 9.2], 'woolworthStainedSkylight', {
      pos: [0, 13.15, 0.6],
      castShadow: false,
    }),
    // Gilded skylight frame trim
    box([6.9, 0.45, 0.35], 'goldAccent', { pos: [0, 12.95, -4.0], castShadow: false }),
    box([6.9, 0.45, 0.35], 'goldAccent', { pos: [0, 12.95, 5.2], castShadow: false }),
    box([0.35, 0.45, 9.2], 'goldAccent', { pos: [-3.35, 12.95, 0.6], castShadow: false }),
    box([0.35, 0.45, 9.2], 'goldAccent', { pos: [3.35, 12.95, 0.6], castShadow: false }),
  );

  // Cruciform Skyros veined marble arcade piers, pointed arches, gilded ribs & grotesque corbels
  const pierZs = [11.2, 5.6, 0.0, -4.4] as const;
  for (const pz of pierZs) {
    for (const side of [-1, 1] as const) {
      const px = side * 5.8;
      parts.push(
        box([1.35, 0.65, 1.35], 'darkMetal', { pos: [px, 0.325, pz] }),
        box([1.1, 8.2, 1.1], 'woolworthSkyrosMarble', {
          pos: [px, 4.75, pz],
          castShadow: true,
          receiveShadow: true,
        }),
        // Clustered Gothic shafts around pier corners
        cylinder(0.16, 0.16, 8.0, 6, 'woolworthGildedCorbel', {
          pos: [px - side * 0.56, 4.75, pz],
        }),
        box([1.42, 0.42, 1.42], 'woolworthGildedCorbel', { pos: [px, 8.95, pz] }),
        // Sculpted grotesque/corbel tribute figures tucked beneath vault springing (Gilbert & Woolworth)
        dodecahedron(0.32, 'woolworthGildedCorbel', {
          pos: [px - side * 0.92, 8.45, pz],
          scale: [0.9, 1.25, 0.9],
        }),
      );
      colliders.push(collider([px, 4.5, pz], [0.68, 4.5, 0.68]));
    }

    // Transverse golden mosaic ceiling rib spanning the nave vault
    parts.push(
      box([11.8, 0.32, 0.42], 'goldAccent', {
        pos: [0, 12.78, pz],
        castShadow: false,
      }),
      pointedArch(11.6, 3.6, 0.4, 'goldAccent', {
        pos: [0, 9.1, pz],
        archWidthRatio: 0.84,
        springRatio: 0.35,
        apexRatio: 0.95,
        castShadow: false,
      }),
    );
  }

  // Longitudinal arcade arches along east & west transepts
  for (let i = 0; i < pierZs.length - 1; i += 1) {
    const midZ = (pierZs[i] + pierZs[i + 1]) * 0.5;
    const span = Math.abs(pierZs[i] - pierZs[i + 1]);
    for (const side of [-1, 1] as const) {
      parts.push(
        pointedArch(span, 3.2, 0.42, 'woolworthSkyrosMarble', {
          pos: [side * 5.8, 7.6, midZ],
          rot: [0, Math.PI * 0.5, 0],
          archWidthRatio: 0.78,
          springRatio: 0.4,
          apexRatio: 0.92,
          castShadow: false,
        }),
      );
    }
  }

  // Gothic bronze elevator banks lining east & west transepts + gilded mail chute
  const elevatorBay = createElevatorDoorBayBlueprint('woolworthElevatorBronze', 'goldAccent');
  for (const ez of [8.4, 2.8, -2.2]) {
    children.push(
      child(elevatorBay, [-12.68, 0, ez], [0, Math.PI * 0.5, 0]),
      child(elevatorBay, [12.68, 0, ez], [0, -Math.PI * 0.5, 0]),
    );
  }
  // Historic ornate gilded mail chute on west pier face
  parts.push(
    box([0.28, 7.2, 0.44], 'goldAccent', { pos: [-12.65, 3.6, 5.6] }),
    box([0.34, 0.9, 0.58], 'darkMetal', { pos: [-12.62, 1.15, 5.6] }),
  );

  // Walkable 16-step grand central marble staircase ascending z = -3.8 -> -11.0 to y = 3.6m mezzanine
  const stairSteps = 16;
  const stepRise = 3.6 / stairSteps; // 0.225m <= autostepMaxHeight (0.45m)
  const stepDepth = 0.45;
  const stairWidth = 6.8;
  for (let i = 0; i < stairSteps; i += 1) {
    const topY = (i + 1) * stepRise;
    const zCenter = -4.025 - i * stepDepth;
    parts.push(
      box([stairWidth, topY, stepDepth + 0.04], 'woolworthSkyrosMarble', {
        pos: [0, topY * 0.5, zCenter],
        receiveShadow: true,
      }),
    );
    colliders.push(
      collider([0, topY * 0.5, zCenter], [stairWidth * 0.5, topY * 0.5, stepDepth * 0.5]),
    );
  }
  // Flanking gilded stair balustrades & newel posts
  for (const side of [-1, 1] as const) {
    parts.push(
      box([0.38, 1.05, 0.5], 'goldAccent', { pos: [side * 3.58, 0.525, -3.9] }),
      box([0.28, 0.9, 8.2], 'woolworthSkyrosMarble', {
        pos: [side * 3.58, 2.55, -7.5],
        rot: [0.46, 0, 0],
      }),
      box([0.34, 0.14, 8.25], 'goldAccent', {
        pos: [side * 3.58, 3.05, -7.5],
        rot: [0.46, 0, 0],
      }),
    );
    colliders.push(collider([side * 3.58, 2.2, -7.5], [0.22, 2.2, 3.7]));
  }

  // Mezzanine overlook balcony (y = 3.6m, z = -11.2..-16.8) with open stair opening
  parts.push(
    box([25.6, 0.4, 5.6], 'woolworthSkyrosMarble', {
      pos: [0, 3.4, -14.0],
      receiveShadow: true,
    }),
    // Balcony balustrades left & right of stair opening
    box([9.2, 1.05, 0.28], 'woolworthSkyrosMarble', { pos: [-8.2, 4.125, -11.35] }),
    box([9.2, 0.12, 0.38], 'goldAccent', { pos: [-8.2, 4.68, -11.35] }),
    box([9.2, 1.05, 0.28], 'woolworthSkyrosMarble', { pos: [8.2, 4.125, -11.35] }),
    box([9.2, 0.12, 0.38], 'goldAccent', { pos: [8.2, 4.68, -11.35] }),
    // Stained-glass inspired mezzanine back wall arched feature + historic plaque
    box([9.4, 4.8, 0.22], 'woolworthStainedSkylight', { pos: [0, 6.8, -16.68] }),
    plane(
      5.8,
      1.1,
      {
        sign: {
          label: 'THE WOOLWORTH BUILDING',
          bg: '#1a130c',
          fg: '#f5dc96',
          subtitle: '1913 · CATHEDRAL OF COMMERCE',
        },
      },
      { pos: [0, 10.1, -16.65] },
    ),
  );
  colliders.push(
    collider([0, 3.4, -14.0], [12.8, 0.2, 2.8]),
    collider([-8.2, 4.2, -11.35], [4.6, 0.6, 0.2]),
    collider([8.2, 4.2, -11.35], [4.6, 0.6, 0.2]),
  );

  // Barclay Street revolving exit vestibule at z = +16.4
  const revolvingDoor = createRevolvingDoorBlueprint();
  children.push(child(revolvingDoor, [0, 0, 16.05]));
  parts.push(
    box([7.8, 4.4, 0.2], 'fourSeasonsGlass', { pos: [0, 2.2, 16.68] }),
    box([8.4, 0.35, 0.6], 'goldAccent', { pos: [0, 4.45, 16.5] }),
    plane(
      3.8,
      0.72,
      {
        sign: {
          label: 'BARCLAY ST EXIT',
          bg: '#1c1813',
          fg: '#ebd08a',
          subtitle: 'PRESS E TO RETURN',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 5.15, 16.55], rot: [0, Math.PI, 0] },
    ),
  );

  // Hanging Gothic chandeliers along the nave axis
  const chandelier = createInteriorChandelierBlueprint('goldAccent', 'woolworthLanternGlow', 12);
  for (const cz of [10.0, 2.8, -5.5]) {
    children.push(child(chandelier, [0, 8.8, cz]));
  }

  return {
    name: 'Woolworth_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([0, 11.4, 0.6], 0xffe2a3, 15, 28, 1.75),
      pointLight([0, 6.2, -13.2], 0xffcf82, 11, 20, 1.8),
      pointLight([-9.2, 5.2, 4.0], 0xffd088, 9, 18, 1.8),
      pointLight([9.2, 5.2, 4.0], 0xffd088, 9, 18, 1.8),
    ],
    halos: [
      halo([0, 12.2, 0.6], [6.4, 3.6], 0xffe09c, 0.26),
      halo([0, 6.8, -15.8], [5.8, 3.4], 0xffd585, 0.16),
    ],
    children,
  };
}
