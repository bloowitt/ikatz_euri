// Drawing the house: walls, floors, doors and furniture.
import { T } from './levels.js';
import { CEILING, DOOR_H, DOOR_W } from './house.js';
import * as art from './scenery.js';
import { drawCook } from './pixelcook.js';

const { box, disc } = art, TOP = -CEILING * T;
const rnd = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const poly = (c, fill, ...p) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

export const WALL = { hallway: '#dcdee0', entrance: '#e9dcc4', living: '#e2d2ad', balcony: '#b5684c', toilet: '#6f9f88', kitchen: '#f3f5f3', bedroom: '#f6faf2', bureau: '#f7ecb8' };
const TRIM = { toilet: '#4d7d68', balcony: '#8d4a35' };

const PAPER = {
  hallway(c, w) { rect(c, 0, -2.6 * T, w, 3, '#c9ccd0'); rect(c, 0, -2.6 * T + 3, w, 2.6 * T, '#d2d5d8'); },
  living(c, w) { c.globalAlpha = 0.13; for (let x = 0; x < w; x += T * 4) rect(c, x, TOP, T * 2, -TOP, '#d3c092'); c.globalAlpha = 1; },
  // Beige paper with tall, bare-branched trees and small leaves, in two soft layers.
  entrance(c, w) {
    const layers = once('trees', () => [0, 1].map(layer => {
      const wood = new Path2D(), leaves = new Path2D(); let n = layer * 500;
      const grow = (x, y, a, len, depth) => {
        const bend = (rnd(n++) - 0.5) * 0.5, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
        for (const s of [-1, 1]) { const o = depth * 0.55 * s; wood.moveTo(x + o, y); wood.quadraticCurveTo((x + x1) / 2 + bend * len + o, (y + y1) / 2, x1 + o * 0.7, y1); }
        if (depth <= 2) for (let i = 0; i < 3; i++) { const u = 0.3 + rnd(n++) * 0.7, s = rnd(n++) > 0.5 ? 1 : -1, lx = x + (x1 - x) * u + s * 5, ly = y + (y1 - y) * u; leaves.moveTo(lx + 5, ly); leaves.ellipse(lx, ly, 5.5, 2.6, a + s * 0.8, 0, 7); }
        if (!depth) return;
        grow(x1, y1, a + 0.28 + rnd(n++) * 0.35, len * 0.77, depth - 1); grow(x1, y1, a - 0.28 - rnd(n++) * 0.35, len * 0.77, depth - 1);
      };
      for (let x = layer ? 10 : 90; x < w + 60; x += 172) grow(x, 0, -Math.PI / 2 + (rnd(n++) - 0.5) * 0.1, layer ? 92 : 112, 5);
      return [wood, leaves];
    }));
    [['#dac9aa', '#dccdb0'], ['#b9a07b', '#c7ab7e']].forEach(([a, l], i) => { const [wood, leaves] = layers[1 - i]; c.strokeStyle = a; c.lineWidth = i ? 2 : 2.6; c.stroke(wood); c.fillStyle = l; c.fill(leaves); });
  },
  balcony(c, w) {
    const [tint, mortar] = once('bricks', () => {
      const a = new Path2D(), m = new Path2D();
      for (let y = TOP, r = 0; y < 0; y += 17, r++) { m.rect(0, y, w, 2); for (let x = r % 2 ? -22 : 0, i = 0; x < w; x += 44, i++) { m.rect(Math.max(0, x), y, 2, 17); if (rnd(r * 71 + i) > 0.66) a.rect(Math.max(0, x), y, Math.min(44, w - x), 17); } }
      return [a, m];
    });
    c.fillStyle = '#a55b41'; c.fill(tint); c.fillStyle = '#d3a68f'; c.fill(mortar);
  },
  toilet(c, w) {
    const veins = once('marble', () => {
      const a = new Path2D(), b = new Path2D();
      for (let i = 0; i < 46; i++) { let x = rnd(i) * w, y = TOP + rnd(i + 90) * -TOP; const p = i % 3 ? a : b; p.moveTo(x, y); for (let k = 0; k < 5; k++) { const nx = x + 12 + rnd(i * 7 + k) * 30, ny = y + (rnd(i * 5 + k) - 0.35) * 40; p.quadraticCurveTo(x + 14, y - 8, nx, ny); x = nx; y = ny; } }
      return [a, b];
    });
    for (let i = 0; i < 20; i++) disc(c, rnd(i + 5) * w, TOP + rnd(i + 40) * -TOP, 46 + rnd(i) * 60, i % 2 ? 'rgba(143,190,166,.28)' : 'rgba(60,110,88,.22)', 24 + rnd(i + 3) * 26);
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(214,236,224,.6)'; c.stroke(veins[0]); c.lineWidth = 2.4; c.strokeStyle = 'rgba(50,92,74,.45)'; c.stroke(veins[1]);
    for (let x = T * 3; x < w; x += T * 3) rect(c, x, TOP, 2, -TOP, 'rgba(45,85,68,.5)'); for (const h of [2.9, 5.8]) rect(c, 0, -h * T, w, 2, 'rgba(45,85,68,.5)');
  },
  kitchen(c, w) { for (let i = 0; i < 60; i++) rect(c, Math.floor(rnd(i) * w / T) * T, -Math.ceil(rnd(i + 200) * 8) * T, T, T, i % 2 ? '#fbfcfb' : '#eaeeec'); c.fillStyle = '#d3d9d7'; for (let x = 0; x < w; x += T) c.fillRect(x, TOP, 2, -TOP); for (let y = -T; y > TOP; y -= T) c.fillRect(0, y, w, 2); },
  bedroom(c, w) { for (let x = 0; x < w; x += T * 1.5) rect(c, x, TOP, T * 0.75, -TOP, '#cfe5c6'); },
  bureau(c, w) { rect(c, 0, TOP, w, 20, '#fbf4d2'); },
};

function doorway(c, x, to) { // an open side passage: you can see the next room's wall
  rect(c, x, -DOOR_H * T, T, DOOR_H * T, WALL[to]); rect(c, x, -DOOR_H * T, T, DOOR_H * T, 'rgba(40,28,20,.22)');
}
function hallDoor(c, d, name, wall) {
  const w = DOOR_W * T, h = DOOR_H * T, x = d.x - w / 2, white = wall !== 'toilet';
  if (d.look === 'sliding') { slidingDoor(c, d, h); return nameplate(c, d, h, name); }
  box(c, x - 9, -h - 9, w + 18, h + 9, 3, white ? '#f7f5ef' : '#e8efe9');
  if (!d.shut) { // ajar: the leaf swings into the room, which shows through the gap
    const k = w * 0.5, L = x + k;
    rect(c, x, -h, w, h, WALL[d.to]); rect(c, x, -h, w, h, 'rgba(60,45,35,.22)'); rect(c, x, -15, w, 15, '#b98a68'); rect(c, x, -21, w, 6, '#efeadd');
    poly(c, '#b98c57', x, -h, L, -h + 17, L, -11, x, 0); rect(c, L, -h + 17, 5, h - 28, '#8f6838');
    c.strokeStyle = '#94693a'; c.lineWidth = 3;
    for (const [a, b] of [[0.05, 0.47], [0.54, 0.95]]) { const y = (f, u) => -h + 17 * u + f * (h - 28 * u); c.beginPath(); c.moveTo(x + 11, y(a, 0.15)); c.lineTo(L - 10, y(a, 0.87)); c.lineTo(L - 10, y(b, 0.87)); c.lineTo(x + 11, y(b, 0.15)); c.closePath(); c.stroke(); }
    disc(c, L - 5, -h * 0.47, 4.5, '#d9d4c8');
    return nameplate(c, d, h, name);
  }
  c.save(); if (d.knock > 0) c.translate(Math.sin(d.knock * 70) * 2, 0);
  rect(c, x, -h, w, h, '#c79a63');
  rect(c, x, -h, w, h, 'rgba(255,240,215,.12)'); c.strokeStyle = '#a27743'; c.lineWidth = 3;
  c.strokeRect(x + 16, -h + 18, w - 32, h * 0.42); c.strokeRect(x + 16, -h * 0.47, w - 32, h * 0.4);
  disc(c, x + w - 13, -h * 0.47 + 4, 5, '#d9d4c8'); rect(c, x + w - 27, -h * 0.47 + 2, 15, 4, '#d9d4c8'); c.restore();
  nameplate(c, d, h, name);
}
function nameplate(c, d, h, name) {
  c.font = '700 14px "Trebuchet MS", ui-rounded, sans-serif'; c.textAlign = 'center';
  const tw = c.measureText(name).width + 20; box(c, d.x - tw / 2, -h - 38, tw, 23, 5, '#fffaee'); c.fillStyle = '#3b2c22'; c.fillText(name, d.x, -h - 21);
}

// White-framed glass door with two panels; the left one slides behind the right.
function slidingDoor(c, d, h) {
  const w = 4.1 * T, x = d.x - w / 2, half = w / 2, out = d.to === 'balcony';
  box(c, x - 9, -h - 9, w + 18, h + 9, 3, '#ffffff');
  c.save(); c.beginPath(); c.rect(x, -h, w, h - 5); c.clip();
  if (out) { // the view over the railing
    rect(c, x, -h, w, h, '#b9d7e6'); rect(c, x + 8, -h * 0.62, 66, h, '#dc9f94'); rect(c, x + 92, -h * 0.74, 78, h, '#cf8d80');
    for (const [a, b] of [[22, 0.54], [48, 0.54], [106, 0.65], [138, 0.65], [106, 0.5], [138, 0.5]]) rect(c, x + a, -h * b, 15, 22, '#f3e3da');
    rect(c, x, -14, w, 14, '#c06a48'); for (let k = 6; k < w; k += 17) rect(c, x + k, -2.1 * T, 3, 2 * T, '#ffffff'); rect(c, x, -2.1 * T - 5, w, 6, '#ffffff');
  } else { // the living room, seen from outside
    rect(c, x, -h, w, h, '#cdbb92'); rect(c, x, -15, w, 15, '#e9e3d3'); rect(c, x + 22, -h * 0.78, 48, 36, '#7b5a3c'); rect(c, x + 27, -h * 0.78 + 5, 38, 26, '#f5ecd8');
    rect(c, x + 134, -h * 0.7, 9, h, '#b99b6c'); for (const [a, b] of [[104, 0.7], [128, 0.47], [104, 0.25]]) box(c, x + a, -h * b, 58, 10, 4, '#958d84');
  }
  c.restore();
  const panel = px => {
    rect(c, px + 7, -h + 7, half - 12, h - 20, 'rgba(214,236,240,.30)');
    poly(c, 'rgba(255,255,255,.34)', px + 26, -h + 8, px + 52, -h + 8, px + 24, -14, px + 8, -14, px + 8, -h * 0.4);
    c.strokeStyle = '#d3d8d8'; c.lineWidth = 11; c.strokeRect(px + 5, -h + 5, half - 8, h - 14); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(px + 5, -h + 5, half - 8, h - 14);
  };
  panel(x + d.slide * (half - 12)); panel(x + half - 1);
  box(c, x + half + 2, -h * 0.5, 5, 38, 2, '#9aa3a7');
  rect(c, x - 9, -6, w + 18, 6, '#e3e6e5');
}

export function drawRoom(c, R, HOUSE) {
  const w = R.w;
  c.save(); c.beginPath(); c.rect(0, TOP, w, -TOP); c.clip();
  rect(c, 0, TOP, w, -TOP, WALL[R.id]); PAPER[R.id](c, w); c.restore();
  if (R.id !== 'balcony') { rect(c, 0, -15, w, 15, TRIM[R.id] ?? '#faf7ee'); rect(c, 0, -17, w, 2, 'rgba(70,50,35,.18)'); rect(c, 0, TOP, w, 9, TRIM[R.id] ?? '#faf7ee'); }
  else rect(c, 0, TOP, w, 14, '#efe9dd');

  // side walls in section, with their openings
  for (const [exit, x] of [[R.exits.left, -T], [R.exits.right, w]]) {
    rect(c, x, TOP, T, -TOP, R.id === 'balcony' && !exit ? '#efe9dd' : '#cdbfa8');
    if (!exit) continue;
    doorway(c, x, exit);
    const inner = x < 0 ? -7 : w - 1; rect(c, inner, -DOOR_H * T - 8, 8, DOOR_H * T + 8, '#faf7ee'); rect(c, x, -DOOR_H * T - 8, T, 8, '#faf7ee');
  }
  // floor
  if (R.id === 'balcony' || R.id === 'toilet') {
    const [a, b] = R.id === 'toilet' ? ['#87a596', '#6c8b7c'] : ['#c06a48', '#9c5237'];
    rect(c, -T, 0, w + 2 * T, 140, a); for (let x = -T; x <= w + T; x += T) rect(c, x, 0, 2, 140, b); rect(c, -T, 46, w + 2 * T, 2, b); rect(c, -T, 0, w + 2 * T, 5, 'rgba(255,255,255,.3)');
  } else art.solid(c, { style: 'floor', x: -T, y: 0, w: w + 2 * T, h: 160 }, 'living');

  for (const d of R.doors) hallDoor(c, d, HOUSE[d.to].name, R.id);
  for (const d of R.decor) if (BEHIND.has(d.type)) piece(c, d);
  for (const s of R.solids) if (s.style === 'arch') { rect(c, s.x - 4, s.y, s.w + 8, s.h, '#faf7ee'); rect(c, s.x, s.y, s.w, s.h - 6, '#cdbfa8'); } else if (s.style !== 'shell') art.solid(c, s, 'living');
  for (const d of R.decor) if (!BEHIND.has(d.type)) piece(c, d);
}
// The ham. A slice is drawn about its middle; the plate's x, y is its left end on the table.
export function drawSlice(c, x, y, turn = 0, size = 1) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size);
  disc(c, 0, 0, 20, '#fbe9dc', 9); disc(c, 0, 0.5, 17, '#e8697a', 7); disc(c, -3, -1.5, 9, '#f08c98', 3); disc(c, 7, 1, 2.6, '#fbe9dc', 2); c.restore();
}
export function drawPlate(c, x, y, turn = 0) {
  c.save(); c.translate(x + 36, y); c.rotate(turn); c.translate(-36, 0);
  disc(c, 36, -4, 40, '#dfe6ea', 7); disc(c, 36, -7, 40, '#ffffff', 7); disc(c, 36, -8, 30, '#edf2f4', 5);
  drawSlice(c, 18, -13, -0.25); drawSlice(c, 52, -13, 0.25); drawSlice(c, 35, -18);
  if (!turn) { const k = (clockNow * 0.7) % 1, a = Math.sin(k * Math.PI); c.globalAlpha = a; c.translate(56, -27); c.rotate(k * 2); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poly(c, '#fff6c9', -2, 0, 2, 0, 0, -10 * a); } }
  c.restore();
}
export function drawShards(c, x) { // what is left of the plate
  for (const [dx, w, r] of [[-52, 15, 0.2], [-14, 11, -0.3], [17, 13, 0.4], [50, 16, -0.2]]) { c.save(); c.translate(x + dx, -3); c.rotate(r); poly(c, '#dfe6ea', -w / 2, 3, w / 2, 3, w / 4, -5); poly(c, '#ffffff', -w / 2, 2, w / 3, 1, w / 4, -5); c.restore(); }
}
// A cardboard moving box: brown, closed with brown tape, with a label.
export function drawBox(c, { x, y, w, h }) {
  c.save(); c.translate(x, y);
  box(c, 0, 0, w, h, 3, '#8f6a41'); rect(c, 2, 2, w - 4, h - 4, '#bd9162'); rect(c, 2, 2, w - 4, 9, '#cda474'); rect(c, 2, 11, w - 4, 2, '#9c7549');
  rect(c, 2, h - 9, w - 4, 7, '#ab8054'); for (const k of [6, w - 8]) rect(c, k, 14, 2, h - 25, 'rgba(90,60,30,.16)');
  rect(c, w / 2 - 8, 0, 16, 34, '#8a5a2e'); rect(c, w / 2 - 8, 0, 4, 34, '#a5723f'); poly(c, '#8a5a2e', w / 2 - 8, 34, w / 2 + 8, 34, w / 2 + 5, 37, w / 2 + 1, 34, w / 2 - 3, 38); rect(c, 0, 0, w, 4, '#8a5a2e'); // tape
  c.save(); c.translate(11, 44); c.rotate(-0.04); box(c, 0, 0, 40, 26, 2, '#fbf7ea'); rect(c, 0, 0, 40, 6, '#c23b32'); for (const [k, l] of [[10, 26], [14, 31], [18, 19]]) rect(c, 4, k, l, 2, '#6d655c'); c.restore(); // label
  c.strokeStyle = '#7a5833'; c.lineWidth = 2.5; c.beginPath(); for (const k of [w - 27, w - 16]) { c.moveTo(k, 67); c.lineTo(k, 51); c.moveTo(k - 4, 55); c.lineTo(k, 50); c.lineTo(k + 4, 55); } c.moveTo(w - 32, 70); c.lineTo(w - 11, 70); c.stroke(); // this way up
  c.restore();
}
// The carrier's key, with a red tag like the carrier's lock. x, y is the middle.
export function drawKey(c, x, y, size = 1) {
  c.save(); c.translate(x, y); c.scale(size, size); c.lineCap = 'round';
  for (const [col, lw] of [['#7a5512', 7], ['#f2c14a', 4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(-9, 0, 6, 0, 7); c.moveTo(-3, 0); c.lineTo(15, 0); c.moveTo(9, 0); c.lineTo(9, 5); c.moveTo(15, 0); c.lineTo(15, 6); c.stroke(); }
  c.strokeStyle = '#7a5512'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, 3); c.lineTo(-17, 8); c.stroke(); box(c, -23, 7, 10, 13, 3, '#c23b32'); disc(c, -18, 10, 1.6, '#fffaee');
  c.restore();
}
// The cat carrier. inside() draws whoever is in it, behind the bars; shake rattles it.
export function drawCarrier(c, { x, y, w, h }, open, shake, inside) {
  c.save(); c.translate(x + w / 2, y + h); c.rotate(shake * 0.03); c.translate(-w / 2, -h);
  c.strokeStyle = '#4c5a63'; c.lineWidth = 6; c.beginPath(); c.moveTo(42, 4); c.quadraticCurveTo(44, -9, 52, -9); c.lineTo(68, -9); c.quadraticCurveTo(76, -9, 78, 4); c.stroke();
  box(c, 0, 0, w, h, 16, '#d9d4c8'); box(c, 0, 0, w, h * 0.5, 14, '#4f8f9c'); rect(c, 0, h * 0.5 - 4, w, 6, '#3b7480'); box(c, 10, 3, w - 20, 5, 3, '#76b0bb');
  for (const k of [8, w - 14]) rect(c, k, h * 0.5 - 9, 6, 16, '#f0ece0'); // clips
  box(c, 19, 10, w - 38, h - 17, 10, '#2c2f36'); box(c, 23, h - 18, w - 46, 9, 4, '#b5664e'); // blanket
  c.save(); c.beginPath(); c.roundRect(19, 10, w - 38, h - 17, 10); c.clip(); inside(w / 2, h - 11); c.restore();
  c.strokeStyle = '#e8ebec'; c.lineWidth = 2.4; c.beginPath();
  if (open) { // the door hangs open on the left
    c.moveTo(19, 12); c.lineTo(-8, 5); c.lineTo(-8, h + 1); c.lineTo(19, h - 9); c.closePath();
    for (const k of [0.33, 0.66]) { c.moveTo(19 - 27 * k, 12 - 7 * k); c.lineTo(19 - 27 * k, h - 9 + 10 * k); } c.moveTo(19, h / 2); c.lineTo(-8, h / 2 + 2);
  } else {
    for (let k = 29; k < w - 20; k += 10.4) { c.moveTo(k, 11); c.lineTo(k, h - 8); }
    for (const k of [0.36, 0.66]) { c.moveTo(20, h * k); c.lineTo(w - 20, h * k); }
  }
  c.stroke(); if (!open) { c.strokeStyle = '#aab1b5'; c.lineWidth = 3; c.beginPath(); c.roundRect(19, 10, w - 38, h - 17, 10); c.stroke(); box(c, w - 27, h * 0.5 - 7, 9, 14, 3, '#c23b32'); }
  c.restore();
}
export function drawFront(c, R) { for (const d of R.front) piece(c, d); }
const BEHIND = new Set(['window', 'post', 'sofa', 'rug', 'runner', 'bins', 'hood', 'picture', 'shutters']);

function piece(c, d) {
  if (!THINGS[d.type]) return art.decor(c, d);
  c.save(); c.translate(d.x, d.y); if (d.flip) c.scale(-1, 1); THINGS[d.type](c, d); c.restore();
}
const legs = (c, xs, h, fill = '#7c532b', w = 7) => { for (const x of xs) rect(c, x, -h, w, h, fill); };
const wood = '#b07b47', woodHi = '#d09c63', woodLo = '#7c532b';

const THINGS = {
  // --- all round the house
  runner(c, d) { box(c, 0, 3, d.w, 11, 4, '#7d8796'); for (let x = 14; x < d.w - 10; x += 34) rect(c, x, 6, 16, 5, '#aeb6c2'); },
  rug(c, d) { disc(c, d.w / 2, 9, d.w / 2, '#c9713f', 8); disc(c, d.w / 2, 9, d.w / 2 - 14, '#e9c08c', 5); },
  ceilingLamp(c) { rect(c, -2, 0, 4, 18, '#8c8f98'); disc(c, 0, 34, 70, 'rgba(255,244,205,.25)', 44); c.fillStyle = '#fffbe9'; c.beginPath(); c.arc(0, 18, 26, 0, Math.PI); c.fill(); rect(c, -28, 15, 56, 5, '#b9bcc2'); },
  pendant(c) { rect(c, -1.5, 0, 3, 74, '#4b4138'); disc(c, 0, 112, 100, 'rgba(255,240,190,.25)', 50); poly(c, '#c23b32', -14, 74, 14, 74, 42, 108, -42, 108); disc(c, 0, 108, 13, '#fff3c4', 7); },
  stool(c, d) { const h = d.tall ?? 62; legs(c, [8, 72], h - 12); box(c, 0, -h, 86, 16, 6, '#b98528'); rect(c, 6, -h, 74, 4, '#dcae58'); },
  shoeRack(c) { // three pairs on each shelf
    for (const x of [2, 141]) rect(c, x, -53, 6, 53, woodLo);
    const shoe = (x, y, col, sole) => { for (const k of [0, 15]) { box(c, x + k, y - 13, 13, 13, 5, col); rect(c, x + k, y - 3, 13, 3, sole); disc(c, x + k + 6.5, y - 11, 4, '#2f2a28', 2); } };
    for (const [i, p] of [['#c23b32', '#fff'], ['#3b3f4a', '#8a6a48'], ['#e9e4d8', '#7aa6b8']].entries()) shoe(15 + i * 43, -29, ...p);
    for (const [i, p] of [['#7b5232', '#3a2a1e'], ['#5b7f5d', '#fff'], ['#2f3e5e', '#e0b04a']].entries()) shoe(15 + i * 43, -5, ...p);
    rect(c, 4, -29, 141, 4, wood); rect(c, 4, -5, 141, 4, wood); box(c, -2, -55, 153, 8, 3, woodHi);
  },
  shoeCabinet(c) { box(c, 0, -82, 96, 82, 4, '#f1ede3'); box(c, -3, -82, 102, 8, 3, woodHi); c.strokeStyle = '#cfc8b8'; c.lineWidth = 2; c.strokeRect(7, -68, 82, 27); c.strokeRect(7, -36, 82, 27); rect(c, 38, -60, 20, 4, '#a9a294'); rect(c, 38, -28, 20, 4, '#a9a294'); },
  books(c, d) { let x = 0; for (let i = 0; i < (d.n ?? 11); i++) { const w = 8 + rnd(i + 3) * 6, h = 26 + rnd(i) * 16; rect(c, x, -h, w, h, ['#b4483c', '#46536a', '#b98528', '#5b7f5d', '#d8c6a0'][Math.floor(rnd(i + 20) * 5)]); x += w + 1; } },
  radiator(c) { for (let i = 0; i < 8; i++) box(c, i * 11, -78, 9, 66, 4, '#f7f5ef'); rect(c, 0, -70, 86, 3, '#d8d3c6'); rect(c, 0, -26, 86, 3, '#d8d3c6'); },
  // --- entrance
  coats(c) { box(c, 0, 0, 142, 12, 4, wood); for (let i = 0; i < 4; i++) rect(c, 16 + i * 35, 8, 5, 12, woodLo); poly(c, '#4a5d78', 8, 20, 30, 20, 42, 128, -4, 128); poly(c, '#5d7291', 19, 20, 22, 20, 22, 128, 17, 128); poly(c, '#c9713f', 78, 20, 98, 20, 108, 108, 68, 108); rect(c, 116, 20, 11, 84, '#c23b32'); rect(c, 116, 88, 11, 5, '#f3e5c3'); rect(c, 116, 96, 11, 5, '#f3e5c3'); },
  mirror(c) { disc(c, 40, -34, 42, '#a37a49', 52); disc(c, 40, -34, 35, '#d5e4e6', 45); poly(c, 'rgba(255,255,255,.5)', 30, -72, 42, -76, 24, -6, 14, -14); },
  console(c) { legs(c, [8, 114], 90); box(c, 0, -96, 130, 13, 4, wood); rect(c, 3, -96, 124, 4, woodHi); box(c, 10, -83, 110, 20, 2, '#96652f'); disc(c, 65, -73, 3, '#e2c27a'); disc(c, 26, -101, 17, '#46536a', 6); rect(c, 98, -118, 14, 22, '#f7f5ef'); disc(c, 105, -128, 13, '#7fa06b', 14); },
  umbrellas(c) { rect(c, 10, -92, 4, 60, '#7c2430'); disc(c, 12, -58, 6, '#c23b32', 34); rect(c, 25, -88, 4, 60, '#2c3b52'); disc(c, 27, -54, 6, '#46536a', 32); poly(c, '#8c8f98', 0, -42, 38, -42, 33, 0, 5, 0); },
  frontDoor(c) { const w = 2.6 * T, h = 5.9 * T; box(c, -11, -h - 11, w + 22, h + 11, 3, '#6d4526'); rect(c, 0, -h, w, h, '#8a5930'); c.strokeStyle = '#643e20'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.strokeRect(14, -h + 14 + i * h / 3.1, w / 2 - 20, h / 3.6); c.strokeRect(w / 2 + 6, -h + 14 + i * h / 3.1, w / 2 - 20, h / 3.6); } disc(c, w / 2, -h * 0.64, 5, '#e2c27a'); disc(c, 13, -h * 0.45, 7, '#e2c27a'); box(c, 8, -h * 0.4, 10, 22, 3, '#e2c27a'); },
  doormat(c) { box(c, 0, 2, 134, 9, 3, '#6d5a45'); for (let x = 8; x < 128; x += 9) rect(c, x, 4, 3, 5, '#96805f'); },
  // --- living room
  tv(c) { box(c, 0, -77, 240, 64, 4, '#7d5533'); rect(c, 0, -77, 240, 6, woodHi); for (const x of [8, 164]) { c.strokeStyle = '#5a3b22'; c.lineWidth = 2; c.strokeRect(x, -64, 68, 42); } rect(c, 86, -62, 68, 38, '#4b301b'); box(c, 94, -48, 50, 12, 2, '#24262b'); legs(c, [10, 222], 14); box(c, 30, -206, 180, 114, 5, '#1b1c21'); rect(c, 36, -200, 168, 102, '#2f3a4c'); poly(c, 'rgba(255,255,255,.08)', 60, -200, 116, -200, 72, -98, 36, -98, 36, -160); rect(c, 106, -92, 28, 15, '#1b1c21'); },
  // --- balcony
  acUnit(c, d) { box(c, 0, -101, 134, 90, 5, '#e6e7e4'); rect(c, 0, -101, 134, 7, '#f7f8f5'); disc(c, 48, -53, 36, '#aeb2b2'); disc(c, 48, -53, 32, '#3f4547'); c.save(); c.translate(48, -53); c.rotate(clockNow * 7); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); disc(c, 15, 0, 14, '#737b7d', 6); } c.restore(); c.strokeStyle = '#c9cccb'; c.lineWidth = 2; for (const r of [12, 22, 32]) { c.beginPath(); c.arc(48, -53, r, 0, 7); c.stroke(); } for (let i = 0; i < 7; i++) rect(c, 96, -84 + i * 9, 28, 3, '#b9bdbc'); legs(c, [12, 112], 12, '#777d7e', 12); rect(c, 134, -40, 14, 5, '#efeadd'); rect(c, 143, -300, 5, 262, '#efeadd'); },
  clothes(c, d) { // a drying rack on cords from the ceiling
    const bar = (CEILING - 4.7) * T, sway = i => Math.sin(clockNow * 1.3 + i) * 2.5;
    for (const x of [24, d.w - 24]) rect(c, x, 0, 2, bar, '#d8d8d2'); rect(c, 0, bar, d.w, 5, '#f4f4ef'); rect(c, 0, bar + 9, d.w, 3, '#d5d5cf');
    const peg = (x, w) => { for (const k of [x + 4, x + w - 7]) rect(c, k, bar - 2, 4, 11, '#e0b679'); };
    const y = bar + 6, shirt = (x, i, a, b) => { const s = sway(i); poly(c, a, x, y, x + 62, y, x + 80 + s, y + 26, x + 66 + s, y + 38, x + 58, y + 26, x + 58 + s, y + 86, x + 4 + s, y + 86, x + 4, y + 26, x - 4 + s, y + 38, x - 18 + s, y + 26); rect(c, x + 22, y, 18, 6, b); peg(x, 62); };
    shirt(30, 0, '#5f87a8', '#456884');
    { const s = sway(1); poly(c, '#f3efe4', 128, y, 196, y, 196 + s, y + 104, 128 + s, y + 104); poly(c, '#c23b32', 128 + s * 0.8, y + 84, 196 + s * 0.8, y + 84, 196 + s * 0.9, y + 92, 128 + s * 0.9, y + 92); peg(128, 68); }
    shirt(232, 2, '#d99b3d', '#b47a26');
    { const s = sway(3); poly(c, '#46536a', 326, y, 372, y, 376 + s, y + 96, 353 + s, y + 96, 349, y + 28, 345 + s, y + 96, 322 + s, y + 96); peg(326, 46); }
    for (const [i, x] of [[4, 392], [5, 410]]) { const s = sway(i); poly(c, '#e9e3f0', x, y, x + 11, y, x + 11 + s, y + 30, x + 20 + s, y + 38, x + 18 + s, y + 44, x + s, y + 40); peg(x - 2, 14); }
  },
  bench(c, d) { const w = d.w; legs(c, [16, w - 26], 66, '#6f4a28', 10); for (const y of [-128, -110, -92]) box(c, 0, y, w, 12, 3, y === -128 ? woodHi : wood); legs(c, [22, w - 30], 128, '#6f4a28', 7); box(c, -4, -67, w + 8, 13, 4, woodHi); rect(c, 0, -56, w, 4, woodLo); },
  shutters(c) { rect(c, -4, -4, 128, 128, '#efe9dd'); rect(c, 4, 4, 112, 112, '#8fb0bf'); rect(c, 57, 4, 6, 112, '#efe9dd'); for (const x of [-50, 124]) { rect(c, x, -4, 46, 128, '#4f7a5b'); for (let y = 4; y < 118; y += 10) rect(c, x + 5, y, 36, 4, '#3f6649'); } rect(c, -10, 124, 140, 9, '#e0d6c4'); },
  wallLamp(c) { disc(c, 10, 16, 46, 'rgba(255,232,170,.25)'); rect(c, 6, -14, 8, 14, '#3b3d42'); box(c, 0, 0, 20, 28, 4, '#fff0c0'); rect(c, -2, -3, 24, 5, '#3b3d42'); },
  railing(c, d) { const h = 2.5 * T; for (let x = 8; x < d.w; x += 30) rect(c, x, -h, 4, h, 'rgba(250,250,247,.93)'); for (let x = 0; x <= d.w; x += T * 5) rect(c, Math.min(x, d.w - 9), -h - 4, 9, h + 8, '#fbfbf8'); box(c, -6, -h - 7, d.w + 12, 11, 4, '#ffffff'); rect(c, 0, -h + 4, d.w, 2, '#cfd2cf'); rect(c, 0, -11, d.w, 6, '#f4f4f0'); rect(c, -T, 8, d.w + 2 * T, 26, '#efe9dd'); rect(c, -T, 34, d.w + 2 * T, 4, '#cbbfa9'); },
  // --- toilet
  litterBox(c) { box(c, 0, -30, 116, 30, 7, '#cfd4d8'); disc(c, 58, -58, 53, '#f1f3f4', 49); disc(c, 58, -58, 53, 'rgba(120,130,140,.12)', 49); disc(c, 46, -52, 31, '#3c434a', 31); c.save(); c.beginPath(); c.ellipse(46, -52, 31, 31, 0, 0, 7); c.clip(); rect(c, 10, -38, 80, 20, '#cdb892'); for (let i = 0; i < 16; i++) disc(c, 18 + rnd(i) * 56, -35 + rnd(i + 9) * 11, 2, '#a99470'); c.restore(); c.strokeStyle = '#b9c0c6'; c.lineWidth = 4; c.beginPath(); c.arc(46, -52, 31, 0, 7); c.stroke(); box(c, 84, -24, 24, 14, 3, '#2f363c'); disc(c, 91, -17, 2.6, Math.sin(clockNow * 2) > 0 ? '#6fe08d' : '#3a7a4c'); disc(c, 100, -17, 2.6, '#56a9e0'); },
  wc(c) { box(c, 49, -110, 42, 62, 6, '#f4f6f6'); box(c, 46, -114, 48, 10, 4, '#ffffff'); disc(c, 70, -115, 5, '#b9c0c6', 3); poly(c, '#e8ecec', 8, -54, 80, -54, 66, -20, 62, 0, 28, 0, 28, -18); box(c, 0, -62, 72, 11, 6, '#ffffff'); rect(c, 4, -53, 66, 3, '#c9d0d0'); box(c, 100, -92, 16, 14, 4, '#fff'); },
  towel(c) { rect(c, 0, 0, 74, 5, '#dfe6e2'); box(c, 12, 2, 50, 66, 3, '#f6efe0'); rect(c, 12, 50, 50, 5, '#c9713f'); },
  basin(c) { box(c, 6, -90, 84, 90, 4, '#efe8da'); c.strokeStyle = '#cbbfa9'; c.lineWidth = 2; c.strokeRect(12, -72, 35, 62); c.strokeRect(50, -72, 35, 62); box(c, -2, -106, 100, 20, 8, '#ffffff'); rect(c, 4, -90, 88, 4, '#d5dbda'); rect(c, 46, -132, 6, 28, '#aeb7bb'); rect(c, 28, -132, 22, 6, '#aeb7bb'); },
  bathMirror(c) { box(c, -4, -118, 90, 122, 6, '#e9efec'); box(c, 2, -112, 78, 110, 4, '#bcd9d6'); poly(c, 'rgba(255,255,255,.45)', 20, -112, 46, -112, 18, -2, 2, -2, 2, -40); box(c, 14, -134, 54, 10, 5, '#fff7d6'); },
  shower(c) { const w = 2.7 * T, h = 6.4 * T; rect(c, 0, -h, w, h, 'rgba(225,244,240,.30)'); rect(c, w - 26, -h + 30, 5, h * 0.62, '#dfe5e6'); box(c, w - 62, -h + 26, 42, 7, 3, '#dfe5e6'); for (let i = 0; i < 5; i++) rect(c, w - 60 + i * 8, -h + 36, 2, 9, 'rgba(255,255,255,.7)'); disc(c, w - 23, -h * 0.42, 7, '#dfe5e6'); poly(c, 'rgba(255,255,255,.35)', 26, -h + 8, 50, -h + 8, 22, -16, 8, -16, 8, -h * 0.4); for (const x of [0, w / 2, w - 5]) rect(c, x, -h, 5, h, '#f3f6f5'); rect(c, 0, -h, w, 7, '#f3f6f5'); box(c, w / 2 - 12, -h * 0.5, 5, 40, 2, '#aeb7bb'); box(c, -4, -15, w + 8, 15, 4, '#ffffff'); },
  // --- kitchen
  stove(c) {
    box(c, 0, -178, 125, 178, 5, '#e9ecec'); box(c, -2, -183, 129, 10, 3, '#24262b'); rect(c, 0, -172, 125, 30, '#d4d9da');
    for (let i = 0; i < 5; i++) { disc(c, 17 + i * 23, -157, 7, '#3b3f45'); rect(c, 16 + i * 23, -163, 2, 6, '#fff'); }
    box(c, 9, -134, 107, 92, 5, '#2b2e33'); box(c, 17, -118, 91, 66, 4, '#4a3a33'); poly(c, 'rgba(255,255,255,.13)', 40, -118, 66, -118, 38, -52, 17, -52, 17, -66); box(c, 15, -130, 95, 6, 3, '#c9ced0'); box(c, 9, -36, 107, 26, 4, '#d4d9da');
  },
  cook(c) { drawCook(c, clockNow); },
  cupboard(c) {
    const w = 154, h = 264; box(c, 0, -h, w, h - 8, 4, '#dcc6a0'); box(c, -4, -h, w + 8, 10, 3, '#efdfc0'); rect(c, 6, -8, w - 12, 8, '#8e774f');
    for (const x of [9, 79]) {
      rect(c, x, -h + 18, 66, 112, '#8f7a55'); for (const y of [72, 118]) rect(c, x, -h + y, 66, 4, '#c8af82');
      for (let i = 0; i < 3; i++) { disc(c, x + 13 + i * 20, -h + 60, 8, i % 2 ? '#9fc0cf' : '#f6f3ea', 11); box(c, x + 6 + i * 20, -h + 98, 14, 20, 3, ['#c9713f', '#f6f3ea', '#5b7f5d'][i]); }
      rect(c, x, -h + 18, 66, 112, 'rgba(220,238,242,.25)'); c.strokeStyle = '#c3aa7c'; c.lineWidth = 5; c.strokeRect(x, -h + 18, 66, 112);
      c.lineWidth = 2.5; c.strokeRect(x, -118, 66, 100); c.strokeRect(x + 9, -108, 48, 80); disc(c, x === 9 ? 68 : 86, -66, 4, '#8e8a84');
    }
  },
  washer(c) {
    box(c, 0, -178, 125, 178, 6, '#f1f2f0'); rect(c, 0, -178, 125, 5, '#ffffff'); rect(c, 0, -146, 125, 2, '#cfd4d5'); box(c, 10, -169, 36, 15, 3, '#dfe3e3'); disc(c, 70, -161, 8, '#c3cacc'); box(c, 88, -168, 27, 13, 3, '#2f3a3f'); rect(c, 93, -163, 13, 3, '#7fe0a0');
    disc(c, 62, -80, 46, '#b7bec2'); disc(c, 62, -80, 37, '#51697a'); c.save(); c.translate(62, -80); c.rotate(clockNow * 1.6); disc(c, 0, 17, 22, '#c9713f', 11); disc(c, -12, 6, 12, '#f3e5c3', 9); c.restore(); disc(c, 62, -80, 37, 'rgba(120,170,190,.32)'); disc(c, 48, -96, 11, 'rgba(255,255,255,.45)', 7);
    rect(c, 9, -20, 107, 2, '#cfd4d5'); rect(c, 6, -4, 113, 4, '#a9b0b2');
  },
  sink(c) { rect(c, 0, -2, 84, 5, '#9aa3a7'); rect(c, 38, -34, 6, 33, '#b9c1c4'); rect(c, 38, -36, 26, 6, '#b9c1c4'); rect(c, 58, -32, 6, 9, '#b9c1c4'); },
  hob(c) { box(c, 0, -5, 96, 7, 3, '#1d1e22'); box(c, 20, -17, 52, 13, 4, '#2c2e33'); rect(c, 70, -15, 34, 5, '#2c2e33'); rect(c, 92, -15, 12, 5, '#8bc34a'); },
  hood(c) { rect(c, 34, -176, 34, 122, '#c6cbce'); poly(c, '#d9dddf', 26, -56, 76, -56, 104, -8, -2, -8); rect(c, -2, -10, 106, 10, '#b4babd'); },
  detergent(c) { box(c, 0, -30, 26, 30, 4, '#3f79b8'); rect(c, 6, -37, 12, 8, '#e8c32f'); box(c, 34, -24, 34, 24, 3, '#e4573d'); rect(c, 39, -17, 24, 9, '#fff'); box(c, 78, -34, 20, 34, 5, '#7fb48b'); rect(c, 83, -40, 9, 8, '#f7f5ef'); box(c, 104, -18, 30, 18, 3, '#d8c6a0'); },
  jars(c) { [['#c9713f', 0], ['#e9d9a8', 32], ['#6b4a30', 64], ['#b4483c', 96]].forEach(([f, x]) => { box(c, x, -28, 24, 28, 4, 'rgba(210,228,230,.9)'); rect(c, x + 3, -19, 18, 17, f); box(c, x - 1, -33, 26, 7, 2, woodLo); }); },
  chair(c) { legs(c, [6, 46], 58, woodLo, 7); rect(c, 4, -136, 7, 80, woodLo); box(c, 2, -138, 12, 30, 4, wood); rect(c, 6, -100, 5, 20, wood); box(c, 0, -65, 58, 11, 4, woodHi); },
  fruit(c) { disc(c, 14, -18, 9, '#e8893a'); disc(c, 30, -20, 9, '#c23b32'); disc(c, 44, -17, 9, '#e8c32f'); poly(c, '#46536a', 0, -14, 58, -14, 44, 0, 14, 0); },
  bowls(c) { for (const [x, f] of [[0, '#c23b32'], [50, '#3f79b8']]) { disc(c, x + 19, -14, 16, f === '#c23b32' ? '#96602f' : '#bfe0ee', 5); poly(c, f, x, -14, x + 38, -14, x + 44, 0, x - 6, 0); } },
  // --- bedroom and bureau
  bed(c, d) {
    const w = d.w, big = d.look === 'double', top = -(big ? 1.6 : 1.5) * T;
    box(c, w - 12, top - (big ? 78 : 54), 18, -top + (big ? 78 : 54), 6, big ? '#a47345' : '#e9e5da'); box(c, -4, -46, 14, 46, 4, big ? '#a47345' : '#e9e5da'); box(c, 0, -40, w, 26, 4, big ? '#a47345' : '#e9e5da'); legs(c, [8, w - 20], 14, woodLo, 10);
    box(c, 2, top, w - 14, -top - 34, 12, '#fbfaf5'); box(c, 0, top - 1, w * 0.68, -top - 26, 12, big ? '#7fa98a' : '#4f6f9c'); rect(c, w * 0.6, top - 1, 24, 30, big ? '#d9ead9' : '#e8edf5');
    c.save(); c.beginPath(); c.roundRect(0, top - 1, w * 0.6, -top - 26, 12); c.clip(); if (big) for (let x = 14; x < w * 0.6; x += 30) rect(c, x, top, 5, 70, '#94bb9d'); else for (let i = 0; i < 26; i++) disc(c, rnd(i) * w * 0.6, top + 8 + rnd(i + 30) * 40, 2.4, '#eef3fb'); c.restore();
    box(c, w - (big ? 92 : 78), top - 15, big ? 74 : 62, 24, 11, '#ffffff'); if (big) box(c, w - 104, top - 9, 62, 20, 10, '#e4efe2');
  },
  nightstand(c) { box(c, 0, -77, 68, 70, 4, '#a47345'); rect(c, 0, -77, 68, 6, '#c08d58'); rect(c, 7, -62, 54, 22, '#8e6139'); disc(c, 34, -51, 3, '#e2c27a'); legs(c, [5, 55], 8, woodLo, 8); disc(c, 34, -122, 52, 'rgba(255,236,170,.28)'); rect(c, 31, -96, 6, 20, '#f7f5ef'); poly(c, '#ffe9b0', 22, -132, 46, -132, 56, -98, 12, -98); },
  drawers(c) { box(c, 0, -115, 116, 108, 5, '#f1ede3'); rect(c, 0, -115, 116, 7, '#fffdf6'); c.strokeStyle = '#cfc8b8'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.strokeRect(8, -100 + i * 32, 100, 27); disc(c, 36, -87 + i * 32, 3, '#a9a294'); disc(c, 80, -87 + i * 32, 3, '#a9a294'); } legs(c, [8, 98], 8, woodLo, 10); },
  desk(c) { legs(c, [8, 206], 98, '#5b626d', 7); box(c, 146, -98, 62, 62, 3, '#e9e5da'); rect(c, 152, -88, 50, 20, '#d5cfbf'); rect(c, 152, -64, 50, 20, '#d5cfbf'); box(c, 0, -110, 221, 13, 4, wood); rect(c, 3, -110, 215, 4, woodHi); box(c, 56, -186, 104, 62, 4, '#24262b'); rect(c, 61, -181, 94, 52, '#8fb7cf'); rect(c, 68, -174, 40, 5, '#eaf4fa'); rect(c, 68, -164, 60, 4, '#d3e7f2'); rect(c, 68, -156, 52, 4, '#d3e7f2'); rect(c, 103, -124, 10, 14, '#24262b'); rect(c, 74, -114, 66, 5, '#3d4148'); rect(c, 20, -150, 4, 40, '#c23b32'); poly(c, '#c23b32', 10, -158, 30, -168, 44, -146, 24, -138); disc(c, 188, -118, 8, '#f7f5ef', 9); },
  officeChair(c) { rect(c, 30, -44, 6, 34, '#3d4148'); box(c, 8, -14, 50, 6, 3, '#3d4148'); for (const x of [12, 33, 54]) disc(c, x, -4, 4.5, '#24262b'); box(c, 2, -62, 62, 18, 8, '#46536a'); box(c, 52, -140, 15, 84, 7, '#46536a'); box(c, 55, -134, 5, 70, 3, '#5f6e88'); },
};
let clockNow = 0;
export const setClock = t => { clockNow = t; };
