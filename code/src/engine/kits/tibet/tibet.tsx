// Tibet Survey 1865 kit: four layered zones (Himalayan pass + border gate, British survey tent, Lhasa monastery, map / GPS
// studio) plus the Uttarakhand hillside, built from flat toon solids with vertex colours + painted canvas textures.
// <TibetWorld/> = static sets (merged once). <TibetProps fx f/> = story-driven animated props (stage().fx).
// Z-fighting rule: every layer sits >= 2 mm proud of the one below.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {LOOK_SKY, lookColor, lookToon, type Tod} from '../../look/look';
import {tibet_warning_sign, unmapped_tibet_map, mapped_tibet_lhasa, compass_dial, secret_diary_page, milestone_1900, gps_pin_card, stone_wall_tibet, snow_rock_band, prayer_flags_strip} from '../../look/draw';
import {RIDGE, HERO, GATE, SIGN, TRAIL, KM_CARD, CAMP, TABLE, CRATE, EASEL, BOARD, LANTERN, UK, LHASA, CENSER, MALA108, MALA100, SLIDE, MAP, MAP_W, MAP_H, ICONS, SUB_BADGE, type V3} from './tibetData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 16, 12), CONE = new THREE.ConeGeometry(1, 1, 20),
  ROCK = new THREE.DodecahedronGeometry(1, 0), PYR = new THREE.ConeGeometry(1, 1, 4), TUFT = new THREE.ConeGeometry(1, 1, 5), DISC = new THREE.CircleGeometry(1, 40), TORUS = new THREE.TorusGeometry(1, 0.09, 8, 36);
/** box whose top is narrower than its base (Tibetan battered walls) */
const TAPER = (() => { const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.92); p.setZ(i, p.getZ(i) * 0.92); } g.computeVertexNormals(); return g; })();

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: number) {
    _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s));
    const c = geo.index ? geo.toNonIndexed() : geo.clone(); c.applyMatrix4(_m); const n = c.attributes.position.count, A = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (uvs) { const P = c.attributes.position, N = c.attributes.normal, uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs, z / uvs); else if (nx > 0.7) uv.setXY(i, z / uvs, y / uvs); else uv.setXY(i, x / uvs, y / uvs); } }
    (this.B[k] ??= []).push(c);
  }
  box(col: string, p: V3, s: V3, r?: V3, k = 'col', uvs?: number) { this.add(k, BOX, col, p, s, r, uvs); }
  /** faceted Himalayan peak: sunlit (+x) and shadowed facets, jagged snow line */
  peak(cx: number, cz: number, h: number, rad: number, seed: number, snow = 0.52) {
    const rnd = R(seed), N = 9, lv = [[0, 1], [0.24, 0.74], [0.47, 0.5], [0.7, 0.29], [0.86, 0.14]];
    const rings = lv.map(([y, k], j) => Array.from({length: N}, (_, i) => { const a = i / N * Math.PI * 2 + (j % 2) * 0.22, rr = rad * k * (0.74 + rnd() * 0.52); return new THREE.Vector3(cx + Math.cos(a) * rr, -0.6 + h * (y + (j ? (rnd() - 0.5) * 0.09 : 0)), cz + Math.sin(a) * rr * 0.55); }));
    const top = new THREE.Vector3(cx + (rnd() - 0.5) * rad * 0.2, h, cz), pos: number[] = [], col: number[] = [], uv: number[] = [];
    const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), ym = (a.y + b.y + c.y) / 3 / h, lit = n.x * 0.8 + n.z * 0.35 > 0.12;
      const isSnow = ym > snow + (rnd() - 0.5) * 0.17;
      _c.copy(lookColor(isSnow ? (lit ? '#fff8ee' : '#aebbe4') : (lit ? (rnd() < 0.5 ? '#b39486' : '#a48a88') : (rnd() < 0.5 ? '#665e80' : '#726680'))));
      for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); col.push(_c.r, _c.g, _c.b); uv.push(v.x / 9, v.y / 9); }
    };
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { const a = rings[j][i], b = rings[j][(i + 1) % N], c = rings[j + 1][i], d = rings[j + 1][(i + 1) % N]; tri(a, c, b); tri(b, c, d); }
    const L = rings[rings.length - 1]; for (let i = 0; i < N; i++) tri(L[i], top, L[(i + 1) % N]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    (this.B.snow ??= []).push(g);
  }
  rock(x: number, z: number, s: number, seed: number, col = '#9a8a86', y = 0) { const r = R(seed); this.add('col', ROCK, col, [x, y + s * 0.45, z], [s * (0.8 + r() * 0.6), s * (0.55 + r() * 0.4), s * (0.7 + r() * 0.4)], [r(), r() * 3, r()]); }
  tuft(x: number, z: number, s: number, seed: number, col = '#c9a648') { const r = R(seed); for (let i = 0; i < 6; i++) this.add('col', TUFT, i % 2 ? col : '#a88c3c', [x + (r() - 0.5) * s, s * 0.45, z + (r() - 0.5) * s * 0.6], [s * 0.1, s * (0.7 + r() * 0.5), s * 0.1], [(r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.8]); }
  slab(col: string, x: number, y: number, z: number, w: number, d: number, ry: number) { this.add('col', CYL, col, [x, y, z], [w / 2, 0.008, d / 2], [0, ry, 0]); }
  cairn(x: number, z: number, k: number, seed: number) { const r = R(seed); let y = 0; for (let i = 0; i < 6; i++) { const w = (0.34 - i * 0.045) * k, h = (0.14 - i * 0.01) * k;
    this.add('col', ROCK, ['#b8aca0', '#958a8e', '#cfc2ae'][i % 3], [x + (r() - 0.5) * 0.05 * k, y + h * 0.55, z], [w, h * 0.72, w * 0.8], [0, r() * 3, (r() - 0.5) * 0.15]); y += h * 0.98; }
    this.box('#d8342a', [x, y + 0.02 * k, z], [0.12 * k, 0.05 * k, 0.1 * k]); }
  pine(x: number, z: number, k: number) { this.add('col', CYL, '#6a4a32', [x, 0.5 * k, z], [0.14 * k, 1.0 * k, 0.14 * k]); for (let i = 0; i < 4; i++) this.add('col', CONE, i % 2 ? '#3f7a48' : '#4f8a50', [x, (1.15 + i * 0.6) * k, z], [(1.05 - i * 0.2) * k, 1.05 * k, (1.05 - i * 0.2) * k]); }
  /** stepped golden roof with upturned corners and a finial */
  roof(x: number, y: number, z: number, w: number, d: number) {
    this.box('#c8871e', [x, y + 0.08, z], [w, 0.16, d]);
    this.add('col', PYR, '#f2b83a', [x, y + 0.16 + w * 0.09, z], [w * 0.68, w * 0.18, d * 0.68], [0, Math.PI / 4, 0]);
    this.box('#f6cc55', [x, y + 0.16 + w * 0.2, z], [w * 0.46, 0.18, d * 0.5]);
    this.add('col', PYR, '#ffd45e', [x, y + 0.25 + w * 0.2 + w * 0.06, z], [w * 0.38, w * 0.13, d * 0.42], [0, Math.PI / 4, 0]);
    for (const e of [-1, 1]) { this.add('col', CONE, '#ffd45e', [x + e * w * 0.5, y + 0.28, z + d * 0.45], [0.09, 0.42, 0.09], [0, 0, -e * 0.55]); }
    this.add('col', SPH, '#ffd45e', [x, y + 0.36 + w * 0.33, z], [0.16, 0.2, 0.16]); this.add('col', CONE, '#f2b83a', [x, y + 0.72 + w * 0.33, z], [0.09, 0.45, 0.09]);
  }
  meshes(mats: Record<string, THREE.Material>) {
    return Object.entries(this.B).map(([k, list]) => { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
      m.castShadow = k !== 'ground' && k !== 'snow'; m.receiveShadow = true; m.frustumCulled = false; return m; });
  }
}

// ---------------- painted cards ----------------
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, s: string, maxW: number, size: number) => { let z = size; g.font = `900 ${z}px ${FONT}`; while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = `900 ${z}px ${FONT}`; } };
const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, lw = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
const shape = (g: CanvasRenderingContext2D, c: string, lw: number) => { g.fillStyle = c; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };

function iconTex(k: 'gps' | 'cam' | 'eye') {
  return card('icon' + k, 384, 384, (g) => {
    dot(g, 192, 192, 176, '#fbf3e0', 14);
    if (k === 'gps') { g.beginPath(); g.moveTo(192, 310); g.bezierCurveTo(90, 210, 96, 80, 192, 80); g.bezierCurveTo(288, 80, 294, 210, 192, 310); shape(g, '#2f7be8', 12); dot(g, 192, 160, 34, '#fbf3e0', 9); }
    else if (k === 'cam') { g.beginPath(); g.rect(84, 136, 216, 144); shape(g, '#3a3a48', 12); g.beginPath(); g.rect(130, 100, 84, 36); shape(g, '#3a3a48', 12); dot(g, 192, 208, 56, '#cfe8f6', 12); dot(g, 192, 208, 28, '#2a2a38'); dot(g, 180, 196, 9, '#fff'); dot(g, 270, 162, 11, '#f2b234'); }
    else { g.beginPath(); g.moveTo(62, 192); g.quadraticCurveTo(192, 66, 322, 192); g.quadraticCurveTo(192, 318, 62, 192); shape(g, '#ffffff', 13); dot(g, 192, 192, 54, '#c8871e', 10); dot(g, 192, 192, 26, INK); dot(g, 176, 176, 11, '#fff');
      fit(g, '!', 60, 80); g.fillStyle = '#c8202a'; g.fillText('!', 192, 74); }
    if (k !== 'eye') { g.lineWidth = 46; g.strokeStyle = INK; g.beginPath(); g.moveTo(86, 86); g.lineTo(298, 298); g.moveTo(298, 86); g.lineTo(86, 298); g.stroke(); g.lineWidth = 30; g.strokeStyle = '#e8232c'; g.stroke(); }
    else { g.lineWidth = 16; g.strokeStyle = '#e8232c'; g.beginPath(); g.arc(192, 192, 160, 0, 7); g.stroke(); }
  });
}
function malaTex(n: number, hi: boolean) {
  return card(`mala${n}${hi}`, 1024, 1024, (g, w) => {
    const c = w / 2, cy = 468, Rr = 390, br = Math.PI * Rr / n * 0.98;
    if (hi) { const gl = g.createRadialGradient(c, cy, 250, c, cy, 510); gl.addColorStop(0, 'rgba(255,220,110,0)'); gl.addColorStop(0.55, 'rgba(255,220,110,.95)'); gl.addColorStop(1, 'rgba(255,210,80,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, w); }
    dot(g, c, cy, 305, '#fbf3e0', 10);
    g.beginPath(); g.arc(c, cy, Rr, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i + 0.5) / n * Math.PI * 2, x = c + Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr, mark = i % 25 === 12;
      dot(g, x, y, br, mark ? '#f2b234' : i % 2 ? '#8a4a22' : '#a35c2c', 4); dot(g, x - br * 0.28, y - br * 0.3, br * 0.26, 'rgba(255,228,190,.9)'); }
    dot(g, c, cy + Rr, 36, '#e8a828', 8); dot(g, c - 10, cy + Rr - 11, 9, '#fff4c8');
    g.beginPath(); g.moveTo(c - 20, cy + Rr + 34); g.lineTo(c + 20, cy + Rr + 34); g.lineTo(c + 56, 1008); g.lineTo(c - 56, 1008); g.closePath(); shape(g, '#d8342a', 8);
    g.lineWidth = 4; g.strokeStyle = 'rgba(36,23,38,.55)'; for (const x of [-20, 0, 20]) { g.beginPath(); g.moveTo(c + x * 0.5, 900); g.lineTo(c + x * 1.9, 1004); g.stroke(); }
    fit(g, String(n), 500, 290); g.fillStyle = hi ? '#c8202a' : INK; g.fillText(String(n), c, cy - 30);
    const lab = n === 108 ? 'AAM MALA' : 'SECRET MALA'; fit(g, lab, 470, 66); g.fillStyle = n === 108 ? '#6a4a3a' : '#8a1f12'; g.fillText(lab, c, cy + 160);
  });
}
const counterTex = (n: number) => card('steps' + n, 512, 256, (g, w, h) => { g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, w - 16, h - 16);
  fit(g, String(n), w - 60, 150); g.fillStyle = n >= 100 ? '#c8202a' : INK; g.fillText(String(n), w / 2, 108); fit(g, n >= 100 ? '= 1 DAANA' : 'KADAM', w - 60, 52); g.fillStyle = '#6a4a3a'; g.fillText(n >= 100 ? '= 1 DAANA' : 'KADAM', w / 2, 208); });
const beadTex = (gold: boolean) => card('bead' + gold, 256, 256, (g) => { dot(g, 128, 128, 116, gold ? '#e8a828' : '#8a4a22', 12); g.save(); g.beginPath(); g.arc(128, 128, 110, 0, 7); g.clip(); dot(g, 150, 156, 100, gold ? 'rgba(150,80,10,.35)' : 'rgba(50,16,4,.4)'); dot(g, 112, 108, 82, gold ? '#f6c450' : '#a86030');
  g.lineWidth = 5; g.strokeStyle = 'rgba(40,14,4,.4)'; for (const r of [40, 64]) { g.beginPath(); g.arc(128, 128, r, 0.4, 2.2); g.stroke(); } g.restore(); dot(g, 84, 80, 24, 'rgba(255,236,200,.9)'); });
const handCard = () => card('hand', 512, 512, (g) => {
  // maroon sleeve + cartoon dark hand with a pushing thumb (same ball hands as the cast)
  g.beginPath(); g.moveTo(512, 300); g.lineTo(300, 260); g.lineTo(286, 382); g.lineTo(512, 500); g.closePath(); shape(g, '#8e2438', 12);
  g.beginPath(); g.moveTo(330, 264); g.lineTo(306, 394); g.lineWidth = 30; g.strokeStyle = '#e8902c'; g.stroke();
  dot(g, 236, 318, 102, '#3a2a2c', 14); g.beginPath(); g.moveTo(216, 262); g.quadraticCurveTo(122, 206, 66, 214); g.quadraticCurveTo(30, 232, 62, 262); g.quadraticCurveTo(130, 270, 176, 318); g.closePath(); shape(g, '#3a2a2c', 12);
  dot(g, 270, 286, 26, 'rgba(255,255,255,.14)');
});
const gpin = () => card('gpin', 256, 320, (g) => { g.beginPath(); g.moveTo(128, 306); g.bezierCurveTo(20, 188, 14, 14, 128, 14); g.bezierCurveTo(242, 14, 236, 188, 128, 306); shape(g, '#e8362c', 14); dot(g, 128, 112, 44, '#fbf3e0', 10); });
const subTex = () => card('sub', 768, 240, (g, w, h) => { g.beginPath(); g.moveTo(120, 14); g.arcTo(w - 14, 14, w - 14, h - 14, 100); g.arcTo(w - 14, h - 14, 14, h - 14, 100); g.arcTo(14, h - 14, 14, 14, 100); g.arcTo(14, 14, w - 14, 14, 100); g.closePath(); shape(g, '#e8232c', 16);
  fit(g, 'SUBSCRIBE', 500, 96); g.fillStyle = '#fff'; g.fillText('SUBSCRIBE', w / 2 + 62, h / 2 + 6);
  g.beginPath(); g.moveTo(68, 158); g.quadraticCurveTo(92, 144, 90, 108); g.quadraticCurveTo(92, 62, 126, 62); g.quadraticCurveTo(160, 62, 162, 108); g.quadraticCurveTo(160, 144, 184, 158); g.closePath(); shape(g, '#ffd23a', 8); dot(g, 126, 176, 16, '#ffd23a', 7); });
const boardTex = (t: string, key: string) => card('board' + key, 1024, 256, (g, w, h) => { g.fillStyle = '#8a5a32'; g.fillRect(0, 0, w, h); const rnd = R(7); for (let y = 0; y < h; y += 7) { g.fillStyle = `rgba(40,16,4,${rnd() * 0.2})`; g.fillRect(0, y, w, 3); }
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14); fit(g, t, w - 90, 100); g.fillStyle = '#fbf3e0'; g.fillText(t, w / 2, h / 2 + 6); });
const crateTex = () => card('crate', 256, 256, (g, w, h) => { g.fillStyle = '#c79a5c'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#8a5a32'; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); fit(g, '1865', 200, 84); g.fillStyle = '#7a1612'; g.fillText('1865', 0, -14); fit(g, 'SURVEY OF INDIA', 190, 26); g.fillText('SURVEY OF INDIA', 0, 52); g.restore(); });
const canvasTex = () => card('tentcanvas', 1024, 512, (g, w, h) => { g.fillStyle = '#b9a773'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 128) { const gr = g.createLinearGradient(x, 0, x + 128, 0); gr.addColorStop(0, 'rgba(70,56,20,.4)'); gr.addColorStop(0.45, 'rgba(255,244,200,.22)'); gr.addColorStop(1, 'rgba(70,56,20,.4)'); g.fillStyle = gr; g.fillRect(x, 0, 128, h); g.setLineDash([9, 9]); g.lineWidth = 3; g.strokeStyle = 'rgba(70,50,20,.6)'; g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 6, h); g.stroke(); g.setLineDash([]); } });
const clothTex = () => card('cloth', 1024, 512, (g, w, h) => { g.fillStyle = '#5a2430'; g.fillRect(0, 0, w, h); const rnd = R(9); for (let i = 0; i < 1800; i++) dot(g, rnd() * w, rnd() * h, rnd() * 3, `rgba(255,200,140,${rnd() * 0.08})`);
  g.strokeStyle = 'rgba(232,184,74,.09)'; g.lineWidth = 4; for (let x = 64; x < w; x += 128) for (let y = 64; y < h; y += 128) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - 44, y); g.lineTo(x, y - 44); g.lineTo(x + 44, y); g.lineTo(x, y + 44); g.closePath(); g.stroke(); } });
const dirtTex = () => { const t = card('dirt', 512, 512, (g, w, h) => { g.fillStyle = '#f4efe8'; g.fillRect(0, 0, w, h); const rnd = R(17);
  const blot = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); } };
  for (let i = 0; i < 46; i++) blot(rnd() * w, rnd() * h, 26 + rnd() * 70, 14 + rnd() * 34, rnd() < 0.5 ? 'rgba(150,110,70,.10)' : 'rgba(255,255,255,.22)');
  for (let i = 0; i < 1400; i++) blot(rnd() * w, rnd() * h, 1 + rnd() * 3.2, 0.8 + rnd() * 2.2, rnd() < 0.7 ? 'rgba(90,62,40,.22)' : 'rgba(255,250,235,.6)'); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const skyTex = (tod: string) => card('sky' + tod, 2048, 1024, (g, w, h) => {
  const stops: [number, string][] = tod === 'golden' ? (LOOK_SKY.golden.stops) : tod === 'slate' ? [[0, '#34487e'], [0.5, '#6478a8'], [0.75, '#9aabcc'], [0.86, '#c4cde0'], [1, '#aab4cc']] : [[0, '#2f6fd0'], [0.45, '#5f9ae2'], [0.68, '#a9cdf0'], [0.8, '#e2eefa'], [1, '#f4e2c8']];
  const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const rnd = R(5); for (let i = 0; i < 30; i++) { const x = rnd() * w, y = 330 + rnd() * 330, s = 0.5 + rnd() * 1.1; g.fillStyle = tod === 'golden' ? 'rgba(255,214,186,.85)' : tod === 'slate' ? 'rgba(214,222,240,.7)' : 'rgba(255,255,255,.92)';
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + k * 34 * s, y - Math.sin(k / 5 * Math.PI) * 18 * s, 44 * s, 22 * s, 0, 0, 7); g.fill(); } }
});

export type TibetFx = {
  icons?: [number, number, number];                 // GPS, camera, eye pop 0..1
  spies?: number;                                   // eye icon on the Uttarakhand hillside
  seal?: number;                                    // red X seal on the warning board
  compare?: number;                                 // 108 vs 100 cards: highlight of the 100 mala 0..1
  count?: number;                                   // step counter value
  countX?: number;                                  // the walker's x, the counter travels beside him
  slide?: number;                                   // one bead slides 0..1
  hero?: {lift: number; compass: number; needle: number; diary: number};
  km?: number;                                      // 1,900 KM card pop
  route?: number;                                   // dotted route progress 0..1
  gps?: number; pin?: number;                       // parchment -> GPS cross-fade, map pin drop
  sub?: number; press?: number;                     // subscribe badge pop / press
};

export const TibetWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(71);
    // ---- Himalaya: two ranges behind every zone ----
    for (let i = 0, x = -90; x < 215; i++, x += 13) b.peak(x + rnd() * 6, -74 - rnd() * 14, 20 + rnd() * 15, 15 + rnd() * 6, 100 + i, 0.46);
    for (let i = 0, x = -70; x < 185; i++, x += 9.5) b.peak(x + rnd() * 4, -34 - rnd() * 12, 7.5 + rnd() * 7, 7 + rnd() * 4, 300 + i, 0.56);
    // ---- ground: dry earth, snow drifts far away ----
    b.box('#c9a57c', [50, -0.25, 0], [340, 0.5, 190], undefined, 'ground', 4);
    for (let i = 0; i < 150; i++) { const x = -60 + rnd() * 230, z = -12 - rnd() * 24; b.add('col', ROCK, rnd() < 0.45 ? '#f2f4ff' : '#a4908a', [x, 0.1, z], [0.8 + rnd() * 2.4, 0.25 + rnd() * 0.6, 0.8 + rnd() * 1.5], [0, rnd() * 3, 0]); }
    const scatter = (cx: number, seed: number, grass = '#c9a648') => { const r = R(seed); for (let i = 0; i < 26; i++) { const x = cx + (r() - 0.5) * 13, z = r() < 0.6 ? -6 + r() * 4.8 : 4.2 + r() * 2.2; if (z > 3.5 && Math.abs(x - cx) < 1.6) continue; if (i % 2) b.tuft(x, z, 0.22 + r() * 0.2, seed + i, grass); else b.rock(x, z, 0.12 + r() * (z < 0 ? 0.4 : 0.14), seed + i); } };
    // ---- RIDGE: ledge, cairns, flag poles ----
    { const [x] = RIDGE; scatter(x, 11); b.cairn(x - 2.3, -0.9, 1.5, 3); b.cairn(x + 2.1, -1.6, 1.2, 4); b.cairn(x + 3.3, 0.2, 0.8, 5);
      for (const e of [-3.4, 3.4]) b.add('col', CYL, '#8a5a32', [x + e, 1.9, -1.8], [0.07, 3.8, 0.07]);
      for (let i = 0; i < 12; i++) b.rock(x - 6 + i * 1.1, -5.5 - (i % 3), 0.7 + (i % 4) * 0.25, 40 + i, i % 2 ? '#8d8090' : '#a8948a');
      for (let i = 0; i < 16; i++) b.slab('#bfa488', x - 3 + i * 0.4 + Math.sin(i) * 0.1, 0.006, 1.0 + Math.sin(i * 0.7) * 0.25, 0.34, 0.5, Math.sin(i * 2) * 0.6); }
    // ---- BORDER GATE: carved posts + beam, little roof, cliffs, trail ----
    { const {x, z, half, h} = GATE; scatter(x, 23);
      for (const e of [-1, 1]) { b.box('#7a4428', [x + e * half, h / 2, z], [0.3, h, 0.3]); b.box('#c8902c', [x + e * half, 0.5, z], [0.36, 0.1, 0.36]); b.box('#c8902c', [x + e * half, h - 0.45, z], [0.36, 0.1, 0.36]); b.box('#9a8a86', [x + e * half, 0.14, z], [0.56, 0.28, 0.56]); }
      b.box('#8a3a24', [x, h + 0.14, z], [4.9, 0.28, 0.34]); b.box('#c8902c', [x, h + 0.34, z], [5.1, 0.1, 0.4]); b.box('#5a2a20', [x, h + 0.52, z], [5.4, 0.24, 0.62]); b.box('#c8902c', [x, h + 0.69, z], [5.6, 0.08, 0.7]);
      for (let i = -10; i <= 10; i++) b.box(i % 2 ? '#2f6f73' : '#f2b234', [x + i * 0.22, h + 0.14, z + 0.182], [0.12, 0.14, 0.012]);
      for (const e of [-1, 1]) { b.add('col', CONE, '#c8902c', [x + e * 2.72, h + 0.92, z], [0.1, 0.42, 0.1], [0, 0, -e * 0.5]); for (let k = 0; k < 3; k++) b.box('#2a1a18', [x + e * 0.75, h - 0.22, z + 0.02], [0.025, 0.5, 0.025]); }
      for (let i = 0; i < 12; i++) { const e = i < 6 ? -1 : 1, k = i % 6; b.add('col', ROCK, k % 2 ? '#8d7c84' : '#a8928a', [x + e * (4.2 + k * 0.75), 0.9 + (k % 3) * 0.5, -2.4 - (k % 2) * 1.2], [1.2, 1.9 + (k % 3) * 0.7, 1.0], [0.1 * k, k, 0.08 * e]); }
      for (let i = 0; i < 22; i++) for (const e of [-1, 1]) b.slab(i % 2 ? '#bca084' : '#b09274', x + Math.sin(i * 0.8) * 0.3 + e * 0.3 + Math.sin(i * 3 + e) * 0.08, 0.006 + (e > 0 ? 0.002 : 0), 4.6 - i * 0.42, 0.56, 0.36, Math.sin(i + e) * 0.5);
      b.cairn(x - 3.1, 0.6, 1.1, 8); b.cairn(x + 3.0, 1.0, 0.9, 9); b.add('col', CYL, '#8a5a32', [x - 3.6, 1.7, -0.6], [0.06, 3.4, 0.06]); b.add('col', CYL, '#8a5a32', [x + 3.6, 1.7, -0.6], [0.06, 3.4, 0.06]); }
    // ---- STONE TRAIL ----
    { const [x, , z] = TRAIL; scatter(x, 57);
      for (let i = 0; i < 34; i++) { const tx = x - 6.6 + i * 0.4; b.slab(['#c0a98e', '#b29a82', '#cab498'][i % 3], tx, 0.006, z + Math.sin(i * 1.7) * 0.07, 0.36, 0.56 + (i % 3) * 0.1, Math.sin(i) * 0.6); }
      for (let i = 0; i < 40; i++) b.rock(x - 6.5 + i * 0.34, z - 0.55 - (i % 3) * 0.08, 0.07 + (i % 4) * 0.025, 500 + i);
      for (let i = 0; i < 30; i++) b.rock(x - 6 + i * 0.42, z + 0.6 + (i % 2) * 0.1, 0.05 + (i % 3) * 0.02, 560 + i);
      b.cairn(x + 2.4, -0.4, 1.3, 12); b.cairn(x - 2.6, -0.8, 1.0, 13);
      for (let i = 0; i < 20; i++) b.slab('#c8ae90', x - 5 + i * 0.55 + Math.sin(i * 0.9) * 0.9, 0.004, -2 - i * 0.45, 0.8, 0.66, i); }
    // ---- 1865 BRITISH SURVEY TENT ----
    { const [cx] = CAMP;
      b.box('#8a6a44', [cx, 0.006, 0.8], [7.0, 0.008, 4.2]); for (let i = 0; i < 14; i++) b.box('#74563a', [cx - 3.25 + i * 0.5, 0.012, 0.8], [0.025, 0.004, 4.2]);
      for (const e of [-1, 1]) { b.box('#9a8a58', [cx + e * 3.5, 1.6, -0.3], [0.1, 3.2, 2.2]); b.add('col', CYL, '#6a4424', [cx + e * 3.3, 1.75, 0.75], [0.07, 3.5, 0.07]); }
      b.box('#8a7a4a', [cx, 3.55, -0.65], [7.4, 0.1, 1.9], [0.22, 0, 0]); for (let i = -9; i <= 9; i++) b.add('col', CONE, i % 2 ? '#a8443a' : '#d8c890', [cx + i * 0.38, 3.11, 0.27], [0.17, 0.24, 0.05], [Math.PI, 0, 0]);
      const [tx, , tz] = TABLE; b.box('#7a4a2a', [tx, 0.39, tz], [1.5, 0.06, 0.6]); for (const [dx, dz] of [[-0.68, -0.24], [0.68, -0.24], [-0.68, 0.24], [0.68, 0.24]]) b.box('#5a3420', [tx + dx, 0.18, tz + dz], [0.07, 0.36, 0.07]);
      // ledgers, rolled parchment, ink bottle + quill, brass divider
      for (let k = 0; k < 4; k++) { b.box(['#7a2f1c', '#2f4f3a', '#3a3a6a', '#7a5a2a'][k], [tx - 0.55, 0.447 + k * 0.052, tz - 0.06], [0.34, 0.048, 0.24], [0, (k % 3 - 1) * 0.12, 0]); b.box('#f2e3c0', [tx - 0.545, 0.447 + k * 0.052, tz + 0.066], [0.3, 0.028, 0.012], [0, (k % 3 - 1) * 0.12, 0]); }
      b.add('col', CYL, '#efdcaa', [tx - 0.05, 0.467, tz + 0.1], [0.045, 0.52, 0.045], [0, 0.15, Math.PI / 2]); for (const e of [-1, 1]) b.add('col', CYL, '#c0201a', [tx - 0.05 + e * 0.15, 0.467, tz + 0.1 - e * 0.023], [0.048, 0.03, 0.048], [0, 0.15, Math.PI / 2]);
      b.add('col', CYL, '#22264a', [tx + 0.3, 0.47, tz - 0.08], [0.055, 0.095, 0.055]); b.add('col', CYL, '#c8902c', [tx + 0.3, 0.53, tz - 0.08], [0.028, 0.03, 0.028]);
      b.add('col', CONE, '#fbf6ea', [tx + 0.34, 0.63, tz - 0.09], [0.035, 0.22, 0.01], [0, 0, -0.45]); b.add('col', CYL, '#3a2a24', [tx + 0.31, 0.55, tz - 0.085], [0.006, 0.12, 0.006], [0, 0, -0.45]);
      for (const e of [-1, 1]) b.add('col', CYL, '#e3a83a', [tx + 0.14 + e * 0.04, 0.438, tz + 0.2], [0.009, 0.26, 0.009], [Math.PI / 2, 0, e * 0.3]); b.add('col', SPH, '#e3a83a', [tx + 0.14, 0.445, tz + 0.08], [0.024, 0.024, 0.024]);
      const [lx, ly, lz] = LANTERN; b.add('col', CYL, '#3a3a40', [lx, ly - 0.06, lz], [0.085, 0.04, 0.085]); b.add('col', CYL, '#ffd070', [lx, ly + 0.035, lz], [0.06, 0.15, 0.06]); for (let k = 0; k < 4; k++) b.box('#3a3a40', [lx + Math.cos(k * 1.571 + 0.78) * 0.066, ly + 0.035, lz + Math.sin(k * 1.571 + 0.78) * 0.066], [0.012, 0.16, 0.012]);
      b.add('col', CONE, '#3a3a40', [lx, ly + 0.15, lz], [0.085, 0.09, 0.085]); b.add('col', TORUS, '#3a3a40', [lx, ly + 0.23, lz], [0.045, 0.045, 0.045]);
      const [kx, , kz] = CRATE; b.box('#c79a5c', [kx, 0.25, kz], [0.55, 0.5, 0.45]); b.box('#c79a5c', [kx - 0.1, 0.62, kz - 0.05], [0.34, 0.24, 0.3], [0, 0.3, 0]);
      const [ex, ey, ez] = EASEL; for (const e of [-1, 1]) b.box('#6a4424', [ex + e * 0.55, (ey + 0.5) / 2, ez - 0.07], [0.06, ey + 0.55, 0.05], [0, 0, e * 0.08]); b.box('#6a4424', [ex, ey - 0.53, ez], [1.36, 0.05, 0.1]); b.box('#5a3420', [ex, ey, ez - 0.035], [1.36, 1.04, 0.03]);
      for (const e of [-0.95, 0.95]) b.box('#4a3424', [BOARD[0] + e, BOARD[1] + 0.55, BOARD[2]], [0.02, 0.6, 0.02]); }
    // ---- UTTARAKHAND hillside: green terraces, deodar, slate-roof stone houses ----
    { const [x] = UK; scatter(x, 91, '#7fae4a'); b.box('#8fb060', [x, 0.002, -1], [17, 0.004, 15], undefined, 'ground', 4);
      for (let i = 0; i < 16; i++) b.slab('#cdb592', x - 3 + i * 0.4, 0.008, 1.0 + Math.sin(i * 0.6) * 0.2, 0.36, 0.5, Math.sin(i) * 0.6);
      for (let k = 0; k < 3; k++) { b.box(k % 2 ? '#7fa84e' : '#98b864', [x, 0.3 + k * 0.6, -9 - k * 2], [20 - k * 3, 0.6, 2]); b.box('#9a8a80', [x, 0.3 + k * 0.6, -7.96 - k * 2], [20 - k * 3, 0.44, 0.06], undefined, 'stone', 1.5); }
      for (const [dx, z, k] of [[-5.2, -3.2, 1.1], [-4, -5.4, 0.9], [4.6, -4, 1.2], [5.9, -2.2, 0.85], [-6.4, -0.8, 0.8], [3.0, -6.6, 1.0]]) b.pine(x + dx, z, k);
      for (const [dx, w] of [[-2.3, 1.9], [2.4, 1.6]]) { b.box('#d8c8b4', [x + dx, 0.85, -4.6], [w, 1.7, 1.4], undefined, 'stone', 1.2); b.add('col', PYR, '#5a5a72', [x + dx, 2.15, -4.6], [w * 0.86, 0.9, 1.25], [0, Math.PI / 4, 0]); b.box('#5a3420', [x + dx - 0.3, 0.55, -3.88], [0.42, 1.1, 0.03]); b.box('#2c3a4a', [x + dx + 0.4, 1.0, -3.88], [0.38, 0.38, 0.03]); b.box('#c8902c', [x + dx + 0.4, 1.22, -3.875], [0.5, 0.07, 0.05]); } }
    // ---- LHASA: battered white-washed walls, maroon friezes, golden roofs, stone courtyard ----
    { const [x] = LHASA;
      b.box('#cdbfa8', [x, 0.001, -0.6], [18, 0.004, 10], undefined, 'stone', 2.2);
      const block = (cx: number, y0: number, z: number, w: number, h: number, d: number, col: string, rows: number) => {
        b.add('stone', TAPER, col, [cx, y0 + h / 2, z], [w, h, d], [0, 0, 0], 1.6);
        b.box('#7a2432', [cx, y0 + h - 0.16, z], [w * 0.94, 0.3, d * 0.94]); b.box('#f2b83a', [cx, y0 + h + 0.03, z], [w * 0.96, 0.08, d * 0.96]);
        for (let i = -Math.floor(w * 1.2); i <= Math.floor(w * 1.2); i++) b.add('col', SPH, '#ffd45e', [cx + i * 0.36, y0 + h - 0.16, z + d * 0.47 + 0.01], [0.045, 0.045, 0.02]);
        const n = Math.max(2, Math.floor(w / 0.8)), front = z + d * 0.5 + 0.02;
        for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const wx = cx - w * 0.38 + i * (w * 0.76 / (n - 1)), wy = y0 + 0.62 + r * 0.82; if (wy > y0 + h - 0.6) continue; b.box('#2a1c24', [wx, wy, front], [0.26, 0.42, 0.03]); b.box('#f2e2c0', [wx, wy + 0.27, front + 0.02], [0.36, 0.07, 0.07]); b.box('#c8432a', [wx, wy + 0.33, front + 0.02], [0.42, 0.05, 0.07]); }
      };
      block(x, 0, -8.2, 15, 2.6, 2.4, '#f6efe2', 2); block(x - 4.6, 2.6, -8.3, 4.4, 2.2, 2.0, '#f6efe2', 2); block(x + 4.6, 2.6, -8.3, 4.4, 2.2, 2.0, '#f6efe2', 2); block(x, 2.6, -8.1, 5.0, 3.6, 2.2, '#a83c3a', 3);
      b.roof(x, 6.25, -8.1, 4.2, 1.9); b.roof(x - 4.6, 4.85, -8.3, 2.9, 1.6); b.roof(x + 4.6, 4.85, -8.3, 2.9, 1.6);
      // carved doorway, stone steps
      b.box('#c8902c', [x, 1.05, -6.91], [1.9, 2.1, 0.12]); b.box('#5a2a20', [x, 0.95, -6.83], [1.4, 1.9, 0.05]); for (const e of [-1, 1]) { b.box('#7a3a24', [x + e * 0.34, 0.95, -6.795], [0.6, 1.76, 0.02]); b.add('col', SPH, '#ffd45e', [x + e * 0.11, 0.95, -6.77], [0.055, 0.055, 0.03]); }
      for (let i = -4; i <= 4; i++) b.box(i % 2 ? '#2f6f73' : '#f2b234', [x + i * 0.2, 2.18, -6.82], [0.14, 0.16, 0.08]);
      for (let k = 0; k < 3; k++) b.box(k % 2 ? '#bcae9c' : '#cabca8', [x, 0.06 + k * 0.11, -5.9 - k * 0.36], [3.6 - k * 0.5, 0.11, 0.4]);
      for (const e of [-1, 1]) { b.add('stone', TAPER, '#f2eadc', [x + e * 6.6, 1.0, -3.6], [3.2, 2.0, 1.2], [0, 0, 0], 1.6); b.box('#7a2432', [x + e * 6.6, 1.95, -3.6], [3.05, 0.3, 1.16]); b.roof(x + e * 6.6, 2.1, -3.6, 1.9, 1.0); b.add('col', CYL, '#8a5a32', [x + e * 3.1, 1.6, -3.0], [0.05, 3.2, 0.05]); b.add('col', SPH, '#ffd45e', [x + e * 3.1, 3.27, -3.0], [0.09, 0.12, 0.09]); }
      const [ix, , iz] = CENSER; b.add('col', CYL, '#9a6a1e', [ix, 0.1, iz], [0.24, 0.2, 0.24]); b.add('col', CYL, '#c8902c', [ix, 0.34, iz], [0.1, 0.3, 0.1]); b.add('col', SPH, '#e3a83a', [ix, 0.66, iz], [0.3, 0.24, 0.3]); b.add('col', TORUS, '#f2c23a', [ix, 0.74, iz], [0.3, 0.3, 0.3], [Math.PI / 2, 0, 0]); b.add('col', CONE, '#c8902c', [ix, 0.94, iz], [0.2, 0.18, 0.2]); }
    // ---- MAP STUDIO: warm wooden frame + embroidered maroon cloth ----
    { b.box('#5a3424', [176, 0.004, 2.6], [24, 0.008, 6.6]); for (let i = 0; i < 14; i++) b.box('#48281c', [176, 0.01, -0.5 + i * 0.47], [24, 0.003, 0.025]); b.box('#3a1a20', [176, 3, -0.75], [24, 7, 0.1]); b.box('#c8902c', [176, 4.55, -0.6], [24, 0.14, 0.14]); b.box('#c8902c', [176, -0.02, -0.6], [24, 0.14, 0.14]);
      for (const x of [167.4, 172.5, 178.6, 185.4]) b.box('#8a5a32', [x, 2.3, -0.62], [0.16, 4.5, 0.1]); }
    const lt = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const mats: Record<string, THREE.Material> = {col: lt({vertexColors: true}), ground: lt({map: dirtTex(), vertexColors: true}), stone: lt({map: stone_wall_tibet(), vertexColors: true}), snow: lt({map: snow_rock_band(), vertexColors: true, side: THREE.DoubleSide})};
    const meshes: THREE.Object3D[] = b.meshes(mats);
    const q = (t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; meshes.push(m); };
    q(canvasTex(), [CAMP[0], 1.7, -1.24], [7.0, 3.4]);
    q(unmapped_tibet_map(true), [EASEL[0], EASEL[1], EASEL[2] - 0.015], [1.3, 0.98]);
    q(boardTex('TIBET - UNMAPPED', 'um'), [BOARD[0], BOARD[1], BOARD[2]], [2.3, 0.58]);
    q(crateTex(), [CRATE[0], 0.26, CRATE[2] + 0.229], [0.5, 0.45]);
    q(clothTex(), [176, 2.3, -0.69], [24, 4.4]);
    return meshes;
  }, []);
  const sky = useMemo(() => { const g = new THREE.Mesh(new THREE.SphereGeometry(230, 48, 24), new THREE.MeshBasicMaterial({side: THREE.BackSide, fog: false, toneMapped: false})); g.position.set(50, -20, 0); return g; }, []);
  const k = tod === 'golden' || tod === 'slate' ? tod : 'day';
  (sky.material as THREE.MeshBasicMaterial).map = skyTex(k);
  return <group><primitive object={sky} />{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- animated props ----------------
const MAT = new Map<string, THREE.Material>();
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const gold = (c: string) => { let m = MAT.get('g' + c); if (!m) { m = lookToon({color: c, emissive: new THREE.Color(c).multiplyScalar(0.22), side: THREE.DoubleSide}, 1.5); MAT.set('g' + c, m); } return m; };
/** painted card: unlit, so hero graphics stay the brightest things in frame */
const um = (t: THREE.Texture, key: string) => { let m = MAT.get(key) as THREE.MeshBasicMaterial | undefined; if (!m) { m = new THREE.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, toneMapped: false, color: '#f2f0ea'}); MAT.set(key, m); } return m; };
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3; sc?: number; order?: number}> = ({m, p, s, r = [0, 0, 0], sc = 1, order = 0}) => sc <= 0.001 ? null : <mesh geometry={PLANE} material={m} position={p} rotation={r} scale={[s[0] * sc, s[1] * sc, 1]} renderOrder={order} />;
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; s?: V3 | number; r?: V3}> = ({g, m, p = [0, 0, 0], s = 1, r = [0, 0, 0]}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;

const flagMat = (i: number) => { let m = MAT.get('flag' + i); if (!m) { const t = prayer_flags_strip().clone(); t.needsUpdate = true; t.repeat.set(0.19, 0.94); t.offset.set(i * 0.2 + 0.005, 0.03); m = lookToon({map: t, side: THREE.DoubleSide}); MAT.set('flag' + i, m); } return m; };
/** a sagging string of five-colour prayer flags that sways in the wind */
const Flags: React.FC<{a: V3; b: V3; n: number; f: number; sag?: number; k?: number}> = ({a, b, n, f, sag = 0.35, k = 1}) => (<>
  {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * sag, z = a[2] + (b[2] - a[2]) * u, w = Math.sin(f * 0.14 + i * 0.9);
    return <group key={i} position={[x, y, z]} rotation={[0.22 * w, 0.18 * Math.sin(f * 0.09 + i), 0.06 * w]}>
      <mesh geometry={PLANE} material={flagMat(i % 5)} position={[0, -0.13 * k, 0]} scale={[0.19 * k, 0.24 * k, 1]} /><mesh geometry={BOX} material={cm('#3a2a24')} scale={[Math.abs(b[0] - a[0]) / n * 1.02, 0.012, 0.012]} /></group>; })}
</>);
const Smoke: React.FC<{p: V3; f: number}> = ({p, f}) => {
  const mats = useMemo(() => Array.from({length: 9}, () => new THREE.MeshBasicMaterial({color: '#f4eee8', transparent: true, opacity: 0.3, depthWrite: false})), []);
  return <>{mats.map((m, i) => { const u = ((f / 75) + i / 9) % 1; m.opacity = 0.34 * Math.sin(Math.PI * u); return <mesh key={i} geometry={SPH} material={m} position={[p[0] + Math.sin(u * 7 + i) * 0.12 * u, p[1] + u * 1.25, p[2]]} scale={0.035 + u * 0.11} />; })}</>;
};
const Banner: React.FC<{p: V3; c: string; f: number; i: number}> = ({p, c, f, i}) => (<group position={p} rotation={[0.04 * Math.sin(f * 0.11 + i), 0.2 * Math.sin(f * 0.07 + i * 2), 0]}>
  <M g={BOX} m={cm(c)} p={[0, -0.85, 0]} s={[0.34, 1.7, 0.012]} />{[0.15, 0.55, 0.95, 1.35].map((y) => <M key={y} g={BOX} m={cm('#f2e3c0')} p={[0, -y, 0.012]} s={[0.22, 0.07, 0.008]} />)}<M g={BOX} m={cm('#c8902c')} p={[0, -1.74, 0]} s={[0.4, 0.06, 0.02]} /></group>);

/** the hero prayer wheel: turned brass drum, wooden handle in a monk's hand, swinging weighted chain; the lid unscrews and the drum
 *  opens in cut-away to reveal a brass compass and a rolled secret diary */
const HeroWheel: React.FC<{h: NonNullable<TibetFx['hero']>; f: number}> = ({h, f}) => {
  const geo = useMemo(() => ({body: new THREE.CylinderGeometry(0.25, 0.25, 0.4, 48, 1, true), cut: new THREE.CylinderGeometry(0.25, 0.25, 0.4, 48, 1, true, Math.PI * 0.34, Math.PI * 1.32)}), []);
  const open = h.lift > 0.02, spin = f * (open ? 0.05 : 0.16), L = cl(h.lift);
  const needle = h.needle;
  const dk = cl(h.diary), ck = cl(h.compass);
  return (<group position={HERO}>
    {/* handle, grip rings, the monk's hand and robe sleeve */}
    <M g={CYL} m={cm('#5a3018')} p={[0, -0.3, 0]} s={[0.055, 0.56, 0.055]} />
    {[-0.55, -0.46, -0.12, -0.06].map((y) => <M key={y} g={CYL} m={gold('#d8982c')} p={[0, y, 0]} s={[0.072, 0.028, 0.072]} />)}
    <M g={SPH} m={cm('#3a2a2c')} p={[0, -0.3, 0.02]} s={[0.125, 0.11, 0.12]} />
    {[-0.36, -0.3, -0.24].map((y) => <M key={y} g={SPH} m={cm('#4a3638')} p={[0.055, y, 0.115]} s={[0.07, 0.03, 0.04]} />)}
    <M g={CYL} m={cm('#e8902c')} p={[-0.17, -0.37, 0]} s={[0.092, 0.1, 0.092]} r={[0, 0, -1.15]} />
    <M g={CYL} m={cm('#8e2438')} p={[-0.52, -0.53, 0]} s={[0.12, 0.66, 0.12]} r={[0, 0, -1.15]} />
    {/* drum */}
    <group position={[0, 0.2, 0]}>
      {open ? <><mesh geometry={geo.cut} material={gold('#e3a83a')} castShadow /><mesh geometry={geo.cut} material={cm('#5a2c12')} scale={[0.95, 0.99, 0.95]} /></> : <mesh geometry={geo.body} material={gold('#e3a83a')} castShadow />}
      {[-0.2, -0.13, 0.13, 0.2].map((y) => <M key={y} g={TORUS} m={gold('#c8871e')} p={[0, y, 0]} s={[0.255, 0.255, 0.25]} r={[Math.PI / 2, 0, 0]} />)}
      {Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2 + spin, inGap = open && Math.cos(a) > 0.45; return inGap ? null : <group key={i} position={[Math.sin(a) * 0.253, 0, Math.cos(a) * 0.253]} rotation={[0, a, 0]}>
        <M g={BOX} m={gold('#9a5a14')} p={[0, 0.025, 0]} s={[0.034, 0.11, 0.012]} /><M g={SPH} m={gold('#ffd45e')} p={[0, -0.065, 0]} s={0.019} /></group>; })}
      <M g={CYL} m={gold('#c8871e')} p={[0, -0.215, 0]} s={[0.27, 0.035, 0.27]} />
    </group>
    {/* swinging weighted chain */}
    {!open && Array.from({length: 7}, (_, i) => { const u = (i + 1) / 7, a = spin * 1.1; return <M key={i} g={SPH} m={i === 6 ? gold('#c8202a') : gold('#d8a040')} p={[Math.sin(a) * (0.25 + 0.2 * u), 0.2 - 0.05 * u * u, Math.cos(a) * (0.25 + 0.2 * u)]} s={i === 6 ? 0.055 : 0.02} />; })}
    {/* lid: unscrews, lifts and tips aside */}
    <group position={[0.46 * L * L, 0.42 + 0.34 * Math.sin(L * Math.PI / 2), 0]} rotation={[0, L * 7, -0.55 * L]} scale={1 - 0.3 * L}>
      <M g={CYL} m={gold('#c8871e')} p={[0, 0, 0]} s={[0.28, 0.06, 0.28]} /><M g={CONE} m={gold('#f0c252')} p={[0, 0.11, 0]} s={[0.24, 0.17, 0.24]} />
      {Array.from({length: 8}, (_, i) => <M key={i} g={BOX} m={gold('#9a5a14')} p={[Math.sin(i * 0.785) * 0.13, 0.11, Math.cos(i * 0.785) * 0.13]} s={[0.018, 0.1, 0.008]} r={[-0.9, i * 0.785, 0]} />)}
      <M g={SPH} m={gold('#c8202a')} p={[0, 0.23, 0]} s={0.055} /><M g={CONE} m={gold('#ffd45e')} p={[0, 0.31, 0]} s={[0.03, 0.1, 0.03]} />
    </group>
    {/* compass rising out of the drum */}
    {ck > 0 && <group position={[0, 0.3 + 1.02 * (1 - Math.pow(1 - ck, 3)), 0.06]} scale={0.35 + 0.65 * pop(ck)}>
      <M g={CYL} m={gold('#c8871e')} p={[0, 0, -0.035]} s={[0.29, 0.06, 0.29]} r={[Math.PI / 2, 0, 0]} />
      <Q m={um(compass_dial(), 'dial')} p={[0, 0, 0.002]} s={[0.55, 0.55]} />
      <M g={TORUS} m={gold('#f0c252')} p={[0, 0, 0.012]} s={[0.268, 0.268, 0.2]} />
      <group position={[0, 0, 0.03]} rotation={[0, 0, needle]}>
        <M g={PYR} m={gold('#e01c16')} p={[0, 0.09, 0]} s={[0.04, 0.18, 0.015]} /><M g={PYR} m={cm('#3a4468')} p={[0, -0.09, 0]} s={[0.04, 0.18, 0.015]} r={[0, 0, Math.PI]} />
      </group>
      <M g={SPH} m={gold('#f0c252')} p={[0, 0, 0.05]} s={0.028} />
    </group>}
    {/* rolled diary unrolling */}
    {dk > 0 && <group position={[0, 0.3 + 0.47 * pop(cl(dk * 2.5)), 0.34]} rotation={[0, 0, 0.04]}>
      {(() => { const w = 0.1 + 0.76 * cl((dk - 0.15) / 0.85), t = secret_diary_page(1); const key = 'diary' + Math.round(w * 40);
        let m = MAT.get(key) as THREE.MeshBasicMaterial | undefined; if (!m) { const tx = t.clone(); tx.needsUpdate = true; tx.repeat.set(w / 0.86, 1); m = new THREE.MeshBasicMaterial({map: tx, side: THREE.DoubleSide, toneMapped: false, color: '#f2efe6'}); MAT.set(key, m); }
        return <><Q m={m} p={[0, 0, 0]} s={[w, 0.5]} /><M g={CYL} m={cm('#d8bc80')} p={[w / 2 + 0.03, 0, 0.012]} s={[0.045, 0.54, 0.045]} /><M g={CYL} m={cm('#7a3b22')} p={[-w / 2 - 0.015, 0, 0.005]} s={[0.022, 0.58, 0.022]} /></>; })()}
    </group>}
  </group>);
};

export const TibetProps: React.FC<{fx: TibetFx; f: number}> = ({fx, f}) => {
  const bob = (i: number) => 0.035 * Math.sin(f * 0.11 + i * 2);
  const [rx] = RIDGE, [gx] = [GATE.x];
  return (<>
    {/* prayer flags + banners */}
    <Flags a={[rx - 3.4, 3.7, -1.8]} b={[rx + 3.4, 3.7, -1.8]} n={26} f={f} sag={0.55} />
    <Flags a={[gx - 3.6, 3.4, -0.6]} b={[gx - 2.15, 3.0, -0.45]} n={6} f={f} sag={0.15} /><Flags a={[gx + 2.15, 3.0, -0.45]} b={[gx + 3.6, 3.4, -0.6]} n={6} f={f} sag={0.15} />
    <Flags a={[TRAIL[0] - 6, 3.0, -2.6]} b={[TRAIL[0] + 6, 3.6, -2.6]} n={40} f={f} sag={0.7} />
    <Flags a={[UK[0] - 5.2, 3.2, -3]} b={[UK[0] + 4.6, 3.6, -3.8]} n={30} f={f} sag={0.6} />
    <Flags a={[HERO[0] - 3.5, 3.4, -2.2]} b={[HERO[0] + 3.5, 2.9, -2.2]} n={26} f={f} sag={0.5} />
    <Flags a={[LHASA[0] - 3.1, 3.2, -3.0]} b={[LHASA[0] + 3.1, 3.2, -3.0]} n={24} f={f} sag={0.4} />
    {[-5.6, -2.5, 2.5, 5.6].map((dx, i) => <Banner key={i} p={[LHASA[0] + dx, 2.5, -6.2]} c={['#8e2438', '#e8902c', '#2f6f73', '#8e2438'][i]} f={f} i={i} />)}
    <Smoke p={[CENSER[0], 1.0, CENSER[2]]} f={f} />
    {/* warning board on the gate */}
    <M g={BOX} m={cm('#5a3420')} p={[SIGN[0], SIGN[1], SIGN[2] - 0.035]} s={[2.36, 1.2, 0.04]} />
    <Q m={um(tibet_warning_sign((fx.seal ?? 0) > 0), 'sign' + ((fx.seal ?? 0) > 0))} p={[SIGN[0], SIGN[1], SIGN[2]]} s={[2.3, 1.15]} />
    {/* hook icons */}
    {(fx.icons ?? [0, 0, 0]).map((k, i) => k > 0 ? <Q key={i} m={um(iconTex((['gps', 'cam', 'eye'] as const)[i]), 'icon' + i)} p={[ICONS[i][0], ICONS[i][1] + bob(i), ICONS[i][2]]} s={[0.84, 0.84]} sc={pop(k)} r={[0, 0, 0.3 * (1 - cl(k))]} order={5} /> : null)}
    {(fx.spies ?? 0) > 0 && <Q m={um(iconTex('eye'), 'icon2')} p={[UK[0] + 0.62, 2.2 + bob(2), UK[2]]} s={[0.66, 0.66]} sc={pop(fx.spies!)} order={5} />}
    {/* 108 vs 100 */}
    {fx.compare !== undefined && <>
      <Q m={um(malaTex(108, false), 'm108')} p={MALA108} s={[1.3, 1.3]} sc={1 - 0.1 * cl(fx.compare)} />
      <Q m={um(malaTex(100, fx.compare > 0.5), 'm100' + (fx.compare > 0.5))} p={MALA100} s={[1.3, 1.3]} sc={1 + 0.1 * pop(fx.compare)} order={2} />
    </>}
    {/* step counter over the walking feet */}
    {fx.count !== undefined && <Q m={um(counterTex(fx.count), 'cnt' + fx.count)} p={[(fx.countX ?? TRAIL[0]) + 0.35, 0.66, TRAIL[2] + 0.25]} s={[0.36, 0.18]} />}
    {/* one-bead slide insert */}
    {fx.slide !== undefined && (() => { const k = cl(fx.slide), e = k * k * (3 - 2 * k), x0 = SLIDE[0], y0 = SLIDE[1];
      const at = (y: number): V3 => [x0 + 0.1 * y * y - 0.1, y0 + y, 0];
      const ys = [1.0, 0.76, 0.52, -0.42, -0.66, -0.9], moving = 0.28 - 0.46 * e;
      return <group>
        {Array.from({length: 44}, (_, i) => <M key={i} g={CYL} m={cm('#c8202a')} p={[at(-1.2 + i * 0.056)[0], at(-1.2 + i * 0.056)[1], -0.02]} s={[0.014, 0.06, 0.014]} r={[0, 0, -0.2 * (-1.2 + i * 0.056)]} />)}
        {ys.map((y, i) => <Q key={i} m={um(beadTex(false), 'bead')} p={at(y)} s={[0.245, 0.245]} />)}
        <Q m={um(beadTex(true), 'beadg')} p={[at(moving)[0], at(moving)[1], 0.012]} s={[0.26, 0.26]} order={3} />
        <Q m={um(handCard(), 'handc')} p={[at(moving)[0] + 0.42, at(moving)[1] - 0.1, 0.06]} s={[0.92, 0.92]} order={4} />
      </group>; })()}
    {fx.hero && <HeroWheel h={fx.hero} f={f} />}
    {(fx.km ?? 0) > 0 && <Q m={um(milestone_1900(), 'km')} p={[KM_CARD[0], KM_CARD[1] + bob(1), KM_CARD[2]]} s={[1.5, 0.75]} sc={pop(fx.km!)} order={5} />}
    {/* parchment map -> GPS view */}
    {fx.route !== undefined && <>
      <M g={BOX} m={cm('#7a4a2a')} p={[MAP[0], MAP[1], -0.06]} s={[MAP_W + 0.14, MAP_H + 0.14, 0.05]} />
      {[-1, 1].map((e) => <M key={e} g={CYL} m={cm('#8a5a32')} p={[MAP[0], MAP[1] + e * (MAP_H / 2 + 0.07), -0.02]} s={[0.08, MAP_W + 0.34, 0.08]} r={[0, 0, Math.PI / 2]} />)}
      <Q m={um(mapped_tibet_lhasa(fx.route), 'route' + Math.round(fx.route * 48))} p={[MAP[0], MAP[1], 0]} s={[MAP_W, MAP_H]} />
      {(fx.gps ?? 0) > 0 && (() => { const m = um(gps_pin_card(), 'gpsfade') as THREE.MeshBasicMaterial; m.opacity = cl(fx.gps!); return <Q m={m} p={[MAP[0], MAP[1], 0.012]} s={[MAP_W, MAP_H]} order={3} />; })()}
      {(fx.pin ?? 0) > 0 && (() => { const k = cl(fx.pin!), drop = Math.pow(1 - cl(k * 1.6), 2) * 1.1; return <Q m={um(gpin(), 'gpin')} p={[MAP[0], MAP[1] + 0.086 + 0.27 + drop, 0.03]} s={[0.42, 0.53]} sc={0.7 + 0.3 * pop(k)} order={6} />; })()}
    </>}
    {(fx.sub ?? 0) > 0 && <Q m={um(subTex(), 'sub')} p={SUB_BADGE} s={[1.15, 0.36]} sc={pop(fx.sub!) * (1 - 0.14 * Math.sin(Math.PI * cl(fx.press ?? 0)))} order={6} />}
  </>);
};
