import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { BUILDING_ID, LEVEL_ID, type LevelDefinition } from '@/world/core/LevelDefinition';

export const barclayLobbyLevel: LevelDefinition = {
  id: LEVEL_ID.barclayLobby,
  name: '10 Barclay Street — Lobby',
  zoneKind: 'interior',
  sky: {
    backgroundColor: 0x1c1a18,
    fogColor: 0x26211c,
    fogDensity: 0.009,
    domeRadius: 100,
    usePixelSkyDome: false,
  },
  lighting: {
    hemiSky: 0xffe9c7,
    hemiGround: 0x454f52,
    hemiIntensity: 0.78,
    sunColor: 0xffd79a,
    sunIntensity: 0.55,
    sunPos: [5, 14, 7],
    sunTarget: [0, 0, -1],
    shadowBounds: 18,
    shadowNear: 2,
    shadowFar: 40,
    fillColor: 0x8eaeb8,
    fillIntensity: 0.28,
    fillPos: [-7, 10, -8],
  },
  music: {
    defaultCue: MUSIC_CUE_ID.title,
  },
  playerSpawn: {
    position: [0, 1.15, 5.6],
    yaw: Math.PI,
    cameraYaw: 0,
    cameraDistance: 4.2,
  },
  spawnPoints: {
    'from-barclay-street': {
      position: [0, 1.15, 5.6],
      yaw: Math.PI,
      cameraYaw: 0,
      cameraDistance: 4.2,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 2.5,
    baseZ: 7.0,
    height: 3.6,
    lookAt: [0, 3.0, -8.0],
  },
  placements: [{ id: 'barclay-lobby-interior', blueprintId: 'barclay-lobby-interior' }],
  boundaryColliders: [],
  landmarks: [
    {
      id: 'barclay-concierge',
      label: 'Limestone Concierge Desk',
      position: [2.0, 0.2, 7.6],
      phase: 0.0,
    },
    {
      id: 'barclay-elevators',
      label: 'Rosso Alicante Elevator Hall',
      position: [-12.8, 0.2, -8.1],
      phase: 1.4,
    },
  ],
  interactables: [
    {
      id: 'barclay-exit-door',
      buildingId: BUILDING_ID.barclayTower,
      label: 'Barclay Street',
      prompt: 'Press E · Exit to Barclay Street',
      position: [0, 0.16, 10.6],
      radius: 2.0,
      targetLevel: LEVEL_ID.barclayExterior,
      targetSpawn: 'from-10-barclay-lobby',
    },
  ],
  initialProps: [],
};
