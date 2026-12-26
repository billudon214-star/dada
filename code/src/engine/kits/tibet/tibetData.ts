// Tibet Survey 1865 kit - pure layout data (no three/React): used by tibet.tsx (render), stage.ts, takes.ts and the checkers.
// World: camera usually on +z looking -z, ground at y = 0 (every walking path is flat), mountains behind at z <= -18.
// x zones:  hero prop stage -24 | RIDGE -16 | BORDER GATE 0 | STONE TRAIL 18 | BRITISH SURVEY TENT 44 | UTTARAKHAND 72 | LHASA 120 | MAP STUDIO 170..182
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];
export const RIDGE: V3 = [-16, 0, 1.0];
export const HERO: V3 = [-24, 1.1, 1.5];          // hero prayer wheel (drum base)
export const GATE = {x: 0, z: -0.4, half: 2.0, h: 3.05};
export const SIGN: V3 = [0, 2.36, -0.28];          // warning board under the gate beam (2.3 x 1.15)
export const GUARDS: V3[] = [[-0.72, 0, 0.75], [0.72, 0, 0.75]];
export const TRAIL: V3 = [18, 0, 1.5];
export const KM_CARD: V3 = [19.0, 2.25, 0.2];
export const CAMP: V3 = [44, 0, 0.5];
export const TABLE: V3 = [43.55, 0, 1.3];          // 1.5 x 0.6, top 0.42
export const CRATE: V3 = [42.05, 0, 1.25];
export const EASEL: V3 = [45.15, 1.12, 0.35];      // map board 1.3 x 0.98
export const BOARD: V3 = [44.2, 2.32, -0.55];      // "TIBET - UNMAPPED"
export const LANTERN: V3 = [44.12, 0.5, 1.3];
export const UK: V3 = [72, 0, 1.0];
export const LHASA: V3 = [120, 0, 1.0];
export const CENSER: V3 = [122.3, 0, -0.6];
export const MALA108: V3 = [170, 2.3, 0];
export const MALA100: V3 = [170, 0.98, 0];
export const SLIDE: V3 = [175, 1.6, 0];
export const MAP: V3 = [182, 1.6, 0];
export const MAP_W = 2.2, MAP_H = 2.75;
export const ICONS: V3[] = [[-16.55, 2.05, 0.7], [-15.45, 2.05, 0.7], [-16.0, 2.72, 0.7]];   // GPS, camera, eye
export const SUB_BADGE: V3 = [-16.0, 2.12, 1.05];

/** walking paths [x, z] used by the stage */
export const PATH_GATE: [number, number][] = [[-2.3, 2.3], [2.4, 2.3]];
export const PATH_TRAIL: [number, number][] = [[17.0, 1.5], [19.0, 1.5]];

export function tibetSolids(): Box[] {
  const o: Box[] = [];
  const add = (cx: number, cz: number, w: number, d: number, h: number, n: string, y0 = 0) => o.push([cx - w / 2, cx + w / 2, y0, y0 + h, cz - d / 2, cz + d / 2, n]);
  for (const e of [-1, 1]) add(GATE.x + e * GATE.half, GATE.z, 0.34, 0.34, GATE.h, 'gate post');
  add(GATE.x, GATE.z, 4.6, 0.3, 0.3, 'gate beam', GATE.h);
  add(TABLE[0], TABLE[2], 1.5, 0.6, 0.42, 'survey table');
  add(CRATE[0], CRATE[2], 0.55, 0.45, 0.5, 'crate 1865');
  add(EASEL[0], EASEL[2] - 0.1, 0.9, 0.2, 0.6, 'easel');
  add(CAMP[0], -1.35, 7.0, 0.2, 3.4, 'tent back');
  add(CENSER[0], CENSER[2], 0.6, 0.6, 1.0, 'incense burner');
  add(LHASA[0], -7.5, 17, 3.0, 8, 'monastery');
  add(170 + 6, -0.75, 24, 0.2, 7, 'map wall');
  return o;
}
