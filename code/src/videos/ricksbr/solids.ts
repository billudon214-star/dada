// SOLIDS for the checkers - "Great Hedge": Azamgarh kit + the hedge and the salt sacks (no waivers needed).
import {indiaSolids} from '../../engine/kits/india/indiaData';
type Box = [number, number, number, number, number, number, string];
const STORY: Box[] = [
  [-40.6, -26.4, 0, 2.6, -3.65, -2.95, 'hedge'],
  [-2.2, -0.4, 0, 0.7, 5.6, 6.0, 'salt sacks'],
];
export const SOLIDS: Box[] = [...indiaSolids(), ...STORY];
export const LOGIC_SOLIDS: Box[] = [...indiaSolids().filter((b) => b[2] < 1.0), ...STORY];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
