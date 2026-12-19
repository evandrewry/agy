import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { BUILDING_ID, LEVEL_ID, type LevelDefinition } from '@/world/core/LevelDefinition';

export const woolworthGarageLevel: LevelDefinition = {
  id: LEVEL_ID.woolworthGarage,
  name: 'Woolworth Building — Underground Garage',
  zoneKind: 'underground',
  sky: {
    backgroundColor: 0x121417,
    fogColor: 0x1c1e22,
    fogDensity: 0.008,
    domeRadius: 120,
    usePixelSkyDome: false,
  },
  lighting: {
    hemiSky: 0x9aaec2,
    hemiGround: 0x2d2926,
    hemiIntensity: 0.68,
    sunColor: 0xffd5a0,
    sunIntensity: 0.32,
    sunPos: [4, 10, 6],
    sunTarget: [0, -8, 0],
    shadowBounds: 24,
    shadowNear: 2,
    shadowFar: 48,
    fillColor: 0x62808e,
    fillIntensity: 0.28,
    fillPos: [-10, 6, -8],
  },
  music: {
    defaultCue: MUSIC_CUE_ID.woolworthGothic,
  },
  playerSpawn: {
    position: [-10.0, -3.05, 1.5],
    yaw: 0,
    cameraYaw: 0,
    cameraDistance: 4.4,
  },
  spawnPoints: {
    'from-barclay-street': {
      position: [-10.0, -3.05, 1.5],
      yaw: 0,
      cameraYaw: 0,
      cameraDistance: 4.4,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 4.0,
    baseZ: 3.5,
    height: -1.8,
    lookAt: [8, -2.5, -2],
  },
  placements: [{ id: 'woolworth-parking-garage', blueprintId: 'woolworth-parking-garage' }],
  boundaryColliders: [],
  landmarks: [
    {
      id: 'woolworth-garage-p1-valet',
      label: 'P1 Valet & Arrival Bay',
      position: [-9.2, -4.0, 4.2],
      phase: 0.0,
    },
    {
      id: 'woolworth-garage-p2-ev',
      label: 'P2 EV Charging Deck',
      position: [-11.5, -8.2, -0.5],
      phase: 1.8,
    },
    {
      id: 'woolworth-garage-p3-vault',
      label: '1913 Woolworth Caisson Vault',
      position: [15.4, -12.4, -1.0],
      phase: 3.2,
    },
  ],
  interactables: [
    {
      id: 'woolworth-garage-exit-ramp',
      buildingId: BUILDING_ID.woolworthGarage,
      label: 'Barclay Street',
      prompt: 'Press E · Exit to Barclay Street',
      position: [-16.2, 0.1, 13.0],
      radius: 2.2,
      targetLevel: LEVEL_ID.barclayExterior,
      targetSpawn: 'from-woolworth-garage',
    },
  ],
  initialProps: [],
};
