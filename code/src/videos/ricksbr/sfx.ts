// SOUND EFFECTS - "Great Hedge": one cue per visible cut (whooshes start 0.12 s before the cut; the flashback gets a shutter).
import {type Sfx, cue} from '../../engine/audio/sfx_api';
export const SFX: Sfx[] = [
  cue(23.33, 'whoosh', 'cut to the thorn hedge (field)', 0.25),
  cue(34.28, 'shutter', 'cut into the sepia 1879 flashback', 0.25),
  cue(38.10, 'whoosh', 'whip back to the present', 0.25),
  cue(42.60, 'whoosh', 'cut to the subscribe close-up', 0.25),
];
