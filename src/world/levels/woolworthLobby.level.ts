import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { BUILDING_ID, LEVEL_ID, type LevelDefinition } from '@/world/core/LevelDefinition';

export const woolworthLobbyLevel: LevelDefinition = {
  id: LEVEL_ID.woolworthLobby,
  name: 'Woolworth Building — Grand Lobby',
  zoneKind: 'interior',
  sky: {
    backgroundColor: 0x1d1814,
    fogColor: 0x261f18,
    fogDensity: 0.0085,
    domeRadius: 120,
    usePixelSkyDome: false,
  },
  lighting: {
    hemiSky: 0xffe8c2,
    hemiGround: 0x4b3b2c,
    hemiIntensity: 0.76,
    sunColor: 0xffd594,
    sunIntensity: 0.55,
    sunPos: [6, 16, 8],
    sunTarget: [0, 0, -2],
    shadowBounds: 22,
    shadowNear: 2,
    shadowFar: 48,
    fillColor: 0x9ab0cf,
    fillIntensity: 0.28,
    fillPos: [-8, 12, -10],
  },
  music: {
    defaultCue: MUSIC_CUE_ID.woolworthGothic,
  },
  playerSpawn: {
    position: [0, 1.15, 10.4],
    yaw: Math.PI,
    cameraYaw: 0,
    cameraDistance: 4.4,
  },
  spawnPoints: {
    'from-broadway': {
      position: [0, 1.15, 10.4],
      yaw: Math.PI,
      cameraYaw: 0,
      cameraDistance: 4.4,
    },
    'from-barclay-street': {
      position: [0, 1.15, 10.4],
      yaw: Math.PI,
      cameraYaw: 0,
      cameraDistance: 4.4,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 3.2,
    baseZ: 10.5,
    height: 4.5,
    lookAt: [0, 5.2, -10.0],
  },
  placements: [{ id: 'woolworth-lobby-interior', blueprintId: 'woolworth-lobby-interior' }],
  boundaryColliders: [],
  landmarks: [
    {
      id: 'woolworth-mosaic-vault',
      label: 'Byzantine Mosaic Crossing',
      position: [0, 0.2, 0.6],
      phase: 0.0,
    },
    {
      id: 'woolworth-mezzanine',
      label: 'Grand Staircase Mezzanine',
      position: [0, 3.8, -13.2],
      phase: 1.6,
    },
  ],
  interactables: [
    {
      id: 'woolworth-exit-door',
      buildingId: BUILDING_ID.woolworth,
      label: '233 Broadway',
      prompt: 'Press E · Exit to 233 Broadway',
      position: [0, 0.16, 15.2],
      radius: 2.0,
      targetLevel: LEVEL_ID.barclayExterior,
      targetSpawn: 'from-woolworth-arcade',
    },
  ],
  initialProps: [],
};
