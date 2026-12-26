// Props gripped in a character's hand (used by BOTH rigs: chars and chars_full). Each texture is painted once per state
// and cached; the key holds every dynamic state (wheel spin phase, mala bead shift, glow).
import * as THREE from 'three';
const INK = '#241726';
export type Item = {k: 'wheel' | 'mala' | 'spear' | 'staff' | 'glass'; ang?: number; n?: number; glow?: boolean; still?: boolean};
export type ItemTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, ItemTex>();
type G = CanvasRenderingContext2D;
function mk(key: string, w: number, h: number, ax: number, ay: number, draw: (g: G) => void): ItemTex {
  let p = cache.get(key); if (p) return p;
  const ppm = 1100, c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  p = {key: 'item:' + key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const ink = (g: G, fill: string, lw = 0.008) => { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
const circ = (g: G, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
const rect = (g: G, x: number, y: number, w: number, h: number) => { g.beginPath(); g.rect(x, y, w, h); };

export function itemTex(it: Item, f: number): ItemTex {
  if (it.k === 'wheel') {
    const ph = it.still ? 0 : Math.floor(f / 2) % 8;
    return mk('wheel' + ph, 0.34, 0.42, 0.17, 0.27, (g) => {
      // handle (the hand covers y = 0), turned grip rings
      rect(g, -0.016, -0.075, 0.032, 0.17); ink(g, '#5a3420');
      for (const y of [-0.055, 0.035, 0.062]) { rect(g, -0.022, y, 0.044, 0.012); ink(g, '#c8902c', 0.005); }
      // weighted chain + bead swinging round
      const a = ph / 8 * Math.PI * 2, bx = Math.cos(a) * 0.125, by = -0.135 + Math.sin(a) * 0.028;
      g.beginPath(); g.moveTo(0.06, -0.15); g.quadraticCurveTo(bx * 0.9, by - 0.015, bx, by); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke();
      // drum
      rect(g, -0.072, -0.215, 0.144, 0.14); ink(g, '#e3a83a');
      g.save(); rect(g, -0.072, -0.215, 0.144, 0.14); g.clip();
      for (let i = -1; i < 7; i++) { const x = -0.072 + ((i + ph / 8) * 0.028); g.fillStyle = 'rgba(122,60,16,.75)'; g.fillRect(x, -0.175, 0.008, 0.06); g.beginPath(); g.arc(x + 0.014, -0.145, 0.006, 0, 7); g.fill(); }
      const sh = g.createLinearGradient(-0.072, 0, 0.072, 0); sh.addColorStop(0, 'rgba(90,40,0,.45)'); sh.addColorStop(0.36, 'rgba(255,245,190,.6)'); sh.addColorStop(0.55, 'rgba(255,245,190,0)'); sh.addColorStop(1, 'rgba(90,40,0,.55)'); g.fillStyle = sh; g.fillRect(-0.08, -0.22, 0.16, 0.16); g.restore();
      for (const y of [-0.228, -0.09]) { rect(g, -0.082, y, 0.164, 0.022); ink(g, '#c8871e', 0.007); }
      g.beginPath(); g.moveTo(-0.055, -0.228); g.quadraticCurveTo(0, -0.268, 0.055, -0.228); g.closePath(); ink(g, '#f0c252', 0.007);
      circ(g, 0, -0.256, 0.015); ink(g, '#c8202a', 0.006);
      circ(g, bx, by, 0.018); ink(g, '#8a2430', 0.006);
    });
  }
  if (it.k === 'mala') {
    const n = (it.n ?? 0) % 6, gl = !!it.glow;
    return mk(`mala${n}${gl}`, 0.34, 0.38, 0.17, 0.05, (g) => {
      if (gl) { const r = g.createRadialGradient(0, 0.12, 0.02, 0, 0.12, 0.17); r.addColorStop(0, 'rgba(255,232,150,.95)'); r.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = r; g.fillRect(-0.17, -0.05, 0.34, 0.34); }
      const N = 26;
      for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + ((i + n * 0.18) / N) * Math.PI * 2, x = Math.cos(a) * 0.082, y = 0.11 + Math.sin(a) * 0.112;
        circ(g, x, y, 0.0145); ink(g, i % 9 === 4 ? '#e8b038' : '#8a4a24', 0.005); circ(g, x - 0.004, y - 0.004, 0.0038); g.fillStyle = 'rgba(255,225,180,.85)'; g.fill(); }
      circ(g, 0, 0.228, 0.022); ink(g, '#f2c23a', 0.006);
      g.beginPath(); g.moveTo(-0.012, 0.247); g.lineTo(0.012, 0.247); g.lineTo(0.03, 0.31); g.lineTo(-0.03, 0.31); g.closePath(); ink(g, '#c8202a', 0.006);
      g.lineWidth = 0.003; g.strokeStyle = 'rgba(36,23,38,.5)'; for (const x of [-0.012, 0, 0.012]) { g.beginPath(); g.moveTo(x * 0.5, 0.262); g.lineTo(x * 1.5, 0.308); g.stroke(); }
    });
  }
  if (it.k === 'spear' || it.k === 'staff') {
    const sp = it.k === 'spear';
    return mk(it.k, 0.16, 1.3, 0.08, 0.76, (g) => {
      rect(g, -0.013, -0.62, 0.026, sp ? 1.11 : 1.11); ink(g, '#7a5030');
      for (const y of [-0.06, 0.05]) { rect(g, -0.019, y, 0.038, 0.016); ink(g, '#c8902c', 0.005); }
      if (sp) { g.beginPath(); g.moveTo(0, -0.75); g.quadraticCurveTo(0.05, -0.66, 0.017, -0.61); g.lineTo(-0.017, -0.61); g.quadraticCurveTo(-0.05, -0.66, 0, -0.75); ink(g, '#cfd6e2');
        for (const x of [-0.045, -0.02, 0.02, 0.045]) { g.beginPath(); g.moveTo(0, -0.605); g.quadraticCurveTo(x, -0.58, x * 1.2, -0.51); g.lineWidth = 0.014; g.strokeStyle = '#c8202a'; g.stroke(); } }
      else { circ(g, 0, -0.63, 0.032); ink(g, '#c8902c'); }
    });
  }
  return mk('glass', 0.2, 0.28, 0.1, 0.08, (g) => {
    rect(g, -0.015, -0.035, 0.03, 0.12); ink(g, '#5a3420');
    circ(g, 0, -0.105, 0.07); ink(g, '#cfe8f6', 0.008); g.lineWidth = 0.016; g.strokeStyle = '#d8a840'; circ(g, 0, -0.105, 0.064); g.stroke();
    g.beginPath(); g.arc(0, -0.105, 0.044, Math.PI * 1.05, Math.PI * 1.5); g.lineWidth = 0.01; g.strokeStyle = '#fff'; g.stroke();
  });
}
