import { MUSIC_CUE_ID } from '@/audio/MusicTypes';
import { PLAYER_CONFIG } from '@/config/constants';
import { collider } from '@/world/core/Blueprint';
import {
  BUILDING_ID,
  LEVEL_ID,
  type LevelDefinition,
  type LevelPlacement,
} from '@/world/core/LevelDefinition';

const southLampXs = [-36.0, -15.0, 15.0, 36.0];
const northLampXs = [-38.0, -11.5, 13.5, 36.0];
const eastBroadwayLampZs = [-34.0, -12.0, 12.0, 32.0];

const streetLampPlacements: LevelPlacement[] = [
  ...southLampXs.map((x, idx) => ({
    id: `streetlamp-south-${idx + 1}`,
    blueprintId: 'street-lamp' as const,
    pos: [x, 0, 5.85] as const,
    rot: [0, Math.PI, 0] as const,
  })),
  ...northLampXs.map((x, idx) => ({
    id: `streetlamp-north-${idx + 1}`,
    blueprintId: 'street-lamp' as const,
    pos: [x, 0, -5.85] as const,
  })),
  ...eastBroadwayLampZs.map((z, idx) => ({
    id: `streetlamp-broadway-east-${idx + 1}`,
    blueprintId: 'street-lamp' as const,
    pos: [68.8, 0, z] as const,
    rot: [0, -Math.PI * 0.5, 0] as const,
  })),
];

export const barclayExteriorLevel: LevelDefinition = {
  id: LEVEL_ID.barclayExterior,
  name: '10 Barclay Street — Exterior',
  zoneKind: 'exterior',
  sky: {
    backgroundColor: 0x524b59,
    fogColor: 0x6d616b,
    domeRadius: 1180,
    fogDensity: 0.00145,
    usePixelSkyDome: true,
  },
  lighting: {
    hemiSky: 0x8fa4cc,
    hemiGround: 0x3b2f2e,
    hemiIntensity: 0.9,
    sunColor: 0xffbe7b,
    sunIntensity: 2.35,
    sunPos: [56, 46, -42],
    sunTarget: [0, 0, 4],
    shadowBounds: 58,
    shadowNear: 10,
    shadowFar: 190,
    fillColor: 0x6882ad,
    fillIntensity: 0.65,
    fillPos: [-48, 30, 44],
  },
  music: {
    titleCue: MUSIC_CUE_ID.title,
    defaultCue: MUSIC_CUE_ID.barclayDusk,
    zones: [
      {
        id: 'public-plaza-park',
        cue: MUSIC_CUE_ID.parkSanctuary,
        min: [-16, -44],
        max: [18, -9.5],
        priority: 1,
      },
      {
        id: 'city-hall-park',
        cue: MUSIC_CUE_ID.parkSanctuary,
        min: [67, -60],
        max: [180, 50],
        priority: 1,
      },
      {
        id: 'woolworth-gothic-shadow',
        cue: MUSIC_CUE_ID.woolworthGothic,
        min: [18.5, -44],
        max: [55, -5.0],
        priority: 2,
      },
    ],
  },
  playerSpawn: {
    position: [
      PLAYER_CONFIG.spawnPosition.x,
      PLAYER_CONFIG.spawnPosition.y,
      PLAYER_CONFIG.spawnPosition.z,
    ],
    yaw: 0,
  },
  spawnPoints: {
    'from-10-barclay-lobby': {
      position: [0, 1.15, 10.6],
      yaw: Math.PI,
      cameraYaw: 0,
    },
    'from-woolworth-arcade': {
      position: [49.6, 1.15, -23.6],
      yaw: Math.PI * 0.5,
      cameraYaw: -Math.PI * 0.5,
    },
    'from-four-seasons-lobby': {
      position: [-26.0, 1.15, -7.4],
      yaw: 0,
      cameraYaw: Math.PI,
    },
    'from-st-peters-church': {
      position: [-32.5, 2.05, 14.0],
      yaw: Math.PI,
      cameraYaw: 0,
    },
  },
  menuShowcaseRig: {
    centerX: 0,
    swayX: 11.0,
    baseZ: -6.2,
    height: 6.2,
    lookAt: [0, 11.5, 12.5],
  },
  placements: [
    // Roadway, sidewalks & street trees
    { id: 'barclay-roadway', blueprintId: 'barclay-roadway' },
    // South Side of Barclay Street
    { id: '10-barclay-tower', blueprintId: 'barclay-tower' },
    { id: '225-broadway', blueprintId: 'transportation-building' },
    { id: 'st-peters-church', blueprintId: 'st-peters-church' },
    // North Side of Barclay Street & Public Plaza
    { id: 'four-seasons-hotel', blueprintId: 'four-seasons-hotel' },
    { id: 'public-plaza-park', blueprintId: 'public-plaza-park' },
    { id: '30-park-place-annex', blueprintId: 'park-place-annex' },
    { id: 'woolworth-building', blueprintId: 'woolworth-building' },
    // Cross-Street Urban Bookends
    { id: 'city-hall-park', blueprintId: 'city-hall-park' },
    {
      id: 'park-row-facades',
      blueprintId: 'park-row-facades',
      pos: [63.9, 0, 58.8],
      rot: [0, 0.72, 0],
    },
    {
      id: 'brooklyn-bridge',
      blueprintId: 'brooklyn-bridge',
      pos: [206.0, 0, -104.0],
      rot: [0, -0.24, 0],
    },
    { id: 'west-skyline-backdrop', blueprintId: 'west-skyline-backdrop' },
    { id: 'st-pauls-chapel', blueprintId: 'st-pauls-chapel' },
    { id: 'wtc-church-street-backdrop', blueprintId: 'wtc-church-street-backdrop' },
    { id: 'canyon-of-heroes-backdrop', blueprintId: 'canyon-of-heroes-backdrop' },
    { id: 'north-broadway-backdrop', blueprintId: 'north-broadway-backdrop' },
    { id: 'civic-center-backdrop', blueprintId: 'civic-center-backdrop' },
    { id: 'tribeca-north-backdrop', blueprintId: 'tribeca-north-backdrop' },
    { id: 'block-barricades', blueprintId: 'block-barricades' },
    // Modular Street Props & Vehicles
    ...streetLampPlacements,
    { id: 'sign-broadway', blueprintId: 'sign-broadway', pos: [46.8, 0, -5.85] },
    { id: 'sign-church', blueprintId: 'sign-church', pos: [-46.8, 0, 5.85] },
    { id: 'hydrant-south-east', blueprintId: 'fire-hydrant', pos: [29.5, 0, 5.7] },
    { id: 'hydrant-north-west', blueprintId: 'fire-hydrant', pos: [-29.5, 0, -5.7] },
    { id: 'citibike-dock', blueprintId: 'citi-bike-dock', pos: [42.0, 0, -5.85] },
    { id: 'yellow-cab', blueprintId: 'vehicle-taxi', pos: [-12.5, 0, 3.0] },
    { id: 'town-car', blueprintId: 'vehicle-town-car', pos: [-26.0, 0, -3.1] },
  ],
  boundaryColliders: [
    collider([55.0, 6.0, 56.0], [130.0, 6.0, 1.0]),
    collider([55.0, 6.0, -64.0], [130.0, 6.0, 1.0]),
    collider([185.0, 6.0, -4.0], [1.0, 6.0, 62.0]),
    collider([-64.0, 6.0, -4.0], [1.0, 6.0, 62.0]),
  ],
  landmarks: [
    {
      id: '10-barclay-colonnade',
      label: '10 Barclay Colonnade',
      position: [0, 0.2, 11.4],
      phase: 0.0,
    },
    {
      id: 'four-seasons-plaza',
      label: 'Four Seasons Plaza Park',
      position: [-1.5, 0.2, -11.6],
      phase: 1.2,
    },
    {
      id: 'four-seasons-portico',
      label: 'Four Seasons Hotel Portico',
      position: [-26.0, 0.18, -8.2],
      phase: 2.4,
    },
    {
      id: 'woolworth-arcade',
      label: 'Woolworth 233 Broadway Portal',
      position: [49.2, 0.18, -23.6],
      phase: 3.6,
    },
    {
      id: 'st-peters-portico',
      label: "St. Peter's Church Portico",
      position: [-32.5, 1.08, 13.8],
      phase: 4.8,
    },
    {
      id: 'city-hall-fountain',
      label: 'City Hall Park Fountain',
      position: [95.0, 0.2, -34.0],
      phase: 5.4,
    },
  ],
  interactables: [
    {
      id: '10-barclay-lobby',
      buildingId: BUILDING_ID.barclayTower,
      label: '10 Barclay Street Lobby',
      prompt: 'Press E · Enter 10 Barclay Street Lobby',
      position: [0, 0.16, 12.45],
      radius: 3.1,
      targetLevel: LEVEL_ID.barclayLobby,
      targetSpawn: 'from-barclay-street',
    },
    {
      id: 'woolworth-arcade-door',
      buildingId: BUILDING_ID.woolworth,
      label: 'Woolworth Building Lobby',
      prompt: 'Press E · Enter Woolworth Building Lobby',
      position: [48.9, 0.18, -23.6],
      radius: 3.4,
      targetLevel: LEVEL_ID.woolworthLobby,
      targetSpawn: 'from-broadway',
    },
    {
      id: 'four-seasons-lobby-door',
      buildingId: BUILDING_ID.fourSeasons,
      label: 'Four Seasons Hotel Lobby',
      prompt: 'Press E · Enter Four Seasons Hotel Lobby',
      position: [-26.0, 0.18, -9.5],
      radius: 3.2,
      targetLevel: LEVEL_ID.fourSeasonsLobby,
      targetSpawn: 'from-barclay-street',
    },
    {
      id: 'st-peters-church-door',
      buildingId: BUILDING_ID.stPetersChurch,
      label: "St. Peter's Church",
      prompt: "Press E · Enter St. Peter's Church",
      position: [-32.5, 1.08, 15.2],
      radius: 3.2,
      targetLevel: LEVEL_ID.stPetersInterior,
      targetSpawn: 'from-barclay-street',
    },
  ],
  initialProps: [
    { id: 'delivery_crate_1', kind: 'crate', position: [18.2, 0.65, 6.8] },
    { id: 'delivery_crate_2', kind: 'crate', position: [19.3, 0.65, 6.9] },
    { id: 'delivery_crate_3', kind: 'crate', position: [18.7, 1.55, 6.85] },
    { id: 'delivery_crate_4', kind: 'crate', position: [-19.5, 0.65, 7.2] },
  ],
};
