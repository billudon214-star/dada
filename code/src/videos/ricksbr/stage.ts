// STAGE - "Great Hedge" (Roman Hindi narration, 9 beats). Identity timeline: frame f = voice time f / 30.
// Each beat's clock `lf` counts frames from that beat's start (shotAt), so every list below is shot-local.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: {}};

const HEDGE: V3 = [-33.5, 1.3, -3.3];   // the thorn hedge along the field's far edge

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], extra: string[] = [];
  switch (s.name) {
    case 'hook':   // narrator at the bazaar edge (same spot as the salt beat, so he never teleports)
      P.push({who: 'aarav', p: [-4.2, 0, 4.4], ...seq(lf, [[0, 'idle', 'happy'], [70, 'point', 'smirk']]), gaze: 'cam'});
      P.push({who: 'gramin1', p: [-1.6, 0, 3.4], ...seq(lf, [[0, 'idle', 'worried']]), gaze: [-4.2, 1.4, 4.4]});
      P.push({who: 'gramin2', p: [0.6, 0, 4.0], ...seq(lf, [[0, 'idle', 'sad']]), gaze: [-1.6, 1.4, 3.4]});
      break;
    case 'salt':   // keeps pointing at the salt sacks
      P.push({who: 'aarav', p: [-4.2, 0, 4.4], ...seq(lf, [[0, 'point', 'smirk']]), gaze: [-1.3, 0.9, 5.8]});
      P.push({who: 'gramin1', p: [-1.6, 0, 3.4], ...seq(lf, [[0, 'idle', 'worried']]), gaze: [-4.2, 1.4, 4.4]});
      P.push({who: 'gramin2', p: [0.6, 0, 4.0], ...seq(lf, [[0, 'idle', 'sad']]), gaze: [-1.6, 1.4, 3.4]});
      break;
    case 'people': // villagers react to the tax
      P.push({who: 'aarav', p: [-4.2, 0, 4.4], ...seq(lf, [[0, 'point', 'smirk'], [12, 'shrug', 'worried']]), gaze: [-1.6, 1.4, 3.4]});
      P.push({who: 'gramin1', p: [-1.6, 0, 3.4], ...seq(lf, [[0, 'idle', 'worried'], [8, 'talk', 'worried']]), gaze: [-4.2, 1.4, 4.4]});
      P.push({who: 'gramin2', p: [0.6, 0, 4.0], ...seq(lf, [[0, 'idle', 'sad']]), gaze: [-1.6, 1.4, 3.4]});
      break;
    case 'wall':   // narrator points at the hedge; the guards are already on watch
      P.push({who: 'aarav', p: [-23.0, 0, 0.4], ...seq(lf, [[0, 'point', 'proud']]), gaze: HEDGE});
      P.push({who: 'gramin4', p: [-31.6, 0, -1.1], ...seq(lf, [[0, 'idle', 'proud']]), gaze: HEDGE});
      P.push({who: 'gramin5', p: [-28.8, 0, -1.0], ...seq(lf, [[0, 'idle', 'worried']]), gaze: HEDGE});
      break;
    case 'guards': // two guards keep watch by the hedge
      P.push({who: 'aarav', p: [-23.0, 0, 0.4], ...seq(lf, [[0, 'point', 'proud']]), gaze: HEDGE});
      P.push({who: 'gramin4', p: [-31.6, 0, -1.1], ...seq(lf, [[0, 'idle', 'proud']]), gaze: HEDGE});
      P.push({who: 'gramin5', p: [-28.8, 0, -1.0], ...seq(lf, [[0, 'idle', 'worried']]), gaze: HEDGE});
      break;
    case 'sepia':  // 1879 flashback, sepia grade
      extra.push('sepia');
      P.push({who: 'aarav', p: [-30.5, 0, 1.8], ...seq(lf, [[0, 'talk', 'worried']]), gaze: 'cam'});
      break;
    case 'forgot': // back to the present: the wall is forgotten
      P.push({who: 'aarav', p: [-21.5, 0, 2.4], ...seq(lf, [[0, 'shrug', 'worried'], [40, 'slump', 'sad']]), gaze: HEDGE});
      break;
    case 'subscribe':
      P.push({who: 'aarav', p: [-9.2, 0, 4.6], ...seq(lf, [[0, 'point', 'grin']]), gaze: 'cam'});
      break;
    case 'outro':
      P.push({who: 'aarav', p: [-9.2, 0, 4.6], ...seq(lf, [[0, 'point', 'grin'], [10, 'wave', 'happy'], [40, 'cheer', 'grin']]), gaze: 'cam'});
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0, fx: {}};
}
