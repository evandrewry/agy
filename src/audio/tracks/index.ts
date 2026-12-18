import { MUSIC_CUE_ID, type MusicCueId, type MusicTrackDefinition } from '@/audio/MusicTypes';
import { barclayDuskTrack } from '@/audio/tracks/barclayDuskTrack';
import { parkSanctuaryTrack } from '@/audio/tracks/parkSanctuaryTrack';
import { titleTrack } from '@/audio/tracks/titleTrack';
import { woolworthGothicTrack } from '@/audio/tracks/woolworthGothicTrack';

export const MUSIC_TRACKS: Readonly<Record<MusicCueId, MusicTrackDefinition>> = {
  [MUSIC_CUE_ID.title]: titleTrack,
  [MUSIC_CUE_ID.barclayDusk]: barclayDuskTrack,
  [MUSIC_CUE_ID.parkSanctuary]: parkSanctuaryTrack,
  [MUSIC_CUE_ID.woolworthGothic]: woolworthGothicTrack,
};

export const ALL_MUSIC_TRACKS: readonly MusicTrackDefinition[] = [
  titleTrack,
  barclayDuskTrack,
  parkSanctuaryTrack,
  woolworthGothicTrack,
];

export function getMusicTrack(id: MusicCueId): MusicTrackDefinition {
  return MUSIC_TRACKS[id];
}
