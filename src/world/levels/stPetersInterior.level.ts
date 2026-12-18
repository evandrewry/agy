import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { BUILDING_ID, LEVEL_ID, type LevelDefinition } from '@/world/core/LevelDefinition';

export const stPetersInteriorLevel: LevelDefinition = {
  id: LEVEL_ID.stPetersInterior,
  name: "St. Peter's Church — Sanctuary",
  zoneKind: 'interior',
  sky: {
    backgroundColor: 0x1b1918,
    fogColor: 0x26201a,
    fogDensity: 0.008,
    domeRadius: 120,
    usePixelSkyDome: false,
  },
  lighting: {
    hemiSky: 0xffe8c7,
    hemiGround: 0x4b4238,
    hemiIntensity: 0.76,
    sunColor: 0xffd28d,
    sunIntensity: 0.52,
    sunPos: [5, 16, 6],
    sunTarget: [0, 0, -4],
    shadowBounds: 22,
    shadowNear: 2,
    shadowFar: 48,
    fillColor: 0x8fa3cc,
    fillIntensity: 0.26,
    fillPos: [-8, 12, -10],
  },
  music: {
    defaultCue: MUSIC_CUE_ID.woolworthGothic,
  },
  playerSpawn: {
    position: [0, 1.15, 10.6],
    yaw: Math.PI,
    cameraYaw: 0,
    cameraDistance: 4.2,
  },
  spawnPoints: {
    'from-barclay-street': {
      position: [0, 1.15, 10.6],
      yaw: Math.PI,
      cameraYaw: 0,
      cameraDistance: 4.2,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 2.5,
    baseZ: 10.2,
    height: 4.2,
    lookAt: [0, 4.4, -14.0],
  },
  placements: [{ id: 'st-peters-church-interior', blueprintId: 'st-peters-church-interior' }],
  boundaryColliders: [],
  landmarks: [
    {
      id: 'st-peters-high-altar',
      label: '1905 Beaux-Arts High Altar',
      position: [0, 0.74, -12.6],
      phase: 0.0,
    },
    {
      id: 'st-peters-votives',
      label: 'Votive Candle Sanctuary',
      position: [8.1, 0.74, -10.8],
      phase: 1.5,
    },
  ],
  interactables: [
    {
      id: 'st-peters-exit-door',
      buildingId: BUILDING_ID.stPetersChurch,
      label: 'Barclay Street',
      prompt: 'Press E · Exit to Barclay Street',
      position: [0, 0.16, 15.6],
      radius: 2.0,
      targetLevel: LEVEL_ID.barclayExterior,
      targetSpawn: 'from-st-peters-church',
    },
  ],
  initialProps: [],
};
