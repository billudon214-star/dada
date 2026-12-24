// LOOK - "Great Hedge": daylight in Azamgarh; the 1879 flashback is a sepia grade (stage extra 'sepia').
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3.0, 0] as [number, number, number], lampPt: [0, 3.0, 0] as [number, number, number],
  cool: [0, 2.4, 0] as [number, number, number], warm: [0, 2.9, 0] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** engine v3: not the grocery store - no store lamp glows / light shafts */
export const STORE_FX = false;
