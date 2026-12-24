// Cut-out character parts (Original Indian Studio Toon DNA — zero stick-man / zero white-ball heads):
// Warm skin-toned sculpted heads with ears & subtle curved nose, big expressive almond-oval eyes with sclera &
// dual catchlights, articulated clothed sleeves & trousers, 4-finger skin-toned cartoon hands, and rich Indian attire.
// Every body part is painted ONCE into its own Canvas2D texture (cached by key) and mounted on an alpha-tested plane by rig.tsx.
// Units are metres; canvas drawings use a y-DOWN frame whose origin is the part's pivot (anchor).
import * as THREE from 'three';
export const INK = '#2b2920';
export const INK_W = {ang: 55, min: 0.66, max: 3.0, c0: -0.1, p: 0.8, inner: 0.35, under: 0.2, strLo: 0.006, strHi: 0.0135};
export const FACE_SH = {dx: 0.10, dy: -0.045, col: '#d9b5a0', brim: 0.45};
export const FACE_DYN = true;
let inkFlip = 1;
export function setInkFlip(d: number) { inkFlip = d < 0 ? -1 : 1; }


// ---------- skeleton (metres, adult, before Look.scale) ----------
export const SK = {
  T: 0.215, S: 0.215, FH: 0.038,        // balanced natural leg length (fixes stubby-leg capsule look)
  HX: 0.072,                            // hip half spacing (front view; fuller clothed legs)
  NECK: 0.468, HC: 0.236,               // clean sculpted neck pivot above hips, head centre above neck
  SX: 0.154, SY: 0.396,                 // natural upper-chest shoulder line near collar
  UA: 0.212, FA: 0.198,                 // upper arm, forearm
  RX: 0.240, RY: 0.256,                 // sculpted oval head radii (slightly taller than wide — distinct from chibi circles)
  TOP: 0.478, BOT: 0.055,               // tailored compact torso (zero giant pill/capsule silhouette)
};
/** Leg length delta vs legacy rig (m) — used by in-car seats and props */
export const LEG_DROP = 0.23;
/** Props sized to the cast (cart handle scale) */
export const CART_K = 0.65;
/** Warm default Indian skin fallback (exported for compatibility; every character uses Look.skin) */
export const FACE = '#e6b48c';
const OUT = 0.0135;                     // main outline width (m)
const INK_DX = 0.0045, INK_DY = 0.0065; // brush weight: ink heavier on lower/back edge
const LIMB_INK = 0.0115;                // clothed limb/hand/foot outline

export type Who =
  // ---- Original Indian Toon Cast (modern + family + everyday India) ----
  | 'aarav' | 'kabir' | 'papaji' | 'mummy' | 'daadi' | 'sharmaji' | 'shaadi_papa' | 'agent' | 'ananya' | 'munna'
  // ---- Azamgarh / Rural & Government India Cast ----
  | 'lalbihari' | 'chacha' | 'babu' | 'patni' | 'gramin1' | 'gramin2' | 'gramin3' | 'gramin4' | 'gramin5' | 'gramin6'
  // ---- Legacy / Classic Cast (upgraded to full non-stick toon DNA) ----
  | 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop';

export type View = 'front' | 'side' | 'back';
type HairStyle = 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave' | 'curly' | 'spiky' | 'elder';
type HatKind = 'fedora' | 'cloche' | 'cap' | 'boater' | 'pagdi';
type Outfit = 'suit' | 'vest' | 'overalls' | 'dress' | 'kid' | 'kurta' | 'saree' | 'shirt' | 'hoodie' | 'salwar' | 'baniyan';

export type Look = {
  skin: string; hair: string; hairStyle: HairStyle;
  hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; sleeve?: string;
  bareForearm?: boolean; bangles?: string;
  apron?: boolean; dots?: string; lace?: boolean;
  glasses?: boolean; squareGlasses?: boolean; mustache?: boolean; thickMustache?: boolean;
  bindi?: string; tilak?: boolean; earrings?: boolean;
  jacket?: string; bigArms?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
};

export const LOOKS: Record<Who, Look> = {
  // ---- Original Indian Studio Toon Cast (distinct silhouettes, warm skin tones, Indian attire) ----
  aarav:       {skin: '#e4b086', hair: '#2c1e16', hairStyle: 'curly', outfit: 'shirt', main: '#d85a32', second: '#f4ead6', accent: '#3a261e', pants: '#34465e', bareForearm: false, shoe: '#2c2220'},
  kabir:       {skin: '#d9a178', hair: '#241812', hairStyle: 'spiky', outfit: 'hoodie', main: '#389678', second: '#f2e8d0', accent: '#f2b234', pants: '#2f3d52', shoe: '#382c26'},
  papaji:      {skin: '#d59a70', hair: '#6b686c', hairStyle: 'elder', outfit: 'baniyan', main: '#f6f1e6', second: '#6b4880', accent: '#c8432a', pants: '#6b4880', bareForearm: true, squareGlasses: true, mustache: true, wide: 1.06, shoe: '#5a3a22'},
  mummy:       {skin: '#e2ac84', hair: '#1f1614', hairStyle: 'bun', outfit: 'saree', main: '#257d5a', second: '#e8b648', accent: '#d0462e', bareForearm: true, bangles: '#e8b648', bindi: '#c8202a', earrings: true, scale: 0.95, shoe: '#6a3820'},
  daadi:       {skin: '#e6b992', hair: '#e4e0e6', hairStyle: 'bun', outfit: 'saree', main: '#f5ecd8', second: '#d8a642', accent: '#c88c2e', bareForearm: true, bangles: '#d8a642', glasses: true, earrings: true, scale: 0.92, shoe: '#5a3a22'},
  sharmaji:    {skin: '#d89f74', hair: '#dad6dc', hairStyle: 'elder', outfit: 'kurta', main: '#f2e8ce', second: '#f2e8ce', accent: '#c8432a', pants: '#e8dec2', thickMustache: true, tilak: true, wide: 1.12, shoe: '#5a3a22'},
  shaadi_papa: {skin: '#d2966c', hair: '#221814', hairStyle: 'part', hat: 'pagdi', hatCol: '#b8222e', hatBand: '#f2b838', outfit: 'kurta', main: '#b8222e', second: '#f2b838', accent: '#f2b838', pants: '#f2ead8', thickMustache: true, wide: 1.15, shoe: '#6e3a1e'},
  agent:       {skin: '#dca57c', hair: '#1e1614', hairStyle: 'slick', outfit: 'shirt', main: '#5aa2d6', second: '#e8eef5', accent: '#2c4666', pants: '#2e384a', shoe: '#201a1c'},
  ananya:      {skin: '#eab892', hair: '#241814', hairStyle: 'wave', outfit: 'salwar', main: '#e26a5a', second: '#f5d278', accent: '#f5d278', pants: '#f4ead6', bareForearm: true, bangles: '#f5d278', bindi: '#a81e28', earrings: true, scale: 0.96, shoe: '#6a3820'},
  munna:       {skin: '#e5b28a', hair: '#241812', hairStyle: 'spiky', outfit: 'kid', main: '#f2b234', second: '#3a5d8a', accent: '#d0532f', bareForearm: true, scale: 0.66, headK: 1.1, shoe: '#382a24'},

  // ---- Azamgarh / Rural & Government India Cast ----
  lalbihari:   {skin: '#cf9468', hair: '#1e1612', hairStyle: 'part', outfit: 'kurta', main: '#f6f1e4', second: '#f6f1e4', accent: '#c9b48a', pants: '#e9e2d0', mustache: true, shoe: '#5a3a22'},
  chacha:      {skin: '#c4895e', hair: '#8a8a8a', hairStyle: 'elder', outfit: 'kurta', main: '#e0a93c', second: '#e0a93c', accent: '#7a3b22', pants: '#efe8da', jacket: '#5a3a2a', thickMustache: true, wide: 1.14, shoe: '#3a2620'},
  babu:        {skin: '#d69c72', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'suit', main: '#b8a06a', second: '#f4ead6', accent: '#7a3b22', pants: '#7d6e4a', squareGlasses: true, mustache: true, shoe: '#2a1d1a'},
  patni:       {skin: '#d49a6e', hair: '#1e1612', hairStyle: 'bun', outfit: 'saree', main: '#c8432a', second: '#f2b234', accent: '#f2b234', bareForearm: true, bangles: '#f2b234', bindi: '#b81c24', earrings: true, scale: 0.95, shoe: '#7a3b22'},
  gramin1:     {skin: '#c68d62', hair: '#1e1612', hairStyle: 'part', outfit: 'kurta', main: '#8fb8d0', second: '#8fb8d0', accent: '#2f6f73', pants: '#efe8da', mustache: true, shoe: '#3a2620'},
  gramin2:     {skin: '#d29a70', hair: '#d8d4d0', hairStyle: 'elder', outfit: 'kurta', main: '#ece2c8', second: '#ece2c8', accent: '#7a3b22', pants: '#efe8da', jacket: '#3d4a66', thickMustache: true, glasses: true, shoe: '#2a1d1a'},
  gramin3:     {skin: '#cc9368', hair: '#1e1612', hairStyle: 'bun', outfit: 'saree', main: '#3f9a8c', second: '#f2e3c0', accent: '#f2e3c0', bareForearm: true, bangles: '#f2e3c0', bindi: '#c8202a', earrings: true, scale: 0.94, shoe: '#5a3a22'},
  gramin4:     {skin: '#bf855c', hair: '#1e1612', hairStyle: 'curly', outfit: 'kurta', main: '#c8dca0', second: '#c8dca0', accent: '#3f6a4a', pants: '#efe8da', shoe: '#3a2620'},
  gramin5:     {skin: '#d69e74', hair: '#1e1612', hairStyle: 'bun', outfit: 'saree', main: '#f2992a', second: '#b2391f', accent: '#b2391f', bareForearm: true, bangles: '#f2b234', bindi: '#b22024', earrings: true, scale: 0.93, shoe: '#5a3a22'},
  gramin6:     {skin: '#ba8058', hair: '#3a3030', hairStyle: 'part', outfit: 'kurta', main: '#e8b0a0', second: '#e8b0a0', accent: '#8a3a5a', pants: '#efe8da', jacket: '#7a3b22', mustache: true, wide: 1.08, shoe: '#2a1d1a'},

  // ---- Classic Cast (upgraded to warm skin-toned, clothed-limb toon DNA) ----
  goldman:     {skin: '#f0cbb0', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman:       {skin: '#f2d0b6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', bareForearm: true, shoe: '#4a2418'},
  man:         {skin: '#e8bf9e', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'overalls', main: '#ece0c6', second: '#4f7fa0', accent: '#f2b234', pants: '#4f7fa0', bigArms: true, mustache: true, wide: 1.18, shoe: '#3a2620'},
  grandma:     {skin: '#f2d5be', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true, glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman:    {skin: '#e8be9c', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman:  {skin: '#f6d8c0', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', bareForearm: true, scale: 0.97, shoe: '#7a3b22'},
  shopper:     {skin: '#f0cbb0', hair: '#4a2a1e', hairStyle: 'bob', hat: 'cloche', hatCol: '#d0532f', hatBand: '#f2b234', outfit: 'dress', main: '#5b7fb5', second: '#f4ead6', accent: '#2c3449', dots: '#e9dcc0', bareForearm: true, shoe: '#2a1d1a'},
  shopper2:    {skin: '#d9a47e', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#d0532f', outfit: 'suit', main: '#a8443a', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3a48', mustache: true, shoe: '#2a1d1a'},
  kid:         {skin: '#f2d0b6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#2f6f73', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#7a3b22', bareForearm: true, scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee:       {skin: '#ecc5a6', hair: '#b8b4b0', hairStyle: 'elder', hat: 'fedora', hatCol: '#8a6a48', hatBand: '#3a2a1e', outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#b2391f', pants: '#4a3a2c', glasses: true, mustache: true, shoe: '#2a1d1a'},
  preacher:    {skin: '#e8bfa0', hair: '#2a2024', hairStyle: 'part', hat: 'fedora', hatCol: '#26242c', hatBand: '#4a4650', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher:     {skin: '#dca880', hair: '#6a4a2a', hairStyle: 'part', hat: 'fedora', hatCol: '#c89a5a', hatBand: '#6a3a1e', outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a5a7a', mustache: true, wide: 1.1, shoe: '#5a3a22'},
  cop:         {skin: '#e8be9c', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', pants: '#26324e', mustache: true, shoe: '#16161c'},
};

// ---------- SHAPE language per character (sculpted Indian toon head silhouettes — distinct, non-copy) ----------
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number};
export const SHAPES: Record<Who, Shape> = {
  // Indian cast: varied sculpted jaws/ovals (tapered youth, broad uncle, soft elder, gentle oval female)
  aarav:       {w: 0.98, h: 1.03, jaw: -0.09, sq: 2.15, sk: 0.025, lean: -0.012, tilt: 0.0},
  kabir:       {w: 0.96, h: 1.04, jaw: -0.11, sq: 2.1, sk: -0.03, lean: 0.015, tilt: 0.0},
  papaji:      {w: 1.04, h: 1.0, jaw: 0.12, sq: 2.5, sk: 0.02, lean: 0.014, tilt: 0.0},
  mummy:       {w: 0.97, h: 1.02, jaw: -0.08, sq: 2.05, sk: -0.02, lean: -0.01, tilt: 0.0},
  daadi:       {w: 1.01, h: 0.98, jaw: 0.08, sq: 2.1, sk: -0.02, lean: 0.018, tilt: 0.0},
  sharmaji:    {w: 1.06, h: 0.98, jaw: 0.14, sq: 2.35, sk: 0.025, lean: 0.018, tilt: 0.0},
  shaadi_papa: {w: 1.07, h: 0.97, jaw: 0.15, sq: 2.45, sk: -0.02, lean: 0.015, tilt: -0.04},
  agent:       {w: 0.97, h: 1.03, jaw: -0.06, sq: 2.25, sk: 0.02, lean: -0.01, tilt: 0.0},
  ananya:      {w: 0.95, h: 1.03, jaw: -0.1, sq: 2.0, sk: -0.025, lean: 0.012, tilt: 0.0},
  munna:       {w: 1.02, h: 0.99, jaw: -0.02, sq: 2.05, sk: 0.03, lean: 0.0, tilt: 0.0},
  // Azamgarh cast
  lalbihari:   {w: 0.99, h: 1.02, jaw: -0.05, sq: 2.2, sk: 0.03, lean: -0.012, tilt: 0.0},
  chacha:      {w: 1.05, h: 0.98, jaw: 0.14, sq: 2.4, sk: -0.03, lean: 0.02, tilt: 0.0},
  babu:        {w: 1.01, h: 1.0, jaw: 0.06, sq: 2.35, sk: 0.02, lean: 0.016, tilt: 0.0},
  patni:       {w: 0.97, h: 1.02, jaw: -0.07, sq: 2.05, sk: -0.03, lean: 0.0, tilt: 0.0},
  gramin1:     {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.3, sk: 0.03, lean: 0.01, tilt: 0.0},
  gramin2:     {w: 0.99, h: 1.01, jaw: 0.0, sq: 2.15, sk: -0.03, lean: 0.02, tilt: 0.0},
  gramin3:     {w: 0.98, h: 1.01, jaw: -0.06, sq: 2.05, sk: 0.03, lean: -0.01, tilt: 0.0},
  gramin4:     {w: 0.97, h: 1.03, jaw: -0.06, sq: 2.2, sk: 0.02, lean: -0.015, tilt: 0.0},
  gramin5:     {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.05, sk: -0.02, lean: 0.012, tilt: 0.0},
  gramin6:     {w: 1.05, h: 0.98, jaw: 0.12, sq: 2.4, sk: 0.03, lean: 0.0, tilt: 0.0},
  // Classic cast
  goldman:     {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1},
  woman:       {w: 0.97, h: 1.01, jaw: -0.07, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},
  man:         {w: 1.05, h: 0.98, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},
  grandma:     {w: 1.01, h: 0.98, jaw: 0.1, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},
  youngman:    {w: 0.98, h: 1.02, jaw: -0.06, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},
  youngwoman:  {w: 0.96, h: 1.02, jaw: -0.08, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  shopper:     {w: 1.0, h: 1.0, jaw: 0.02, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16},
  shopper2:    {w: 1.02, h: 0.99, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},
  kid:         {w: 1.01, h: 0.99, jaw: 0.02, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22},
  magee:       {w: 0.98, h: 1.02, jaw: -0.04, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},
  preacher:    {w: 0.96, h: 1.03, jaw: -0.06, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0},
  rancher:     {w: 1.05, h: 0.98, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},
  cop:         {w: 1.02, h: 1.0, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},
};

type Pt = [number, number];
/** filled brush stroke along a quadratic curve p0-c-p1 with width w0 -> wm (middle) -> w1 */
function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
function inkUnder(g: G, path: () => void, k = 1) { g.save(); g.translate(INK_DX * k * 0.5, INK_DY * k * 0.5); rawInk++; g.beginPath(); path(); g.lineWidth = OUT * 0.6; g.strokeStyle = INK; g.stroke(); rawInk--; g.fillStyle = INK; g.fill(); g.restore(); }
function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
function headPts(who: Who, view: View, rx: number, ry: number): Pt[] {
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 72, sk = view === 'back' ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === 'side') x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);
    out.push([x, y]);
  }
  return out;
}
type Sack = {t: number; m: number; my: number; b: number; us: number; ub: number; hem: number; lean: number; fr: number; bk: number};
function sackPts(top: number, bot: number, S: Sack): Pt[] {
  const N = 48, h = bot - top, side = (sgn: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w: number;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));
      w = Math.max(0, w);
      const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
      w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem: Pt[] = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}

// ---------- LINEWEIGHT: variable-width ink ----------
let rawInk = 0;
const LIGHT: Pt = [0.5, -0.866];
type SubP = {pts: Pt[]; closed: boolean};
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022); const n = pts.length; if (n < 3) return;
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));
  const Lh: Pt[] = [], Rh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)], b = pts[idx(i + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;
    let w: number, off = 0;
    if (closed) {
      const facing = nx * LIGHT[0] + ny * LIGHT[1];
      let f = 1 - 0.42 * facing + (ny > 0.75 ? 0.1 : 0);
      f = 1 + (f - 1) * str;
      const u = s[i];
      f *= 1 + 0.07 * Math.sin(6.283 * u / 0.31 + ph) + 0.04 * Math.sin(6.283 * u / 0.117 + 2 * ph);
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)); f *= 1 - 0.14 * Math.min(1, turn / 1.2);
      w = lw * 1.06 * Math.max(0.55, f); off = 0.14 * w;
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!rawInk) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number; const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();
    const snap = subs.slice(); rawInk++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    rawInk--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

// ---------- texture cache ----------
type G = CanvasRenderingContext2D;
export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  if (inkFlip < 0) key += '|inkM';
  const hit = cache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const inkS = (g: G, w = OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillInk = (g: G, col: string, w = OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
const SHADE = '#cfc0d0';
const SKIN_SHADE = '#d9b5a0';
function celBand(g: G, path: () => void, dx: number, dy: number, col = SHADE) {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);

// ---------- articulated clothed & skin-toned limbs + 4-finger cartoon hands (ZERO stick limbs!) ----------
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function prims(g: G, ps: Prim[], col: string, grow: number) {
  rawInk++; try { primsRaw(g, ps, col, grow); } finally { rawInk--; }
}
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 900) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.014;
  return {
    ink: mk(key + ':ink', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => { prims(g, ps, INK, inkW * 0.58); g.save(); g.translate(-inkW * 0.35, inkW * 0.55); prims(g, ps, INK, inkW * 0.58); g.restore(); }),
    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
export type InkFill = ReturnType<typeof primTex>;

// Clothed tapered cartoon limb widths (NO thin sticks!)
const LIMB_W: Record<string, [number, number]> = {
  leg: [0.072, 0.058], shin: [0.058, 0.046],
  arm: [0.068, 0.054], fore: [0.054, 0.042],
  bigU: [0.096, 0.080], bigF: [0.078, 0.058],
};
export function limbTex(
  kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF',
  len: number,
  col = '#e4b086',
  opts?: {cuff?: string; bangles?: string; sleeve?: string}
): InkFill {
  const [w, w1] = LIMB_W[kind];
  const ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}];
  if (kind === 'bigU') ps.push({e: [0.012, len * 0.45, 0.058, 0.08, 0]});
  const cuff = opts?.cuff ?? '', bang = opts?.bangles ?? '', slv = opts?.sleeve ?? '';
  const t = primTex(`limb2:${kind}:${len.toFixed(3)}:${col}:${cuff}:${bang}:${slv}`, ps, col, LIMB_INK, [-w * 0.9, -w * 0.6, w * 0.9 + 0.05, len + w * 0.6]);
  // Add cel-shading fold, sleeve cuffs, or Indian bangles onto the fill layer
  const f = t.fill;
  t.fill = mk(`limb2fill:${kind}:${len.toFixed(3)}:${col}:${cuff}:${bang}:${slv}`, f.w, f.h, f.ax, f.ay, 900, (g) => {
    prims(g, ps, col, 0);
    // Subtle soft vertical highlight + shadow strip for 2.5D volume
    rawInk++;
    g.save();
    g.beginPath(); g.rect(-w, -w / 2, w * 2, len + w); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(w * 0.12, 0, w * 0.24, len);
    g.fillStyle = 'rgba(36,23,38,0.12)'; g.fillRect(-w * 0.48, 0, w * 0.22, len);
    if (kind === 'bigU' && slv) {
      g.fillStyle = slv; g.fillRect(-w * 0.6, -w * 0.5, w * 1.2, len * 0.45);
      g.beginPath(); g.moveTo(-w * 0.52, len * 0.44); g.quadraticCurveTo(0, len * 0.50, w * 0.52, len * 0.44); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke();
    }
    // Sleeve cuff hem on arms / forearms / trouser ankles
    if (cuff && (kind === 'arm' || kind === 'fore')) {
      const cy = kind === 'arm' ? len * 0.78 : len * 0.84;
      g.fillStyle = cuff; g.fillRect(-w * 0.6, cy, w * 1.2, 0.022);
      g.beginPath(); g.moveTo(-w * 0.5, cy); g.lineTo(w * 0.5, cy); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
    }
    if (kind === 'shin') {
      g.beginPath(); g.moveTo(-w1 * 0.55, len * 0.86); g.lineTo(w1 * 0.55, len * 0.86); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,0.45)'; g.stroke();
    }
    // Colorful Indian bangles near the wrist on bare forearms
    if (bang && kind === 'fore') {
      for (let i = 0; i < 3; i++) {
        const by = len - 0.022 - i * 0.011;
        g.beginPath(); g.moveTo(-w1 * 0.52, by); g.lineTo(w1 * 0.52, by);
        g.lineWidth = 0.007; g.strokeStyle = i === 1 ? '#d03a2e' : bang; g.stroke();
      }
    }
    g.restore();
    rawInk--;
  });
  return t;
}

export type HandK = 'fist' | 'open' | 'point' | 'thumb';
/** Warm skin-toned 4-finger cartoon hands (NOT black stick balls!) */
export function handTex(kind: HandK, big = false, skin = '#e4b086'): InkFill {
  const r = big ? 0.048 : 0.036;
  const ps: Prim[] = [];
  if (kind === 'fist') {
    ps.push({e: [0, 0.012, r * 0.98, r * 1.02, 0]}, {e: [r * 0.72, 0.006, r * 0.36, r * 0.52, -0.4]});
  } else if (kind === 'open') {
    ps.push(
      {e: [0, 0.014, r * 0.95, r * 1.05, 0]},
      {e: [r * 0.92, -0.004, r * 0.34, r * 0.58, -0.75]},    // thumb
      {e: [-r * 0.52, r * 1.15, r * 0.24, r * 0.52, 0.12]},  // finger 1
      {e: [-r * 0.08, r * 1.25, r * 0.25, r * 0.56, 0.0]},   // finger 2
      {e: [r * 0.38, r * 1.18, r * 0.24, r * 0.50, -0.12]},  // finger 3
    );
  } else if (kind === 'point') {
    ps.push(
      {e: [0, 0.01, r * 0.9, r * 0.95, 0]},
      {t: [0, 0.01, 0, r * 1.95, r * 0.52, r * 0.38]},       // extended index finger
      {e: [r * 0.78, 0.004, r * 0.32, r * 0.48, -0.5]},      // thumb
    );
  } else if (kind === 'thumb') {
    ps.push(
      {e: [0, 0.012, r * 0.95, r * 0.98, 0]},
      {t: [r * 0.35, 0.008, r * 0.45, r * 1.75, r * 0.58, r * 0.44]}, // thumb up
    );
  }
  const t = primTex(`hand2:${kind}:${big}:${skin}`, ps, skin, big ? 0.011 : LIMB_INK, [-r * 1.8, -r * 1.4, r * 1.8, r * 2.3]);
  // Add subtle palm/knuckle crease lines for expressive hand feel
  const f = t.fill;
  t.fill = mk(`hand2fill:${kind}:${big}:${skin}`, f.w, f.h, f.ax, f.ay, 900, (g) => {
    prims(g, ps, skin, 0);
    rawInk++;
    g.strokeStyle = 'rgba(36,23,38,0.45)'; g.lineWidth = 0.0045;
    if (kind === 'fist') {
      g.beginPath(); g.arc(0, 0.014, r * 0.55, 0.2, 2.5); g.stroke();
    } else if (kind === 'open') {
      g.beginPath(); g.arc(0, 0.018, r * 0.45, 0.3, 2.3); g.stroke();
    }
    rawInk--;
  });
  return t;
}

export function footTex(view: View, col: string, small = false): InkFill {
  const k = small ? 0.85 : 1;
  const ps: Prim[] = view === 'side'
    ? [{p: [[-0.036 * k, -0.004], [0.03 * k, -0.008], [0.08 * k, 0.004], [0.108 * k, 0.014 * k], [0.098 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.04 * k, 0.022 * k]]}]
    : [{p: [[-0.03 * k, -0.004], [0.03 * k, -0.004], [0.052 * k, 0.028 * k], [0.036 * k, 0.038 * k], [-0.036 * k, 0.038 * k], [-0.052 * k, 0.028 * k]]}];
  return primTex(`foot3:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.09, -0.03, 0.13, 0.06]);
}

// ---------- body (anchor = hips) ----------
export function bodyDims(L: Look, view: View) {
  const wd = (L.wide ?? 1) * 0.90, dress = L.outfit === 'dress' || L.outfit === 'saree' || L.outfit === 'salwar';
  return view === 'side' ? {wt: 0.28 * wd, wb: (dress ? 0.42 : 0.32) * wd} : {wt: 0.38 * wd, wb: (dress ? 0.52 : 0.42) * wd};
}
export function sackFor(who: Who, view: View): Sack {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), side = view === 'side', ln = view === 'front' ? SHAPES[who].lean : view === 'back' ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
  switch (L.outfit) {
    case 'suit': return {t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'dress': return {t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'overalls': return {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: side ? 0.12 : 0, bk};
    case 'saree': return {t: wt / 2 * 0.9, m: wb / 2 * 0.97, my: 0.9, b: wb / 2 * 0.95, us: 0.24, ub: 0.05, hem: 0.01, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'salwar': return {t: wt / 2 * 0.9, m: wb / 2 * 0.96, my: 0.88, b: wb / 2 * 0.98, us: 0.24, ub: 0.06, hem: 0.012, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'kurta': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.6, b: wb / 2 * 0.94, us: 0.24, ub: 0.1, hem: 0.006, lean: ln, fr, bk};
    case 'shirt': return {t: wt / 2 * 0.98, m: wb / 2 * 1.0, my: 0.58, b: wb / 2 * 0.92, us: 0.22, ub: 0.1, hem: 0.004, lean: ln, fr, bk};
    case 'hoodie': return {t: wt / 2 * 1.04, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.96, us: 0.22, ub: 0.12, hem: 0.005, lean: ln, fr, bk};
    case 'baniyan': return {t: wt / 2 * 0.96, m: wb / 2 * 1.08, my: 0.62, b: wb / 2 * 0.96, us: 0.26, ub: 0.1, hem: 0.005, lean: ln, fr: side ? 0.14 : 0, bk};
    case 'vest': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk};
    default: return {t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0.0, lean: ln, fr, bk};
  }
}
export function bodyTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1;
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body3:${who}:${view}`, W, SK.TOP + SK.BOT + 0.14, W / 2, SK.TOP + 0.08, 900, (g) => {
    // Sculpted skin-toned neck rising cleanly from collar so head never looks pasted on a cylinder
    const nx = view === 'side' ? 0.025 : 0;
    const NW = view === 'side' ? 0.046 : 0.054;
    const N = () => {
      g.moveTo(nx - NW, top + 0.028);
      g.lineTo(nx - NW * 0.92, top - 0.052);
      g.quadraticCurveTo(nx, top - 0.062, nx + NW * 0.92, top - 0.052);
      g.lineTo(nx + NW, top + 0.028);
      g.closePath();
    };
    g.beginPath(); N(); fillInk(g, L.skin, 0.010);
    g.save(); g.beginPath(); N(); g.clip();
    g.beginPath(); ell(g, nx, top - 0.042, NW * 1.15, 0.026);
    g.fillStyle = 'rgba(72,34,22,0.22)'; g.fill();
    g.restore();

    const P = () => poly(g, pts);
    inkUnder(g, P);
    const side = view === 'side', back = view === 'back', fx = side ? 1 : 0;
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const thin = 0.0075;
    const lineP = (pts2: [number, number][], w = thin, col = INK) => { g.beginPath(); g.moveTo(...pts2[0]); for (const p of pts2.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(-0.5, y0, 1, y1 - y0); lineP([[-0.5, y0], [0.5, y0]]); };

    if (L.outfit === 'suit') {
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 0.005, 'rgba(36,23,38,.5)');
      if (L.apron) {
        if (back) { lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, '#efe4cc'); lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, '#efe4cc'); lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, '#efe4cc'); }
        else {
          g.beginPath(); if (side) { g.moveTo(-0.02, -0.22); g.lineTo(0.3, -0.22); g.lineTo(0.3, bot + 0.02); g.lineTo(0.0, bot + 0.02); g.closePath(); }
          else { g.moveTo(-0.15, -0.22); g.lineTo(0.15, -0.22); g.lineTo(0.17, bot - 0.005); g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005); g.closePath(); }
          g.fillStyle = '#efe4cc'; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
          lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, '#efe4cc');
          if (!side) { g.beginPath(); g.rect(-0.07, -0.15, 0.14, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
        }
      }
      if (back) { lineP([[0, top + 0.06], [0, bot - 0.09]], 0.005, 'rgba(36,23,38,.45)'); g.beginPath(); g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI); g.fillStyle = L.second; g.fill(); }
      else {
        const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
        g.beginPath(); g.moveTo(cx - vw, top + 0.015); g.lineTo(cx + (side ? 0.01 : 0), top + 0.2); g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015); g.closePath(); fillInk(g, L.second, thin);
        const tx = cx + (side ? 0.035 : 0);
        g.beginPath(); g.moveTo(tx - 0.02, top + 0.035); g.lineTo(tx + 0.02, top + 0.035); g.lineTo(tx + 0.013, top + 0.062); g.lineTo(tx - 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(tx - 0.013, top + 0.062); g.lineTo(tx - 0.027, top + 0.19); g.lineTo(tx, top + 0.225); g.lineTo(tx + 0.027, top + 0.19); g.lineTo(tx + 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin); if (!side) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
        if (!side) { lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 0.005, 'rgba(36,23,38,.55)'); for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.012, y, 0.011, 0, 7); fillInk(g, '#d9c9a8', 0.004); } }
      }
    } else if (L.outfit === 'shirt') {
      // Everyday Indian collared button-down shirt + chest pocket + trousers
      band(bot - 0.09, bot + 0.1, L.pants ?? '#34465e');
      if (!back) {
        const cx = side ? 0.09 : 0;
        // Shirt collar flaps
        g.beginPath(); g.moveTo(cx - 0.075, top + 0.01); g.lineTo(cx - 0.01, top + 0.085); g.lineTo(cx - 0.055, top + 0.10); g.closePath(); fillInk(g, L.main, 0.006);
        if (!side) { g.beginPath(); g.moveTo(cx + 0.075, top + 0.01); g.lineTo(cx + 0.01, top + 0.085); g.lineTo(cx + 0.055, top + 0.10); g.closePath(); fillInk(g, L.main, 0.006); }
        // Placket + buttons
        lineP([[cx, top + 0.08], [cx, bot - 0.09]], 0.0055, 'rgba(36,23,38,.55)');
        for (const y of [top + 0.14, top + 0.23, top + 0.32, top + 0.41]) { g.beginPath(); g.arc(cx + 0.014, y, 0.009, 0, 7); fillInk(g, L.second, 0.004); }
        // Chest pocket
        if (!side) { g.beginPath(); g.rect(0.05, top + 0.17, 0.085, 0.09); g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      }
      // Belt
      lineP([[-0.5, bot - 0.095], [0.5, bot - 0.095]], 0.018, L.accent);
      if (!back) { g.fillStyle = '#e8c468'; g.fillRect((side ? 0.08 : 0) - 0.016, bot - 0.105, 0.032, 0.02); }
    } else if (L.outfit === 'hoodie') {
      // Modern young Indian hoodie with hood collar, drawstrings & front kangaroo pocket
      band(bot - 0.08, bot + 0.1, L.pants ?? '#2f3d52');
      // Hood rim at neck
      g.beginPath(); g.ellipse(side ? 0.04 : 0, top + 0.03, 0.12, 0.055, 0, 0, Math.PI); fillInk(g, L.main, 0.007);
      if (!back) {
        const cx = side ? 0.08 : 0;
        // Drawstrings
        lineP([[cx - 0.03, top + 0.075], [cx - 0.038, top + 0.23]], 0.007, L.second);
        if (!side) lineP([[cx + 0.03, top + 0.075], [cx + 0.038, top + 0.23]], 0.007, L.second);
        // Kangaroo pocket
        if (!side) {
          g.beginPath(); g.moveTo(-0.11, top + 0.31); g.lineTo(0.11, top + 0.31); g.lineTo(0.14, bot - 0.11); g.lineTo(-0.14, bot - 0.11); g.closePath();
          g.fillStyle = 'rgba(0,0,0,0.08)'; g.fill(); g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.65)'; g.stroke();
        }
      }
      // Ribbed hem band
      lineP([[-0.5, bot - 0.095], [0.5, bot - 0.095]], 0.014, 'rgba(36,23,38,.18)');
    } else if (L.outfit === 'baniyan') {
      // Classic Indian dad white ribbed vest + checkered lungi/pyjama
      band(bot - 0.13, bot + 0.1, L.pants ?? '#6b4880');
      // Subtle vertical ribbing on baniyan
      for (let x = -0.26; x <= 0.26; x += 0.028) lineP([[x, top + 0.04], [x, bot - 0.13]], 0.003, 'rgba(36,23,38,.13)');
      // Deep scoop neckline showing skin
      if (!back) {
        g.beginPath(); g.ellipse(side ? 0.06 : 0, top + 0.01, 0.085, 0.095, 0, 0, Math.PI); fillInk(g, L.skin, 0.0065);
      }
      // Lungi checks
      for (let x = -0.3; x < 0.3; x += 0.055) lineP([[x, bot - 0.13], [x, bot + 0.08]], 0.005, 'rgba(255,255,255,.28)');
      lineP([[-0.5, bot - 0.06], [0.5, bot - 0.06]], 0.006, 'rgba(255,255,255,.32)');
    } else if (L.outfit === 'salwar') {
      // Salwar kameez with decorative border & draped dupatta
      band(bot - 0.06, bot + 0.1, L.pants ?? '#f4ead6');
      g.fillStyle = L.accent; g.fillRect(-0.5, bot - 0.095, 1, 0.038); lineP([[-0.5, bot - 0.095], [0.5, bot - 0.095]], 0.005);
      if (!back) {
        const cx = side ? 0.07 : 0;
        g.beginPath(); g.ellipse(cx, top + 0.02, 0.065, 0.055, 0, 0, Math.PI); fillInk(g, L.skin, 0.006);
        // Dupatta scarf draped across
        g.beginPath(); g.moveTo(-0.18, top + 0.02); g.quadraticCurveTo(cx, top + 0.26, 0.18, top + 0.02); g.lineTo(0.22, top + 0.12); g.quadraticCurveTo(cx, top + 0.36, -0.22, top + 0.12); g.closePath();
        fillInk(g, L.second, 0.006);
      }
    } else if (L.outfit === 'vest') {
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants!);
      g.beginPath();
      if (back) { g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06); }
      else if (side) { g.moveTo(-0.5, top + 0.06); g.lineTo(0.06, top + 0.05); g.lineTo(0.13, top + 0.2); g.lineTo(0.5, top + 0.2); g.lineTo(0.5, -0.075); g.lineTo(-0.5, -0.075); g.closePath(); }
      else { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); }
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); fillInk(g, '#f4ead6', 0.004); }
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); fillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === 'overalls') {
      if (!back) { g.beginPath(); const cx = side ? 0.09 : 0; g.moveTo(cx - 0.08, top + 0.01); g.lineTo(cx - 0.01, top + 0.07); g.lineTo(cx - 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        g.beginPath(); g.moveTo(cx + 0.08, top + 0.01); g.lineTo(cx + 0.01, top + 0.07); g.lineTo(cx + 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006); }
      for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)');
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      if (back) { strap(-0.13, top + 0.02, 0.08, -0.17); strap(0.13, top + 0.02, -0.08, -0.17); }
      else {
        const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0.0); if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0.0);
        g.beginPath(); g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17); fillInk(g, L.second, thin);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); fillInk(g, L.accent, 0.005); }
      }
    } else if (L.outfit === 'dress') {
      if (L.dots) { g.fillStyle = L.dots; let r = 0; for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); } }
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.215, 1, 0.032); lineP([[-0.5, -0.215], [0.5, -0.215]], 0.006); lineP([[-0.5, -0.183], [0.5, -0.183]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046); fillInk(g, '#f2e3c0', 0.005); }
      for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 0.004, 'rgba(36,23,38,.28)');
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s: number) => { g.beginPath(); g.moveTo(cx, top + 0.03); g.quadraticCurveTo(cx + s * 0.1, top + 0.0, cx + s * 0.11, top + 0.055); g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06); g.closePath(); fillInk(g, L.second, 0.0065); };
        if (!side) petal(-1); petal(1);
      } else { g.beginPath(); g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI); fillInk(g, L.second, 0.006); }
    } else if (L.outfit === 'kurta') {
      band(bot - 0.06, bot + 0.1, L.pants ?? '#efe8da');
      if (!back) { const cx = side ? 0.09 : 0;
        g.beginPath(); g.rect(cx - (side ? 0.03 : 0.05), top - 0.01, side ? 0.07 : 0.1, 0.035); fillInk(g, L.main, 0.006);
        lineP([[cx, top + 0.025], [cx, top + 0.24]], 0.005, 'rgba(36,23,38,.5)');
        for (const y of [top + 0.07, top + 0.13, top + 0.19]) { g.beginPath(); g.arc(cx + 0.012, y, 0.009, 0, 7); fillInk(g, L.accent, 0.004); } }
      for (const x of side ? [-0.12, 0.16] : [-0.16, 0.16]) lineP([[x, bot - 0.2], [x * 1.05, bot - 0.06]], 0.005, 'rgba(36,23,38,.4)');
      lineP([[-0.5, bot - 0.065], [0.5, bot - 0.065]], 0.006);
      if (L.jacket) {
        g.beginPath();
        if (back) g.rect(-0.5, top + 0.03, 1, 0.33);
        else if (side) { g.moveTo(-0.5, top + 0.03); g.lineTo(0.05, top + 0.03); g.lineTo(0.13, top + 0.12); g.lineTo(0.5, top + 0.12); g.lineTo(0.5, top + 0.36); g.lineTo(-0.5, top + 0.36); g.closePath(); }
        else { g.moveTo(-0.5, top + 0.03); g.lineTo(-0.06, top + 0.03); g.lineTo(-0.02, top + 0.1); g.lineTo(-0.02, top + 0.37); g.lineTo(-0.5, top + 0.37); g.closePath();
          g.moveTo(0.5, top + 0.03); g.lineTo(0.06, top + 0.03); g.lineTo(0.02, top + 0.1); g.lineTo(0.02, top + 0.37); g.lineTo(0.5, top + 0.37); g.closePath(); }
        g.fillStyle = L.jacket; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
        if (!back && !side) { for (const y of [top + 0.16, top + 0.23, top + 0.3]) { g.beginPath(); g.arc(-0.035, y, 0.008, 0, 7); fillInk(g, '#e8c060', 0.004); } }
      }
    } else if (L.outfit === 'saree') {
      g.fillStyle = L.second; g.fillRect(-0.5, bot - 0.055, 1, 0.07); lineP([[-0.5, bot - 0.055], [0.5, bot - 0.055]], 0.005);
      for (const x of [-0.08, 0.0, 0.08]) lineP([[x * 0.9, -0.1], [x * 1.3, bot - 0.06]], 0.004, 'rgba(36,23,38,.25)');
      if (!back) { const sx = side ? 0.05 : 0;
        g.beginPath(); g.moveTo(-0.5, top + 0.05); g.lineTo(-0.14 + sx, top - 0.02); g.lineTo(0.5, -0.14); g.lineTo(0.5, -0.04); g.lineTo(-0.5, top + 0.2); g.closePath();
        g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
        lineP([[-0.14 + sx, top - 0.02], [0.5, -0.14]], 0.02, L.accent); lineP([[-0.14 + sx, top - 0.02], [0.5, -0.14]], 0.004);
        g.beginPath(); g.ellipse(0.04 + sx, top + 0.015, 0.065, 0.042, 0, 0, Math.PI); fillInk(g, L.skin, 0.005);
      } else { lineP([[-0.5, top + 0.1], [0.5, top + 0.3]], 0.05, L.main); lineP([[-0.5, top + 0.075], [0.5, top + 0.275]], 0.012, L.accent); }
    } else if (L.outfit === 'kid') {
      for (let y = top + 0.04; y < -0.1; y += 0.07) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.5, y, 1, 0.025); }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, -0.12); g.lineWidth = 0.032; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = L.accent; g.stroke(); };
      if (back) { sus(-0.12, 0.08); sus(0.12, -0.08); }
      else if (side) sus(0.0, 0.07);
      else { sus(-0.1, -0.085); sus(0.1, 0.085); for (const x of [-0.085, 0.085]) { g.beginPath(); g.arc(x, -0.12, 0.012, 0, 7); fillInk(g, '#f2e3c0', 0.004); } }
    }
    g.restore();
    celBand(g, P, 0.035, -0.02);
    g.beginPath(); P(); inkS(g);
  });
}

// ---------- head (anchor = head centre); warm skin-toned, front ears, expressive Indian hair ----------
function hairFront(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle, col = L.hair;
  g.beginPath(); hairFront2(g, L, rx, ry); g.fillStyle = col; g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  const SC = 'rgba(36,23,38,.45)', HI = 'rgba(255,255,255,.22)';
  if (st === 'part' || st === 'slick' || st === 'kid' || st === 'elder') {
    brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC);
    brush(g, [-rx * 0.05, -ry * 0.96], [rx * 0.45, -ry * 0.88], [rx * 0.78, -ry * 0.52], 0.002, 0.007, 0.001, HI);
  }
  if (st === 'curly') {
    brush(g, [-rx * 0.55, -ry * 0.82], [-rx * 0.1, -ry * 0.96], [rx * 0.35, -ry * 0.78], 0.003, 0.010, 0.002, HI);
    brush(g, [-rx * 0.3, -ry * 0.68], [rx * 0.15, -ry * 0.74], [rx * 0.55, -ry * 0.56], 0.002, 0.008, 0.001, SC);
  }
  if (st === 'spiky') {
    brush(g, [-rx * 0.4, -ry * 0.88], [0, -ry * 0.98], [rx * 0.45, -ry * 0.80], 0.003, 0.009, 0.002, HI);
  }
  if (st === 'slick') { g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.85); g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,255,255,.32)'; g.stroke(); }
  if (st === 'bob' || st === 'wave' || st === 'bun') {
    brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC);
    brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC);
  }
  if (st === 'wave') { g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 1.05, -ry * 0.1); g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2); g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1.0, ry * 0.45); g.stroke(); } }
  if (st === 'kid') { for (const [x, a] of [[-0.3, -0.5], [0.0, 0], [0.32, 0.5]]) { g.save(); g.translate(rx * x, -ry * 1.04); g.rotate(a); g.beginPath(); g.moveTo(-0.025, 0.02); g.lineTo(0.0, -0.05); g.lineTo(0.025, 0.02); g.closePath(); fillInk(g, col, 0.009); g.restore(); } }
}
function hairFront2(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle;
  if (st === 'bob' || st === 'wave') {
    g.moveTo(-rx * 1.14, ry * 0.5); g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5); g.lineTo(rx * 1.24, ry * 0.66); g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48); g.lineTo(rx * 0.28, -ry * 0.74);
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28); g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66); g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (st === 'bun') {
    g.moveTo(-rx * 1.0, -ry * 0.02); g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55); g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55); g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1.0, -ry * 0.02);
  } else if (st === 'curly') {
    // Original layered wavy/curly Indian youth crown
    g.moveTo(-rx * 1.02, ry * 0.02);
    g.quadraticCurveTo(-rx * 1.18, -ry * 0.42, -rx * 0.92, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.62, -ry * 1.18, -rx * 0.18, -ry * 1.14);
    g.quadraticCurveTo(rx * 0.18, -ry * 1.24, rx * 0.62, -ry * 1.08);
    g.quadraticCurveTo(rx * 1.16, -ry * 0.86, rx * 1.12, -ry * 0.32);
    g.quadraticCurveTo(rx * 1.06, -ry * 0.05, rx * 0.96, ry * 0.02);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.35, rx * 0.58, -ry * 0.48);
    g.quadraticCurveTo(rx * 0.25, -ry * 0.34, 0, -ry * 0.56);
    g.quadraticCurveTo(-rx * 0.32, -ry * 0.36, -rx * 0.62, -ry * 0.54);
    g.quadraticCurveTo(-rx * 0.88, -ry * 0.32, -rx * 1.02, ry * 0.02);
  } else if (st === 'spiky') {
    // Energetic tousled Indian youth spikes
    g.moveTo(-rx * 1.0, ry * 0.02);
    g.lineTo(-rx * 1.12, -ry * 0.44); g.lineTo(-rx * 0.88, -ry * 0.58);
    g.lineTo(-rx * 0.92, -ry * 0.98); g.lineTo(-rx * 0.52, -ry * 0.84);
    g.lineTo(-rx * 0.36, -ry * 1.24); g.lineTo(-rx * 0.04, -ry * 0.96);
    g.lineTo(rx * 0.24, -ry * 1.26); g.lineTo(rx * 0.46, -ry * 0.90);
    g.lineTo(rx * 0.88, -ry * 1.06); g.lineTo(rx * 0.84, -ry * 0.62);
    g.lineTo(rx * 1.12, -ry * 0.42); g.lineTo(rx * 0.98, ry * 0.02);
    g.quadraticCurveTo(rx * 0.78, -ry * 0.36, rx * 0.44, -ry * 0.48);
    g.lineTo(rx * 0.1, -ry * 0.36); g.lineTo(-rx * 0.18, -ry * 0.56);
    g.quadraticCurveTo(-rx * 0.62, -ry * 0.36, -rx * 1.0, ry * 0.02);
  } else if (st === 'elder') {
    // Neat receding uncle / elder hairline with side temples
    g.moveTo(-rx * 1.0, ry * 0.04); g.ellipse(0, -ry * 0.08, rx * 1.03, ry * 1.02, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.98, ry * 0.04); g.quadraticCurveTo(rx * 0.90, -ry * 0.35, rx * 0.72, -ry * 0.56);
    g.quadraticCurveTo(rx * 0.35, -ry * 0.72, 0, -ry * 0.76);
    g.quadraticCurveTo(-rx * 0.42, -ry * 0.72, -rx * 0.74, -ry * 0.54);
    g.quadraticCurveTo(-rx * 0.92, -ry * 0.32, -rx * 1.0, ry * 0.04);
  } else {
    const hi = st === 'slick' ? 0.08 : L.hat ? 0.24 : 0, k = st === 'kid' ? 1.06 : 1.03;
    g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
  }
  g.closePath();
}
function hairSideBack(g: G, L: Look, rx: number, ry: number, view: View) {
  const P = () => {
    if (view === 'back') {
      if (L.hairStyle === 'bob' || L.hairStyle === 'wave') { g.moveTo(-rx * 1.14, ry * 0.5); g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(rx * 0.5, ry * 0.42); g.lineTo(0, ry * 0.56); g.lineTo(-rx * 0.5, ry * 0.42); g.closePath(); }
      else {
        const lo = L.hat ? 0.36 : 0.4;
        g.moveTo(-rx * 1.0, ry * lo); g.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1.0, 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3)); g.lineTo(0, ry * (lo + 0.38)); g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1.0, ry * lo);
      }
    } else {
      const long = L.hairStyle === 'bob' || L.hairStyle === 'wave';
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else { g.lineTo(-rx * 0.86, ry * 0.56); g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0); }
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6); g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);
    }
    g.closePath();
  };
  g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.5)';
  if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, 'rgba(255,255,255,.22)'); return; }
  g.beginPath(); g.moveTo(-rx * 0.2, -ry * 0.8); g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1); g.stroke();
}

export function headTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return mk(`head2:${who}:${view}`, rx * 3.0, ry * 3.2, rx * 1.5, ry * 1.7, 1150, (g) => {
    // Hair bun behind head
    if (L.hairStyle === 'bun') {
      const bx = view === 'side' ? -rx * 0.75 : 0, by = view === 'side' ? -ry * 0.75 : -ry * 1.06;
      g.beginPath(); g.arc(bx, by, 0.088 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(bx, by, 0.052 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
    }
    // Front ears (warm skin-toned, behind head contour)
    if (view === 'front' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave') {
      for (const sx of [-1, 1]) {
        g.beginPath(); ell(g, sx * rx * 0.98, ry * 0.08, 0.036 * k, 0.052 * k); fillInk(g, L.skin, 0.0095);
        g.beginPath(); g.arc(sx * rx * 0.96, ry * 0.09, 0.018 * k, sx > 0 ? -1.1 : Math.PI - 1.1, sx > 0 ? 1.1 : Math.PI + 1.1);
        g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
        if (L.earrings) { g.beginPath(); g.arc(sx * rx * 1.02, ry * 0.25, 0.018 * k, 0, 7); fillInk(g, '#f2b838', 0.0055); }
      }
    }
    const hp = headPts(who, view, rx, ry), P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = L.skin; g.fill();            // Warm natural skin tone (NO white ball!)
    celBand(g, P, 0.036, -0.032, SKIN_SHADE);                      // Warm cel shadow along lower-left jaw
    // Subtle warm forehead/cheek highlight
    g.save(); g.beginPath(); P(); g.clip();
    g.beginPath(); ell(g, rx * 0.32, -ry * 0.28, rx * 0.34, ry * 0.24, -0.3);
    g.fillStyle = 'rgba(255,248,238,0.18)'; g.fill();
    g.restore();
    g.beginPath(); P(); inkS(g);

    if (view === 'front') hairFront(g, L, rx, ry);
    else hairSideBack(g, L, rx, ry, view);

    if (view === 'side') {
      g.beginPath(); ell(g, -rx * 0.18, ry * 0.12, 0.032 * k, 0.046 * k); fillInk(g, L.skin, 0.009);
      g.beginPath(); g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2); g.lineWidth = 0.005; g.stroke();
      if (L.earrings) { g.beginPath(); g.arc(-rx * 0.18, ry * 0.26, 0.016 * k, 0, 7); fillInk(g, '#f2b838', 0.005); }
    }
    if (view === 'back' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave') {
      for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * rx * 0.98, ry * 0.10, 0.032 * k, 0.044 * k); fillInk(g, L.skin, 0.009); }
    }
    if (view === 'back') { g.beginPath(); g.moveTo(-0.05, ry * 0.86); g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
  });
}

/** hats & Indian pagdi (anchor = head centre) */
export function hatTex(who: Who, view: View): PartTex | null {
  const L = LOOKS[who]; if (!L.hat) return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol!, band = L.hatBand ?? INK, by0 = -ry * 0.58;
  const sd = view === 'side' ? 1 : 0;
  const tilt = view === 'side' ? (L.hat === 'cloche' ? 0.04 : 0.06) : view === 'back' ? -SHAPES[who].tilt : SHAPES[who].tilt;
  return mk(`hat2:${who}:${view}`, rx * 3.4, ry * 3.0, rx * 1.7, ry * 2.1, 1100, (g) => {
    const by = L.hat === 'cloche' ? by0 - 0.025 : L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    const lens = (cx: number, hw: number, th: number, up: number, half: boolean) => {
      g.beginPath(); g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up); else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up); g.closePath(); fillInk(g, col);
    };
    if (L.hat === 'pagdi') {
      // Festive Indian turban (pagdi) with crossed folds, tail drape, gold kalgi & emerald broach
      const C = () => {
        g.moveTo(-rx * 1.15, by + 0.06);
        g.bezierCurveTo(-rx * 1.32, by - 0.18, -rx * 0.65, by - 0.34, 0, by - 0.30);
        g.bezierCurveTo(rx * 0.65, by - 0.34, rx * 1.32, by - 0.18, rx * 1.15, by + 0.06);
        g.quadraticCurveTo(0, by + 0.12, -rx * 1.15, by + 0.06);
        g.closePath();
      };
      // Hanging pagdi tail on the side
      g.beginPath(); g.moveTo(rx * 0.92, by - 0.02); g.quadraticCurveTo(rx * 1.24, by + 0.16, rx * 1.12, by + 0.34); g.lineTo(rx * 0.88, by + 0.24); g.closePath(); fillInk(g, col, 0.009);
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#b894a8');
      // Turban wrap pleats
      g.save(); g.beginPath(); C(); g.clip();
      g.lineWidth = 0.011; g.strokeStyle = INK;
      g.beginPath(); g.moveTo(-rx * 1.1, by + 0.02); g.quadraticCurveTo(-rx * 0.1, by - 0.22, rx * 0.95, by - 0.14); g.stroke();
      g.beginPath(); g.moveTo(rx * 1.1, by + 0.02); g.quadraticCurveTo(rx * 0.1, by - 0.22, -rx * 0.95, by - 0.14); g.stroke();
      // Gold festive dots
      g.fillStyle = band;
      for (const [dx, dy] of [[-0.55, -0.06], [-0.35, -0.14], [0.35, -0.14], [0.55, -0.06]]) { g.beginPath(); g.arc(rx * dx, by + dy, 0.013, 0, 7); g.fill(); }
      g.restore();
      g.beginPath(); C(); inkS(g);
      // Central gold kalgi feather + emerald jewel
      if (view !== 'back') {
        g.beginPath(); g.moveTo(0, by - 0.14); g.quadraticCurveTo(-0.055, by - 0.34, 0.01, by - 0.44); g.quadraticCurveTo(0.065, by - 0.32, 0, by - 0.14); g.closePath(); fillInk(g, band, 0.008);
        g.beginPath(); ell(g, 0, by - 0.13, 0.032, 0.042); fillInk(g, '#28a468', 0.007);
      }
    } else if (L.hat === 'fedora') {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => { g.moveTo(-rx * 0.78, by); g.lineTo(-rx * 0.68, by - 0.15); g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19); g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195); g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15); g.lineTo(rx * 0.8, by); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.0, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx, by - 0.05); g.lineTo(rx, by - 0.058); g.lineTo(rx, by - 0.008); g.lineTo(-rx, by - 0.008); g.closePath(); g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (L.hat === 'boater') {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042); g.restore();
      g.beginPath(); C(); inkS(g); g.beginPath(); ell(g, 0, by - 0.125, rx * 0.66, 0.026); fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (L.hat === 'cloche') {
      const C = () => { g.moveTo(-rx * 1.12, by + 0.05); g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09); g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1.0, by + 0.09); g.lineTo(-rx * 1.12, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.beginPath(); g.moveTo(-rx * 1.2, by + 0.01); g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05); g.lineWidth = 0.035; g.strokeStyle = band; g.stroke(); g.restore();
      g.beginPath(); C(); inkS(g);
    } else if (L.hat === 'cap') {
      const C = sd ? () => { g.moveTo(-rx * 1.06, by + 0.02); g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1.0, by - 0.23, rx * 1.22, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02); g.closePath(); }
        : () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.beginPath(); C(); inkS(g);
      g.beginPath();
      if (sd) { g.moveTo(rx * 0.2, by + 0.015); g.lineTo(rx * 1.5, by + 0.07); g.quadraticCurveTo(rx * 1.0, by + 0.075, rx * 0.25, by + 0.05); g.closePath(); }
      else { g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); }
      fillInk(g, col);
    }
  });
}

// ---------- face layers: studio-grade almond-oval eyes with eyelid weight, dual catchlights & 22 rich expressions ----------
export type Expr = 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock' | 'cry' | 'wince' | 'laugh' | 'confused' | 'relief' | 'hero';
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid' | 'angry' | 'cry' | 'wince' | 'hero';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk' | 'confused';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit' | 'laugh' | 'confused';
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK}> = {
  neutral:   {e: 'lid', b: 'flat', m: 'line'},
  happy:     {e: 'happy', b: 'up', m: 'smile'},
  fake:      {e: 'wide', b: 'high', m: 'teeth'},
  sad:       {e: 'cry', b: 'worried', m: 'frown'},
  cry:       {e: 'cry', b: 'worried', m: 'wavy'},
  smirk:     {e: 'half', b: 'smirk', m: 'smirk'},
  worried:   {e: 'wide', b: 'worried', m: 'wavy'},
  surprised: {e: 'wide', b: 'high', m: 'o'},
  closed:    {e: 'closed', b: 'flat', m: 'smile'},
  wink:      {e: 'wink', b: 'smirk', m: 'smirk'},
  angry:     {e: 'angry', b: 'angry', m: 'frown'},
  smug:      {e: 'half', b: 'smirk', m: 'smile'},
  tired:     {e: 'tired', b: 'worried', m: 'pant'},
  proud:     {e: 'hero', b: 'up', m: 'smirk'},
  rage:      {e: 'angry', b: 'angry', m: 'grit'},
  grin:      {e: 'lid', b: 'up', m: 'grin'},
  shock:     {e: 'wide', b: 'high', m: 'o'},
  wince:     {e: 'wince', b: 'worried', m: 'grit'},
  laugh:     {e: 'happy', b: 'up', m: 'laugh'},
  confused:  {e: 'half', b: 'confused', m: 'confused'},
  relief:    {e: 'closed', b: 'up', m: 'smile'},
  hero:      {e: 'hero', b: 'up', m: 'grin'},
};
export type Vis = 'M' | 'A' | 'E' | 'O';
const EX = 0.082;   // eye half spacing

/** Expressive studio almond-oval toon eyes with warm iris, upper-lid shadow & twin catchlights (zero blank staring) */
export function eyesTex(k: EyeK, q = 0): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.011;
  return mk(`eyes3:${k}:${q}`, 0.36, 0.2, 0.18, 0.1, 1300, (g) => {
    const drawIris = (cx: number, cy: number, r: number, tense = false) => {
      const ir = tense ? r * 0.84 : r;
      g.beginPath(); g.arc(cx, cy, ir, 0, 7); g.fillStyle = '#3c2418'; g.fill();
      g.beginPath(); g.arc(cx, cy, ir * 0.58, 0, 7); g.fillStyle = '#181014'; g.fill();
      // Twin crisp specular catchlights
      g.beginPath(); g.arc(cx - ir * 0.30, cy - ir * 0.30, ir * 0.28, 0, 7); g.fillStyle = '#ffffff'; g.fill();
      g.beginPath(); g.arc(cx + ir * 0.26, cy + ir * 0.26, ir * 0.13, 0, 7); g.fillStyle = '#ffffff'; g.fill();
    };
    for (const s of [-1, 1]) {
      const x = s * EX; let kk = k;
      if (k === 'wink') kk = s > 0 ? 'happy' : 'lid';
      if (kk === 'lid' || kk === 'dot') {
        // Warm, natural almond-oval eyes with subtle upper-lid shade (no deer-in-headlights stare)
        g.beginPath(); ell(g, x, 0.002, 0.041, 0.044, s * -0.06); fillInk(g, '#ffffff', 0.008);
        g.save(); g.beginPath(); ell(g, x, 0.002, 0.039, 0.042, s * -0.06); g.clip();
        drawIris(x + px, 0.005, 0.025);
        g.fillStyle = 'rgba(60,36,24,0.12)'; g.fillRect(x - 0.05, -0.048, 0.1, 0.020);
        g.restore();
        brush(g, [x - 0.043, -0.012], [x, -0.046], [x + 0.043, -0.012], 0.0055, 0.012, 0.0055);
      } else if (kk === 'hero') {
        // Confident determined eyes with subtle lower lid raise
        g.beginPath(); ell(g, x, 0.002, 0.042, 0.042, s * -0.05); fillInk(g, '#ffffff', 0.008);
        g.save(); g.beginPath(); ell(g, x, 0.002, 0.040, 0.040, s * -0.05); g.clip();
        drawIris(x + px, 0.004, 0.026);
        g.fillStyle = 'rgba(60,36,24,0.10)'; g.fillRect(x - 0.05, -0.045, 0.1, 0.018);
        g.restore();
        brush(g, [x - 0.044, -0.010], [x, -0.043], [x + 0.044, -0.010], 0.006, 0.0125, 0.006);
      } else if (kk === 'wide') {
        // Expressive surprised / worried / shocked eyes (balanced iris, never tiny uncanny pinprick)
        g.beginPath(); ell(g, x, 0, 0.046, 0.052); fillInk(g, '#ffffff', 0.0085);
        g.save(); g.beginPath(); ell(g, x, 0, 0.044, 0.050); g.clip();
        drawIris(x + px * 0.85, 0.004, 0.023, true);
        g.restore();
        brush(g, [x - 0.044, -0.018], [x, -0.054], [x + 0.044, -0.018], 0.005, 0.010, 0.005);
      } else if (kk === 'half' || kk === 'tired') {
        // Half-lidded skeptical / smirk / tired eyes
        g.beginPath(); ell(g, x, 0.004, 0.041, 0.042); fillInk(g, '#ffffff', 0.008);
        g.save(); g.beginPath(); ell(g, x, 0.004, 0.039, 0.040); g.clip();
        drawIris(x + px, 0.010, 0.023);
        g.fillStyle = 'rgba(210,165,135,0.94)'; g.fillRect(x - 0.05, -0.05, 0.1, 0.045);
        g.restore();
        brush(g, [x - 0.043, -0.004], [x, -0.008], [x + 0.043, -0.004], 0.007, 0.011, 0.007);
        if (kk === 'tired') { g.beginPath(); g.arc(x, 0.022, 0.032, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.55)'; g.stroke(); }
      } else if (kk === 'angry') {
        // Slanted intense angry eyes
        g.beginPath(); ell(g, x, 0.004, 0.042, 0.044); fillInk(g, '#ffffff', 0.0085);
        g.save(); g.beginPath(); ell(g, x, 0.004, 0.040, 0.042); g.clip();
        drawIris(x + px, 0.008, 0.023);
        g.beginPath(); g.moveTo(x - s * 0.05, -0.05); g.lineTo(x + s * 0.05, -0.05); g.lineTo(x + s * 0.05, -0.022); g.lineTo(x - s * 0.05, 0.004); g.closePath();
        g.fillStyle = 'rgba(210,165,135,0.94)'; g.fill();
        g.restore();
        brush(g, [x - s * 0.044, 0.002], [x, -0.010], [x + s * 0.044, -0.024], 0.008, 0.012, 0.006);
      } else if (kk === 'cry') {
        // Watery glossy teary eyes (signature Indian comedy drama reaction!)
        g.beginPath(); ell(g, x, 0, 0.044, 0.048); fillInk(g, '#ffffff', 0.0085);
        g.save(); g.beginPath(); ell(g, x, 0, 0.042, 0.046); g.clip();
        drawIris(x + px * 0.6, 0.002, 0.024);
        g.beginPath(); ell(g, x, 0.034, 0.042, 0.018); g.fillStyle = 'rgba(135,212,248,0.85)'; g.fill();
        g.beginPath(); g.arc(x - 0.012, 0.028, 0.006, 0, 7); g.fillStyle = '#ffffff'; g.fill();
        g.restore();
        g.beginPath(); g.moveTo(x + s * 0.028, 0.030); g.quadraticCurveTo(x + s * 0.052, 0.066, x + s * 0.030, 0.080);
        g.quadraticCurveTo(x + s * 0.008, 0.066, x + s * 0.028, 0.030); g.closePath(); fillInk(g, '#96dcf8', 0.0055);
      } else if (kk === 'wince') {
        // Squeezed '> <' pain / burn / cringe eyes
        const dir = s < 0 ? 1 : -1;
        g.beginPath();
        g.moveTo(x - dir * 0.030, -0.024);
        g.lineTo(x + dir * 0.024, 0.004);
        g.lineTo(x - dir * 0.030, 0.028);
        g.lineWidth = 0.0115; g.strokeStyle = INK; g.stroke();
      } else if (kk === 'happy') {
        brush(g, [x - 0.034, 0.012], [x, -0.032], [x + 0.034, 0.012], 0.005, 0.013, 0.005);
      } else if (kk === 'closed') {
        brush(g, [x - 0.030, -0.004], [x, 0.024], [x + 0.030, -0.004], 0.005, 0.0115, 0.005);
      } else if (kk === 'blink') {
        g.beginPath(); g.moveTo(x - 0.032, 0.004); g.quadraticCurveTo(x, 0.012, x + 0.032, 0.004); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke();
      }
    }
  });
}

/** Expressive eyebrows matched to character hair colour */
export function browsTex(k: BrowK, col = INK): PartTex {
  return mk(`brows5:${k}:${col}`, 0.38, 0.16, 0.19, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const i = s * 0.026, o = s * 0.138, W0 = 0.022, WM = 0.020, W1 = 0.0085;
      const b = (y0: number, cy: number, y1: number, w0 = W0) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1, col);
      if (k === 'flat') b(0.006, -0.010, -0.002);
      else if (k === 'up') b(-0.004, -0.028, -0.006);
      else if (k === 'high') b(-0.018, -0.044, -0.018);
      else if (k === 'worried') b(-0.024, -0.006, 0.014);
      else if (k === 'angry') b(0.022, 0.002, -0.018, 0.026);
      else if (k === 'smirk') { if (s > 0) b(-0.014, -0.042, -0.014); else b(0.010, 0.004, 0.002); }
      else if (k === 'confused') { if (s > 0) b(-0.020, -0.044, -0.010); else b(0.014, 0.006, -0.006); }
    }
  });
}

export function mouthTex(m: MouthK, v: Vis): PartTex {
  return mk(`mouth4:${m}:${v}`, 0.30, 0.22, 0.15, 0.09, 1300, (g) => {
    const L = 0.009; g.strokeStyle = INK; g.lineWidth = L;
    const openD = (w: number, h: number, teeth = true) => {
      const P = () => { g.moveTo(-w, -0.012); g.quadraticCurveTo(0, -0.020, w, -0.012); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, -0.012); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#6a1e2a'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, h, w * 0.68, h * 0.52); g.fillStyle = '#ea7a82'; g.fill();
      if (teeth) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-w, -0.028, w * 2, 0.028, 0.012); g.fill(); }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    // Modern studio clenched/grimace teeth (smooth rounded white teeth bar — ZERO harsh vertical jail-bar grid!)
    const modernGrit = (w: number, h: number, openGap: number) => {
      const r = Math.min(h * 0.48, 0.022);
      const P = () => {
        g.moveTo(-w + r, -h / 2);
        g.quadraticCurveTo(0, -h / 2 - 0.006, w - r, -h / 2);
        g.quadraticCurveTo(w, -h / 2, w, 0);
        g.quadraticCurveTo(w, h / 2, w - r, h / 2);
        g.quadraticCurveTo(0, h / 2 + 0.005, -w + r, h / 2);
        g.quadraticCurveTo(-w, h / 2, -w, 0);
        g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2);
        g.closePath();
      };
      g.beginPath(); P(); g.fillStyle = openGap > 0 ? '#6a1e2a' : '#fffdf8'; g.fill();
      g.save(); g.beginPath(); P(); g.clip();
      g.fillStyle = '#fffdf8';
      if (openGap > 0) {
        g.fillRect(-w, -h / 2 - 0.01, w * 2, (h - openGap) / 2 + 0.01);
        g.fillRect(-w, openGap / 2, w * 2, (h - openGap) / 2 + 0.01);
      } else {
        // Subtle soft bite line only — clean modern 2D studio look
        g.beginPath(); g.moveTo(-w * 0.85, 0.001); g.quadraticCurveTo(0, 0.004, w * 0.85, 0.001);
        g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,0.28)'; g.stroke();
      }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const talkOpen = v !== 'M';
    if (m === 'teeth' || m === 'grit') {
      const w = m === 'teeth' ? 0.056 : 0.048;
      modernGrit(w, v === 'A' ? 0.056 : v === 'O' ? 0.050 : 0.036, v === 'A' ? 0.018 : v === 'O' ? 0.014 : 0);
      return;
    }
    if (talkOpen) {
      if (v === 'A') openD(m === 'grin' || m === 'laugh' ? 0.062 : 0.044, m === 'grin' || m === 'laugh' ? 0.072 : 0.052, true);
      else if (v === 'E') openD(m === 'grin' || m === 'laugh' ? 0.062 : 0.044, 0.030, true);
      else { g.beginPath(); ell(g, 0.002, 0.012, 0.024, 0.030); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
      return;
    }
    g.beginPath();
    if (m === 'line') brush(g, [-0.028, 0.004], [0.002, 0.010], [0.032, -0.004], 0.004, 0.010, 0.005);
    else if (m === 'smile') brush(g, [-0.038, -0.004], [0.0, 0.028], [0.040, -0.012], 0.0045, 0.0115, 0.005);
    else if (m === 'grin' || m === 'laugh') openD(m === 'laugh' ? 0.064 : 0.058, m === 'laugh' ? 0.074 : 0.064, true);
    else if (m === 'frown') brush(g, [-0.034, 0.014], [0.0, -0.012], [0.034, 0.018], 0.005, 0.011, 0.0045);
    else if (m === 'smirk') { brush(g, [-0.028, 0.008], [0.008, 0.016], [0.040, -0.014], 0.004, 0.0105, 0.006); g.beginPath(); g.moveTo(0.036, -0.022); g.quadraticCurveTo(0.047, -0.012, 0.042, -0.004); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'confused') brush(g, [-0.028, 0.010], [0.004, 0.002], [0.032, -0.008], 0.0045, 0.010, 0.0045);
    else if (m === 'o') { ell(g, 0.002, 0.010, 0.022, 0.028); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
    else if (m === 'wavy') { g.moveTo(-0.032, 0.008); g.bezierCurveTo(-0.016, -0.008, 0.016, 0.018, 0.032, 0.002); g.lineWidth = 0.0085; g.stroke(); }
    else if (m === 'pant') { ell(g, 0, 0.014, 0.034, 0.030); g.fillStyle = '#6a1e2a'; g.fill(); g.save(); g.clip(); g.beginPath(); ell(g, 0, 0.038, 0.022, 0.016); g.fillStyle = '#ea7a82'; g.fill(); g.restore(); g.beginPath(); ell(g, 0, 0.014, 0.034, 0.030); inkS(g, L); }
  });
}

/** Per-character face accessories: subtle stylized nose, warm blush, bindi, tilak, mustache, glasses */
export function accTex(who: Who): PartTex {
  const L = LOOKS[who];
  return mk(`acc3:${who}`, 0.48, 0.36, 0.24, 0.18, 1200, (g) => {
    // Warm cheek blush
    g.fillStyle = 'rgba(222,102,84,.24)';
    for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.135, 0.062, 0.036, 0.021); g.fill(); }
    // Subtle stylized curved Indian toon nose (original, not a big chibi button)
    g.beginPath(); g.ellipse(0.004, 0.056, 0.018, 0.011, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(130,68,42,0.18)'; g.fill();
    g.beginPath(); g.moveTo(-0.004, 0.026); g.quadraticCurveTo(0.018, 0.048, -0.006, 0.060);
    g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke();
    // Forehead Bindi
    if (L.bindi) {
      g.beginPath(); g.arc(0, -0.072, 0.016, 0, 7); fillInk(g, L.bindi, 0.005);
    }
    // Festive / traditional Tilak
    if (L.tilak) {
      g.beginPath(); g.moveTo(-0.009, -0.058); g.lineTo(0, -0.105); g.lineTo(0.009, -0.058); g.closePath(); fillInk(g, '#d83820', 0.0045);
    }
    // Mustache / Thick Indian Uncle Walrus Mustache
    if (L.thickMustache) {
      const P = () => {
        g.moveTo(0, 0.058);
        g.bezierCurveTo(-0.026, 0.040, -0.088, 0.045, -0.102, 0.088);
        g.quadraticCurveTo(-0.055, 0.095, 0, 0.084);
        g.quadraticCurveTo(0.055, 0.095, 0.102, 0.088);
        g.bezierCurveTo(0.088, 0.045, 0.026, 0.040, 0, 0.058);
        g.closePath();
      };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#c8c4ce' : L.hair, 0.0075);
    } else if (L.mustache) {
      const P = () => { g.moveTo(0, 0.062); g.bezierCurveTo(-0.022, 0.046, -0.072, 0.048, -0.078, 0.082); g.quadraticCurveTo(-0.038, 0.080, 0, 0.086); g.quadraticCurveTo(0.038, 0.080, 0.078, 0.082); g.bezierCurveTo(0.072, 0.048, 0.022, 0.046, 0, 0.062); g.closePath(); };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#bfbac6' : L.hair, 0.007);
    }
    // Round or Square Glasses
    if (L.squareGlasses) {
      for (const s of [-1, 1]) {
        g.beginPath(); g.roundRect(s * EX - 0.056, -0.042, 0.112, 0.096, 0.022);
        g.lineWidth = 0.011; g.strokeStyle = '#3c2a42'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.15)'; g.fill();
      }
      g.beginPath(); g.moveTo(-EX + 0.056, -0.002); g.lineTo(EX - 0.056, -0.002); g.lineWidth = 0.009; g.strokeStyle = '#3c2a42'; g.stroke();
    } else if (L.glasses) {
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * EX, 0.004, 0.054, 0, 7); g.lineWidth = 0.0085; g.strokeStyle = '#c89a38'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); }
      g.beginPath(); g.moveTo(-EX + 0.054, 0.001); g.quadraticCurveTo(0, -0.010, EX - 0.054, 0.001); g.lineWidth = 0.0075; g.strokeStyle = '#c89a38'; g.stroke();
    }
  });
}

// ---------- props ----------
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    g.beginPath(); g.moveTo(-0.07, 0.07); g.lineTo(-0.06, 0.045); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}
