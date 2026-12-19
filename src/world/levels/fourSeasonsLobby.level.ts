import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { BUILDING_ID, LEVEL_ID, type LevelDefinition } from '@/world/core/LevelDefinition';

export const fourSeasonsLobbyLevel: LevelDefinition = {
  id: LEVEL_ID.fourSeasonsLobby,
  name: 'Four Seasons Hotel & CUT — Lobby',
  zoneKind: 'interior',
  sky: {
    backgroundColor: 0x1e1c1a,
    fogColor: 0x282420,
    fogDensity: 0.0085,
    domeRadius: 110,
    usePixelSkyDome: false,
  },
  lighting: {
    hemiSky: 0xffe8cb,
    hemiGround: 0x52463a,
    hemiIntensity: 0.8,
    sunColor: 0xffd8a1,
    sunIntensity: 0.55,
    sunPos: [6, 14, 8],
    sunTarget: [0, 0, -2],
    shadowBounds: 20,
    shadowNear: 2,
    shadowFar: 44,
    fillColor: 0x9aa3ad,
    fillIntensity: 0.28,
    fillPos: [-8, 11, -9],
  },
  music: {
    defaultCue: MUSIC_CUE_ID.parkSanctuary,
  },
  playerSpawn: {
    position: [0, 1.15, 8.6],
    yaw: Math.PI,
    cameraYaw: 0,
    cameraDistance: 4.0,
  },
  spawnPoints: {
    'from-barclay-street': {
      position: [0, 1.15, 8.6],
      yaw: Math.PI,
      cameraYaw: 0,
      cameraDistance: 4.0,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 2.8,
    baseZ: 8.2,
    height: 3.9,
    lookAt: [0, 3.6, -8.5],
  },
  placements: [{ id: 'four-seasons-lobby-interior', blueprintId: 'four-seasons-lobby-interior' }],
  boundaryColliders: [],
  landmarks: [
    {
      id: 'four-seasons-gilded-books',
      label: 'Gilded Books Gallery',
      position: [9.2, 0.2, -7.2],
      phase: 0.0,
    },
    {
      id: 'four-seasons-mezzanine',
      label: 'Suspended Stair Mezzanine',
      position: [0, 3.4, -11.4],
      phase: 1.8,
    },
    {
      id: 'cut-steakhouse-bar',
      label: 'CUT by Wolfgang Puck Bar & Dining',
      position: [-16.0, 0.2, 1.5],
      phase: 3.1,
    },
  ],
  interactables: [
    {
      id: 'four-seasons-exit-door',
      buildingId: BUILDING_ID.fourSeasons,
      label: 'Barclay Street',
      prompt: 'Press E · Exit to Barclay Street',
      position: [0, 0.16, 12.0],
      radius: 2.0,
      targetLevel: LEVEL_ID.barclayExterior,
      targetSpawn: 'from-four-seasons-lobby',
    },
  ],
  initialProps: [],
};
