// Everything that isn't a cat. Colours come from the photos of the flat.
import { T } from './levels.js';
import { burnerState } from './sim.js';

const TAU = Math.PI * 2;
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
export const THEMES = {
  living: { wall: '#dcc9a3', wall2: '#cfb98f', trim: '#f4eddf', tile: '#bd8a69', tile2: '#d6ad8b', vein: '#8f5f47', water: '#5fa4c4' },
  kitchen: { wall: '#e9ebe7', wall2: '#d3d8d5', trim: '#f8f8f4', tile: '#b98a6c', tile2: '#d2ab8d', vein: '#8b604b', water: '#79bcd0' },
  roofs: { wall: '#c9735a', wall2: '#a95a47', trim: '#e9cdb0', tile: '#b9573d', tile2: '#d97a55', vein: '#8b3b2b' },
};

function box(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function disc(c, x, y, r, fill, ry = r) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); }

// ---------- backdrop ----------
export function backdrop(c, L, cam, W, H, t) {
  const th = THEMES[L.theme];
  if (L.theme === 'roofs') return dusk(c, cam, W, H, t);
  c.fillStyle = th.wall; c.fillRect(0, 0, W, H);
  c.save(); c.translate(-cam.x, -cam.y);
  const x0 = Math.floor(cam.x / T) * T, x1 = cam.x + W;
  c.strokeStyle = th.wall2; c.lineWidth = 2;
  if (L.theme === 'kitchen') {
    c.globalAlpha = 0.7; c.beginPath();
    for (let x = x0; x < x1; x += T * 1.5 - (x % (T * 1.5))) { c.moveTo(x, cam.y); c.lineTo(x, 0); }
    for (let y = -T * 1.5; y > cam.y; y -= T * 1.5) { c.moveTo(cam.x, y); c.lineTo(x1, y); }
    c.stroke(); c.globalAlpha = 1;
  } else {
    c.fillStyle = th.wall2; c.globalAlpha = 0.35;
    for (let x = x0; x < x1; x += T) if ((x / T) % 4 === 0) c.fillRect(x, cam.y, T * 2, H + 600);
    c.globalAlpha = 1;
  }
  c.fillStyle = th.trim; c.fillRect(cam.x, -16, W, 16);
  c.fillStyle = th.wall2; c.fillRect(cam.x, -18, W, 2);
  c.restore();
}

function dusk(c, cam, W, H, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#6f7fb0'); g.addColorStop(0.45, '#e3a6a0'); g.addColorStop(0.8, '#ffd9a0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  disc(c, W * 0.72 - cam.x * 0.02, H * 0.52, 90, 'rgba(255,240,200,.35)'); disc(c, W * 0.72 - cam.x * 0.02, H * 0.52, 52, '#fff0c4');
  for (const [par, col, lit, base, seed] of [[0.12, '#c98f98', '#e8b9a4', 250, 3], [0.28, '#a86f80', '#ffdf9a', 180, 40]]) {
    const off = cam.x * par, w = 120;
    for (let i = Math.floor(off / w) - 1; i * w < off + W; i++) {
      const h = base + hash(i + seed) * 120, x = i * w - off, y = H - h - cam.y * par * 0.4 - 60;
      c.fillStyle = col; c.fillRect(x, y, w - 6, H - y);
      c.fillRect(x + 20 + hash(i) * 50, y - 22, 14, 24);
      c.fillStyle = lit;
      for (let k = 0; k < 9; k++) if (hash(i * 9 + k + seed) > 0.55) c.fillRect(x + 16 + (k % 3) * 32, y + 24 + Math.floor(k / 3) * 42, 14, 20);
    }
  }
}

// ---------- decor behind the action ----------
const DECOR = {
  window(c) {
    box(c, -8, -8, 172, 136, 4, '#f7f4ec'); c.fillStyle = '#a9cbdc'; c.fillRect(2, 2, 152, 116);
    c.fillStyle = '#d99b92'; c.fillRect(2, 52, 60, 66); c.fillRect(96, 34, 58, 84);
    c.fillStyle = '#f3e3da'; c.fillRect(16, 66, 18, 26); c.fillRect(114, 52, 20, 28);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(30, 2); c.lineTo(62, 2); c.lineTo(22, 118); c.lineTo(2, 118); c.lineTo(2, 84); c.fill();
    c.fillStyle = '#f7f4ec'; c.fillRect(74, 0, 8, 120); box(c, -14, 126, 184, 9, 3, '#e6dfcf');
  },
  picture(c) {
    box(c, 0, 0, 92, 72, 3, '#7b5a3c'); c.fillStyle = '#f5ecd8'; c.fillRect(6, 6, 80, 60);
    fish(c, 48, 36, 2.4, '#4a5d78'); // naturally
  },
  plant(c) { // The big sansevieria by the balcony door.
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.16, h = 86 + hash(i + 2) * 46;
      for (const [w, col] of [[8, '#c9c552'], [4.6, '#2f5a3b']]) {
        c.fillStyle = col; c.save(); c.translate(30 + (i - 4) * 4.4, -50); c.rotate(a);
        c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * 1.3, -h * 0.6, 0, -h); c.quadraticCurveTo(w * 1.3, -h * 0.6, w, 0); c.fill(); c.restore();
      }
    }
    c.fillStyle = '#46505c'; c.beginPath(); c.moveTo(-6, -56); c.lineTo(66, -56); c.lineTo(56, 0); c.lineTo(4, 0); c.fill();
    box(c, -9, -60, 78, 9, 4, '#5a6673');
    c.strokeStyle = '#65717e'; c.lineWidth = 2; c.beginPath();
    for (let x = 2; x < 58; x += 14) { c.moveTo(x, -38); c.quadraticCurveTo(x + 7, -26, x + 14, -38); c.moveTo(x, -26); c.quadraticCurveTo(x + 7, -14, x + 14, -26); } c.stroke();
  },
  lamp(c) {
    disc(c, 30, -170, 90, 'rgba(255,236,170,.22)'); c.fillStyle = '#5b4a3c'; c.fillRect(28, -150, 4, 146); box(c, 10, -6, 40, 6, 3, '#5b4a3c');
    c.fillStyle = '#f0b95a'; c.beginPath(); c.moveTo(12, -196); c.lineTo(48, -196); c.lineTo(62, -146); c.lineTo(-2, -146); c.fill();
  },
  bottle(c) { box(c, 0, -58, 20, 58, 5, '#2f4a2c'); c.fillStyle = '#2f4a2c'; c.fillRect(6, -84, 8, 30); c.fillStyle = '#7c2430'; c.fillRect(6, -86, 8, 14); c.fillStyle = '#f0e6d0'; c.fillRect(0, -42, 20, 24); c.fillStyle = '#b23b36'; c.fillRect(3, -34, 14, 4); },
  bread(c) { box(c, 0, -5, 70, 5, 2, '#f4f6f7'); disc(c, 24, -11, 20, '#c98d4c', 8); disc(c, 24, -12, 16, '#f0dcae', 5); disc(c, 50, -10, 14, '#c98d4c', 7); disc(c, 50, -11, 11, '#f0dcae', 4); },
  jug(c) { c.fillStyle = 'rgba(190,220,228,.75)'; c.beginPath(); c.moveTo(4, -48); c.lineTo(30, -48); c.lineTo(36, 0); c.lineTo(0, 0); c.fill(); box(c, 4, -54, 26, 7, 2, '#c7473f'); },
  bins(c) { for (const [y, l] of [[0, '#e8c32f'], [-54, '#3f79b8'], [-108, '#e8c32f']]) { box(c, 0, y - 50, 70, 50, 5, '#24262b'); box(c, -3, y - 54, 76, 11, 4, l); } },
  post(c, d) {
    for (const [x, w] of [[-4, 20], [18, 12]]) {
      c.fillStyle = '#d3b688'; c.fillRect(x, -d.h, w, d.h); c.strokeStyle = '#ac8d60'; c.lineWidth = 1.4; c.beginPath();
      for (let y = -d.h + 4; y < 0; y += 5) { c.moveTo(x, y + 2); c.lineTo(x + w, y); } c.stroke();
    }
    box(c, -66, -10, 144, 10, 4, '#a39b92');
  },
  sofa(c, d) {
    const w = d.w;
    box(c, 0, -112, w, 104, 16, '#8d8078'); box(c, 0, -112, w, 26, 13, '#9b8e86');
    box(c, 6, -52, w - 12, 40, 10, '#a0938a'); c.fillStyle = '#7a6e67'; c.fillRect(14, -14, w - 28, 6);
    box(c, -8, -76, 30, 72, 12, '#83766f'); box(c, w - 22, -76, 30, 72, 12, '#83766f');
    cushion(c, 50, -80, -0.2, '#46536a', '#5f6e88', 'diamond'); cushion(c, w - 58, -80, 0.15, '#46536a', '#5f6e88', 'diamond');
    cushion(c, w / 2, -78, 0.05, '#b98528', '#f3e5c3', 'leaf');
    c.fillStyle = '#d8702f'; c.beginPath(); c.moveTo(w * 0.62, -56); c.lineTo(w * 0.8, -56); c.lineTo(w * 0.82, -18); c.quadraticCurveTo(w * 0.7, -10, w * 0.61, -20); c.fill();
    c.fillStyle = '#c23b32'; c.fillRect(w * 0.62, -56, w * 0.05, 36);
    for (const x of [20, w - 28]) { c.fillStyle = '#5a4334'; c.fillRect(x, -8, 9, 8); }
  },
};
function cushion(c, x, y, rot, fill, mark, kind) {
  c.save(); c.translate(x, y); c.rotate(rot); box(c, -27, -23, 54, 46, 11, fill); c.strokeStyle = mark; c.lineWidth = 1.6; c.beginPath();
  if (kind === 'leaf') for (let i = -2; i <= 2; i++) { c.moveTo(i * 9 - 4, 18); c.quadraticCurveTo(i * 9 + 9, 0, i * 9 - 4, -18); }
  else for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = i * 16, b = j * 13; c.moveTo(a, b - 6); c.lineTo(a + 7, b); c.lineTo(a, b + 6); c.lineTo(a - 7, b); c.closePath(); }
  c.stroke(); c.restore();
}
export function decor(c, d) { c.save(); c.translate(d.x, d.y); DECOR[d.type](c, d); c.restore(); }

export function hint(c, n) {
  const w = 178, h = 26 + n.lines.length * 21;
  c.save(); c.translate(n.x, n.y); c.rotate(-0.015);
  box(c, 3, 4, w, h, 3, 'rgba(60,40,20,.22)'); box(c, 0, 0, w, h, 3, '#fff6cf');
  c.fillStyle = 'rgba(224,150,80,.75)'; c.fillRect(w / 2 - 24, -8, 48, 15);
  c.fillStyle = '#4a3527'; c.font = '600 16px "Trebuchet MS", ui-rounded, sans-serif'; c.textAlign = 'center';
  n.lines.forEach((s, i) => c.fillText(s, w / 2, 30 + i * 21)); c.restore();
}

// ---------- things you stand on ----------
const SOLID = {
  floor(c, s, th, theme) {
    if (theme === 'roofs') {
      c.fillStyle = '#dcb595'; c.fillRect(s.x + 8, s.y + 22, s.w - 16, s.h);
      for (let x = s.x + 34, i = 0; x < s.x + s.w - 60; x += 100, i++) for (let y = s.y + 70; y < s.y + 640; y += 130) {
        box(c, x, y, 46, 70, 3, '#f3e2cc'); c.fillStyle = hash(i + y) > 0.5 ? '#ffd98a' : '#6b7f98'; c.fillRect(x + 5, y + 5, 36, 60); c.fillStyle = '#4f7a5b'; c.fillRect(x - 10, y, 10, 70); c.fillRect(x + 46, y, 10, 70);
      }
      box(c, s.x, s.y, s.w, 26, 5, th.tile);
      for (let x = s.x; x < s.x + s.w - 4; x += 24) { c.fillStyle = th.tile2; c.beginPath(); c.arc(x + 12, s.y + 14, 10, Math.PI, 0); c.lineTo(x + 22, s.y + 26); c.lineTo(x + 2, s.y + 26); c.fill(); }
      c.fillStyle = '#f0a77e'; c.fillRect(s.x + 3, s.y, s.w - 6, 4); return;
    }
    c.fillStyle = th.tile; c.fillRect(s.x, s.y, s.w, s.h);
    for (let x = s.x, i = Math.round(s.x / T); x < s.x + s.w; x += T * 2, i += 2) {
      const w = Math.min(T * 2, s.x + s.w - x);
      c.save(); c.beginPath(); c.rect(x, s.y, w, 200); c.clip();
      for (let k = 0; k < 7; k++) disc(c, x + hash(i * 7 + k) * 96, s.y + 14 + hash(i * 3 + k) * 170, 12 + hash(i + k) * 20, th.tile2, 6 + hash(k) * 8);
      c.strokeStyle = th.vein; c.globalAlpha = 0.55; c.lineWidth = 1.5; c.beginPath();
      for (let k = 0; k < 4; k++) { const a = x + hash(i + k * 5) * 90, b = s.y + 18 + hash(i * 2 + k) * 150; c.moveTo(a, b); c.quadraticCurveTo(a + 14, b - 12, a + 30, b + 4); } c.stroke();
      c.restore(); c.fillStyle = 'rgba(90,55,40,.45)'; c.fillRect(x, s.y, 2, 300);
    }
    c.fillStyle = 'rgba(90,55,40,.45)'; c.fillRect(s.x, s.y + 92, s.w, 2);
    c.fillStyle = '#f0d3b6'; c.fillRect(s.x, s.y, s.w, 5);
  },
  wall(c, s, th) {
    c.fillStyle = th.wall2; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = 'rgba(70,45,30,.14)'; c.fillRect(s.x + s.w - 9, s.y, 9, s.h);
    c.fillStyle = th.trim; c.fillRect(s.x - 5, s.y + s.h - 12, s.w + 10, 12); c.fillRect(s.x, s.y, 5, s.h);
  },
  shelf(c, s) { box(c, s.x, s.y, s.w, 13, 3, '#a8743f'); c.fillStyle = '#c99356'; c.fillRect(s.x + 2, s.y, s.w - 4, 4); c.fillStyle = '#7c532b'; for (const x of [s.x + 12, s.x + s.w - 20]) c.fillRect(x, s.y + 13, 8, 12); },
  cupboard(c, s) { box(c, s.x, s.y, s.w, 86, 4, '#dcc6a0'); c.fillStyle = '#efdfc0'; c.fillRect(s.x, s.y, s.w, 6); c.strokeStyle = '#b89f76'; c.lineWidth = 2; for (let x = s.x + 4; x < s.x + s.w - 20; x += 62) { c.strokeRect(x, s.y + 12, 56, 68); disc(c, x + 48, s.y + 62, 3, '#8e8a84'); } },
  carpet(c, s) { box(c, s.x - 2, s.y, s.w + 4, 15, 6, '#a39b92'); box(c, s.x - 2, s.y, s.w + 4, 6, 4, '#c2bab0'); },
  table(c, s) { const h = -s.y; c.fillStyle = '#80552f'; for (const x of [s.x + 9, s.x + s.w - 17]) c.fillRect(x, s.y + 6, 8, h > 0 ? h - 6 : 0); box(c, s.x, s.y, s.w, 13, 4, '#b07b47'); c.fillStyle = '#d09c63'; c.fillRect(s.x + 3, s.y, s.w - 6, 4); },
  bookcase(c, s) {
    box(c, s.x, s.y, s.w, s.h, 4, '#7d5533'); const n = 4, h = s.h / n;
    for (let r = 0; r < n; r++) {
      c.fillStyle = '#5a3b22'; c.fillRect(s.x + 7, s.y + r * h + 8, s.w - 14, h - 12);
      for (let x = 10, k = r * 9; x < s.w - 20; k++) { const w = 7 + hash(k) * 7, bh = h * (0.5 + hash(k + 5) * 0.28); c.fillStyle = ['#b4483c', '#46536a', '#b98528', '#5b7f5d', '#d8c6a0'][Math.floor(hash(k + 9) * 5)]; c.fillRect(s.x + x, s.y + r * h + h - 4 - bh, w, bh); x += w + 1; }
    }
  },
  wardrobe(c, s) { c.fillStyle = '#7c532b'; for (const x of [s.x + 2, s.x + s.w - 10]) c.fillRect(x, s.y + s.h - 4, 8, s.legs + 4); box(c, s.x, s.y, s.w, s.h, 4, '#a47345'); c.fillStyle = '#c08d58'; c.fillRect(s.x, s.y, s.w, 7); c.strokeStyle = '#7c532b'; c.lineWidth = 2.5; const n = Math.round(s.w / 96); for (let i = 0; i < n; i++) { const w = s.w / n; c.strokeRect(s.x + i * w + 8, s.y + 16, w - 16, s.h - 28); disc(c, s.x + i * w + w - 18, s.y + s.h / 2, 4, '#e2c27a'); } },
  loft(c, s) { // Where the pigeons live.
    c.fillStyle = '#6a5a4c'; for (const x of [s.x + 2, s.x + s.w - 10]) c.fillRect(x, s.y + s.h - 4, 8, s.legs + 4);
    box(c, s.x, s.y, s.w, s.h, 3, '#e8d9c0'); box(c, s.x - 6, s.y, s.w + 12, 14, 3, '#3f7f86');
    for (let x = s.x + 26; x < s.x + s.w - 20; x += 48) { disc(c, x, s.y + 52, 12, '#4a3b33'); c.fillStyle = '#4a3b33'; c.fillRect(x - 12, s.y + 52, 24, 16); box(c, x - 16, s.y + 68, 32, 5, 2, '#b79f7f'); }
  },
  counter(c, s) {
    c.fillStyle = '#d9c19a'; c.fillRect(s.x + 4, s.y + 14, s.w - 8, s.h - 14); c.strokeStyle = '#b1986e'; c.lineWidth = 2;
    for (let x = s.x + 10; x < s.x + s.w - 40; x += 72) { const w = Math.min(66, s.x + s.w - x - 10); c.strokeRect(x, s.y + 24, w, s.h - 40); box(c, x + w / 2 - 14, s.y + 34, 28, 5, 2, '#98948d'); }
    box(c, s.x - 3, s.y, s.w + 6, 17, 3, '#c3ad92');
    for (let i = 0; i < s.w / 5; i++) disc(c, s.x + hash(i + s.x) * s.w, s.y + 4 + hash(i + 50) * 10, 1.9, ['#4a3d38', '#8b6f58', '#ece0cc'][i % 3]);
  },
  fridge(c, s) { box(c, s.x, s.y, s.w, s.h, 8, '#d5dade'); box(c, s.x + 4, s.y + 4, s.w - 8, s.h * 0.34, 6, '#e8ecee'); box(c, s.x + 4, s.y + s.h * 0.34 + 9, s.w - 8, s.h * 0.66 - 15, 6, '#e8ecee'); box(c, s.x + 12, s.y + 34, 6, 30, 3, '#969ea5'); box(c, s.x + 12, s.y + s.h * 0.45, 6, 44, 3, '#969ea5'); disc(c, s.x + 60, s.y + 36, 7, '#d8702f'); c.fillStyle = '#fff6cf'; c.fillRect(s.x + 48, s.y + 108, 28, 24); },
  washer(c, s) { box(c, s.x, s.y, s.w, s.h, 6, '#f1f2f0'); c.fillStyle = '#cfd4d5'; c.fillRect(s.x, s.y + 20, s.w, 2); disc(c, s.x + s.w / 2, s.y + 58, 28, '#b7bec2'); disc(c, s.x + s.w / 2, s.y + 58, 21, '#51697a'); disc(c, s.x + s.w / 2 - 6, s.y + 52, 7, 'rgba(255,255,255,.35)'); disc(c, s.x + s.w - 16, s.y + 11, 5, '#8c969c'); },
  bin(c, s) { box(c, s.x + 3, s.y + 6, s.w - 6, s.h - 6, 6, '#24262b'); box(c, s.x, s.y, s.w, 13, 5, '#e8c32f'); },
  chimney(c, s) { c.fillStyle = '#b06a50'; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = 'rgba(80,35,25,.35)'; for (let y = 0, r = 0; y < s.h; y += 16, r++) { c.fillRect(s.x, s.y + y, s.w, 2); for (let x = r % 2 ? 12 : 26; x < s.w; x += 28) c.fillRect(s.x + x, s.y + y, 2, 16); } box(c, s.x - 5, s.y, s.w + 10, 13, 3, '#d9a184'); },
  awning(c, s) { c.fillStyle = '#6b6f7a'; c.fillRect(s.x + 6, s.y, 4, 30); c.fillRect(s.x + s.w - 10, s.y, 4, 30); for (let x = 0, i = 0; x < s.w; x += 24, i++) { c.fillStyle = i % 2 ? '#fbf1dc' : '#3f7f86'; const w = Math.min(24, s.w - x); c.fillRect(s.x + x, s.y, w, 16); c.beginPath(); c.arc(s.x + x + w / 2, s.y + 16, w / 2, 0, Math.PI); c.fill(); } c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(s.x, s.y, s.w, 3); },
  none() {},
};
export function solid(c, s, theme) { SOLID[s.style](c, s, THEMES[theme], theme); }

export function pit(c, p, theme, t, camY, H) {
  if (theme === 'roofs') return;
  const th = THEMES[theme];
  c.fillStyle = '#6d4a3a'; c.fillRect(p.x, 0, p.w, 700); c.fillStyle = th.water; c.beginPath(); c.moveTo(p.x, 700);
  for (let x = 0; x <= p.w; x += 8) c.lineTo(p.x + x, 26 + Math.sin(x * 0.05 + t * 2.4) * 3); c.lineTo(p.x + p.w, 700); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < p.w / 26; i++) disc(c, p.x + 12 + hash(i + p.x) * (p.w - 24), 27 + Math.sin(i + t * 2) * 3, 3 + hash(i) * 5);
}

// ---------- creatures and objects ----------
const ENT = {
  crate(c, e) { if (!e.on) return; c.fillStyle = '#c4935a'; c.fillRect(0, 0, e.w, e.h); c.strokeStyle = '#8f6433'; c.lineWidth = 2; c.strokeRect(1, 1, e.w - 2, e.h - 2); c.fillStyle = '#e3c08c'; c.fillRect(e.w / 2 - 6, 0, 12, e.h); c.fillStyle = '#8f6433'; c.fillRect(6, e.h - 13, 11, 2); c.fillRect(6, e.h - 9, 8, 2); },
  roomba(c, e, t) { box(c, 0, 2, e.w, e.h - 4, 8, e.on ? '#33363d' : '#777b83'); box(c, 5, 0, e.w - 10, 6, 3, '#5d626c'); disc(c, e.v > 0 ? e.w - 10 : 10, 9, 3.4, e.on ? (Math.sin(t * 9) > 0 ? '#ff5b46' : '#ffb08a') : '#444'); disc(c, 16, e.h - 2, 4, '#1c1d21'); disc(c, e.w - 16, e.h - 2, 4, '#1c1d21'); },
  spray(c, e) { if (!e.on) { c.translate(0, e.h); c.rotate(-Math.PI / 2); c.globalAlpha = 0.55; } else if (e.dir > 0) { c.translate(e.w, 0); c.scale(-1, 1); } box(c, 3, 18, 22, 28, 7, '#4fa3cf'); c.fillStyle = '#bfe4f3'; c.fillRect(6, 29, 16, 12); c.fillStyle = '#e4573d'; c.fillRect(9, 9, 10, 10); box(c, -4, 0, 26, 11, 3, '#e4573d'); c.fillRect(1, 10, 4, 9); if (e.on) { c.fillStyle = '#26303a'; c.fillRect(7, 31, 4, 5); c.fillRect(16, 31, 4, 5); c.fillRect(5, 28, 7, 2); c.fillRect(15, 28, 7, 2); } },
  cucumber(c, e) { box(c, 0, 1, e.w, e.h - 1, 7, '#3f7d3a'); box(c, 5, 3, e.w - 12, 3, 2, '#7db661'); for (let i = 0; i < 6; i++) disc(c, 8 + i * 7, 9 + (i % 2) * 2, 1.2, '#a9d08a'); },
  pigeon(c, e, t) { if (!e.on) return; if (e.dir < 0) { c.translate(e.w, 0); c.scale(-1, 1); } disc(c, 17, 16, 14, '#8590a3', 9); c.fillStyle = '#66718a'; c.beginPath(); c.moveTo(6, 13); c.lineTo(-7, 11); c.lineTo(-5, 19); c.lineTo(7, 20); c.fill(); disc(c, 30, 8, 6.4, '#5f7f7c'); disc(c, 32, 7, 1.7, '#ffb347'); c.fillStyle = '#e9c98a'; c.beginPath(); c.moveTo(35, 7); c.lineTo(42, 10); c.lineTo(35, 11); c.fill(); const f = Math.sin(t * 13) * 15; c.fillStyle = '#a9b3c4'; c.beginPath(); c.moveTo(9, 14); c.lineTo(23, 14); c.lineTo(11, 14 - f); c.fill(); },
  mover(c, e) {
    if (e.look === 'tray') { box(c, 0, 0, e.w, 13, 6, '#c9d0d4'); box(c, 5, 2, e.w - 10, 4, 2, '#f0f3f4'); return; }
    c.strokeStyle = '#6a5a4c'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 4); c.lineTo(e.w / 2, -70); c.lineTo(e.w - 8, 4); c.stroke(); disc(c, e.w / 2, -72, 6, '#55585f');
    c.fillStyle = '#c99a5a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(e.w, 0); c.lineTo(e.w - 10, 34); c.lineTo(10, 34); c.fill(); c.strokeStyle = '#96692f'; c.beginPath(); for (let y = 9; y < 32; y += 8) { c.moveTo(5, y); c.lineTo(e.w - 5, y); } c.stroke(); box(c, -3, -1, e.w + 6, 8, 4, '#e0b679');
  },
  burner(c, e, t) { const st = burnerState(e, t); box(c, -4, e.h - 5, e.w + 8, 7, 3, '#1d1e22'); if (st === 'off') { c.fillStyle = '#4b4d55'; c.fillRect(8, e.h - 5, e.w - 16, 2); return; } c.fillStyle = st === 'on' ? '#ff6a2b' : '#c97a2b'; c.fillRect(6, e.h - 6, e.w - 12, 4); if (st === 'on') for (let x = 10; x < e.w - 6; x += 13) { const h = 17 + Math.sin(t * 17 + x) * 6; c.fillStyle = '#ff7f32'; c.beginPath(); c.moveTo(x - 6, e.h - 5); c.lineTo(x, e.h - 5 - h); c.lineTo(x + 6, e.h - 5); c.fill(); c.fillStyle = '#ffd66b'; c.beginPath(); c.moveTo(x - 3, e.h - 5); c.lineTo(x, e.h - 5 - h * 0.55); c.lineTo(x + 3, e.h - 5); c.fill(); } },
  bed(c, e) { disc(c, e.w / 2, e.h - 7, e.w / 2, e.on ? '#b98528' : '#8c8f98', 9); disc(c, e.w / 2, e.h - 11, e.w / 2 - 9, e.on ? '#f3e5c3' : '#c6c8cd', 5); if (e.on) heart(c, e.w / 2, e.h - 4, 5, '#c23b32'); },
  goal(c, e, t) { const g = c.createLinearGradient(0, -260, 0, 26); g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(1, 'rgba(255,240,170,.75)'); c.fillStyle = g; c.beginPath(); c.moveTo(12, -260); c.lineTo(48, -260); c.lineTo(100, 26); c.lineTo(-40, 26); c.fill(); for (let i = 0; i < 6; i++) disc(c, 30 + Math.sin(i * 2.4 + t) * 36, 10 - ((t * 24 + i * 36) % 190), 2, '#fff8d0'); disc(c, 30, 8, 23, '#96602f', 8); c.fillStyle = '#c23b32'; c.beginPath(); c.moveTo(4, 7); c.lineTo(56, 7); c.lineTo(63, 26); c.lineTo(-3, 26); c.fill(); fish(c, 30, 17, 0.7, '#fff6e2'); },
};
export function entity(c, e, t) { c.save(); c.translate(e.x, e.y); ENT[e.type](c, e, t); c.restore(); }
export function stars(c, e, t) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; disc(c, e.x + e.w / 2 + Math.cos(a) * 18, e.y - 9 + Math.sin(a) * 5, 3, i ? '#fff' : '#ffd66b'); } }
export function heart(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x, y + r * 0.6); c.bezierCurveTo(x - r * 2, y - r * 0.8, x - r * 0.6, y - r * 1.8, x, y - r * 0.6); c.bezierCurveTo(x + r * 0.6, y - r * 1.8, x + r * 2, y - r * 0.8, x, y + r * 0.6); c.fill(); }
export function fish(c, x, y, s, fill) { c.save(); c.translate(x, y); c.scale(s, s); disc(c, 1, 0, 9, fill, 5.6); c.beginPath(); c.moveTo(-6, 0); c.lineTo(-14, -6); c.lineTo(-14, 6); c.fill(); disc(c, 5.5, -1.4, 1.3, '#4a3527'); c.restore(); }
export function treat(c, o, t) { const y = o.y + Math.sin(t * 3 + o.x * 0.02) * 3; fish(c, o.x + 1, y + 2, 1, 'rgba(70,40,20,.35)'); fish(c, o.x, y, 1, '#e8893a'); }
export function can(c, x, y, t, got = true) { c.save(); c.translate(x, y + (t ? Math.sin(t * 2) * 3 : 0)); if (t) disc(c, 0, 0, 26 + Math.sin(t * 4) * 3, 'rgba(255,225,120,.4)'); c.globalAlpha *= got ? 1 : 0.35; box(c, -15, -8, 30, 17, 3, '#d9a62e'); disc(c, 0, -8, 15, '#f7dd8a', 4.5); disc(c, 0, -8, 11, '#d9b04a', 3); fish(c, 1, 3, 0.55, '#fff6e2'); c.restore(); }
export function paw(c, x, y, fill) { disc(c, x, y + 2, 5, fill, 4); for (const [dx, dy] of [[-5, -2], [-1.8, -5], [1.8, -5], [5, -2]]) disc(c, x + dx, y + dy, 1.8, fill, 2.1); }
export { disc, box };
