// CAMERA - "Great Hedge": one continuous take per location; cuts between locations (whip = fast cut-pan with a whoosh).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  hedge: [[-33.5, 1.3, -3.3], [7.2, 1.3, 0.4]],
  salt: [[-1.3, 0.3, 5.8], [0.9, 0.35, 0.3]],
};
export const TAKES: Take[] = [
  {name: 'road', why: 'narrator at the milestone, then the salt sacks, then the villagers', keys: [
    K(R.hook, 'aarav', 'MS', 18, 6, 42, {push: 1.05, smooth: 0, track: 0}),
    K(R.salt, 'prop:salt', 'MS', 20, 9, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.04}),
    K(R.people, ['gramin1', 'gramin2'], 'MS', 14, 6, 44, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'field', why: 'cut: the hedge, then the guards', keys: [
    K(R.wall, 'aarav', 'WS', 12, 8, 44, {push: 1.04, smooth: 0, track: 0}),
    K(R.guards, ['gramin4', 'gramin5'], 'MS', 16, 6, 44, {move: 'whip', dur: 0.3, push: 1.03, smooth: 0})]},
  {name: 'flash', why: 'cut: 1879 flashback', keys: [
    K(R.sepia, 'aarav', 'MCU', 14, 4, 40, {push: 1.05, smooth: 0, track: 0})]},
  {name: 'back', why: 'cut back to the present, the hedge is forgotten', keys: [
    K(R.forgot, 'aarav', 'MS', -10, 4, 42, {push: 1.04, smooth: 0, track: 0})]},
  {name: 'end', why: 'cut: subscribe, then the outro', keys: [
    K(R.subscribe, 'aarav', 'MCU', 10, 2, 40, {push: 1.04, smooth: 0, track: 0}),
    K(R.outro, 'aarav', 'MS', 12, 4, 42, {push: 1.04})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
