import { T } from './levels.js';
import { HOUSE, START, DOOR_H, doorHere, wayOut, arrival } from './house.js';
import { newGame, step, DT, CATS } from './sim.js';
import * as smoothCats from './cats.js';
import * as pixelCats from './pixelcats.js';
import * as art from './scenery.js';
import { drawRoom, drawFront, setClock } from './rooms.js';
import { play, unlock, toggleMute } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), c = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = 540, INK = '#3b2c22', FONT = '"Trebuchet MS", ui-rounded, sans-serif';
let W = 960, scale = 1;
let mode = 'title', game = null, clock = 0, shake = 0, poof = 0; // mode: title, play, door (changing room), pause
let cam = { x: 0, y: 110 - H }, bits = [], trail = [], meowT = { ikatz: 0, euri: 0 };
let passage = null, dark = 0; // the room change in progress, and how dark the screen is
const anims = { ikatz: fresh(), euri: fresh() };
function fresh() { return { x: 0, y: 0, face: 1, phase: 0, idle: 0, drop: -1 }; } // drop: seconds into a ledge drop, or -1

// ---------- saved choices ----------
let save = { cats: 'pixel', who: 'ikatz' };
try { save = { ...save, ...JSON.parse(localStorage.getItem('ikatz-euri') || '{}') }; } catch { /* storage unavailable */ }
const persist = () => { try { localStorage.setItem('ikatz-euri', JSON.stringify(save)); } catch { /* fine */ } };

// ---------- cat art: pixel or smooth ----------
const catArt = () => (save.cats === 'smooth' ? smoothCats : pixelCats);
const drawCat = (...a) => catArt().drawCat(...a), drawHead = (...a) => catArt().drawHead(...a);
const labelCats = () => { $('style').textContent = save.cats === 'smooth' ? 'Cats: smooth' : 'Cats: pixel'; };
function switchCats() { save.cats = save.cats === 'smooth' ? 'pixel' : 'smooth'; persist(); labelCats(); }
$('style').onclick = () => { switchCats(); $('style').blur(); };
labelCats();

// ---------- input ----------
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', ArrowUp: 'up', KeyW: 'up', KeyX: 'act', KeyJ: 'act', KeyC: 'swap', KeyK: 'swap', // up opens doors, or jumps
};
const held = {}, pressed = {}, released = {};
const down = k => { if (!held[k]) pressed[k] = true; held[k] = true; };
const up = k => { if (held[k]) released[k] = true; held[k] = false; };
const clearInput = () => { for (const o of [held, pressed, released]) for (const k in o) delete o[k]; };

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  unlock();
  if (e.code === 'KeyM' && !e.repeat) return mute();
  if (e.code === 'KeyV' && !e.repeat) return switchCats();
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (mode === 'play') pause(); else if (mode === 'pause') resume();
    return;
  }
  if ((mode === 'play' || mode === 'door') && KEYS[e.code]) { e.preventDefault(); if (!e.repeat) down(KEYS[e.code]); }
});
addEventListener('keyup', e => { if (KEYS[e.code]) up(KEYS[e.code]); });
addEventListener('blur', () => { clearInput(); if (mode === 'play') pause(); });
addEventListener('pointerdown', unlock);
for (const b of document.querySelectorAll('#touch button')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); down(b.dataset.k); });
  for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => up(b.dataset.k));
}
function mute() { const m = toggleMute(); $('mute').textContent = m ? 'Sound off' : 'Sound on'; }
$('mute').onclick = () => { mute(); $('mute').blur(); };

// ---------- screens ----------
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('touch').hidden = !!id;
  if (id) $(id).querySelector('.main').focus();
}
function title() { mode = 'title'; game = null; show('title'); pickCat(save.who); }
function pickCat(who) {
  save.who = who; persist();
  for (const b of document.querySelectorAll('#cats button')) b.setAttribute('aria-pressed', b.dataset.cat === who);
}
for (const b of document.querySelectorAll('#cats button')) b.onclick = () => { pickCat(b.dataset.cat); play('meow', b.dataset.cat); };
function pause() { mode = 'pause'; clearInput(); show('pause'); }
function resume() { mode = 'play'; clearInput(); show(null); document.activeElement?.blur(); }
function start(who = save.who) { // The adventure begins in the kitchen.
  passage = null; clearInput();
  enter(START.room, { x: START.x * T, face: 1 }, who);
  mode = 'play'; dark = 1; show(null); document.activeElement?.blur();
}
$('play').onclick = () => start();
$('resume').onclick = resume;
$('again').onclick = () => start();
$('home').onclick = title;

// ---------- moving between rooms ----------
const FADE = 0.16;
function enter(id, at, who) {
  const was = game?.p;
  game = newGame(HOUSE[id], { x: at.x, y: 0 }, who);
  game.p.face = at.face ?? at.turn ?? was?.face ?? 1;
  if (was && at.face) game.p.vx = was.vx; // keep walking through side passages
  bits = []; resetTrail(); cam = camTarget();
}
function travel(to, door) {
  passage = { to, from: game.L.id, t: 0 }; mode = 'door';
  if (door) play('door');
}
function pass() {
  passage.t += DT; dark = Math.min(1, passage.t / FADE);
  if (passage.t < FADE) return;
  const { to, from } = passage;
  passage = null; mode = 'play';
  for (const o of [pressed, released]) for (const k in o) delete o[k]; // held keys carry over
  enter(to, arrival(HOUSE[to], from, game.p.w), game.p.cat);
}

// ---------- the other cat: follows the leader's footsteps ----------
const GAP = 13;
const other = who => (who === 'ikatz' ? 'euri' : 'ikatz');
const feet = p => ({ x: p.x + p.w / 2, y: p.y + p.h });
let hop = null; // the follower's own drop from a ledge
function resetTrail() {
  hop = null;
  const f = feet(game.p);
  trail = [{ ...f, air: false }];
  Object.assign(anims[game.p.cat], fresh(), f); Object.assign(anims[other(game.p.cat)], fresh(), f, { x: f.x - 30 * game.p.face });
}
const firm = (x, y) => game.L.solids.some(q => Math.abs(q.y - y) < 2 && x - 14 > q.x && x + 14 < q.x + q.w)
  && !game.L.solids.some(q => q.solid && x + 14 > q.x && x - 14 < q.x + q.w && y - 20 > q.y && y - 20 < q.y + q.h);
function follow() {
  const p = game.p, f = feet(p), last = trail[trail.length - 1];
  if (Math.hypot(f.x - last.x, f.y - last.y) > 4) trail.push({ ...f, air: !p.grounded || p.ride >= 0 || !firm(f.x, f.y) });
  // Never stop in mid-air: keep going until there is ground underfoot.
  for (let n = 0; n < 3 && trail.length > 1; n++) {
    if (trail.length > GAP + n * 12 || (trail[0].air && (p.grounded || trail.length > GAP))) trail.shift(); else break;
  }
}
function animate(who, x, y, face, grounded, vy, dt, extra) {
  const a = anims[who], dx = Math.abs(x - a.x);
  const moving = dx > 0.4 && dx < 60;
  a.phase += Math.min(dx, 14) * 0.062;
  a.idle = moving || !grounded ? 0 : a.idle + dt;
  Object.assign(a, { x, y, face, vy, t: clock + (who === 'euri' ? 1.7 : 0) });
  a.blink = (a.t % 3.7) < 0.13; a.meow = meowT[who] > 0;
  if (a.drop >= 0) {
    a.drop += dt;
    if (grounded && !a.landing) { a.landing = true; a.drop = 0; }
    if (extra || vy < -50 || (a.landing && (moving || !grounded || a.drop > 0.16))) a.drop = -1;
  }
  if (a.drop < 0) a.landing = false;
  a.pose = extra ?? (a.drop >= 0 ? (a.landing ? 'land' : 'drop') : !grounded ? 'air' : moving ? 'run' : a.idle > 7 && who === 'euri' ? 'flop' : a.idle > 1.6 ? 'sit' : 'stand');
}

// ---------- per-tick ----------
function tick() {
  clock += DT; shake *= 0.88; poof -= DT; setClock(clock);
  for (const k in meowT) meowT[k] -= DT;
  for (const b of bits) { b.vy += b.g * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.life -= DT; b.r += b.vr * DT; }
  bits = bits.filter(b => b.life > 0);
  if (!game) return;
  if (mode === 'door') return pass();
  dark = Math.max(0, dark - DT / 0.22);
  const door = doorHere(game.L, game.p);
  $('up').hidden = !door;
  for (const d of game.L.doors) d.slide += ((d === door ? 1 : 0) - d.slide) * 0.12; // sliding doors open as you come close
  const up = pressed.up && door, jump = pressed.jump || (pressed.up && !door);
  const mate = anims[other(game.p.cat)];
  const canTrade = !hop && Math.abs(mate.x - feet(game.p).x) < 700 && firm(mate.x, mate.y);
  const lead = { ...feet(game.p), air: !game.p.grounded };
  step(game, {
    left: held.left, right: held.right, downP: pressed.down,
    jumpP: jump, jumpR: released.jump || released.up, actP: pressed.act,
    swapP: pressed.swap, mate: canTrade ? { x: mate.x, y: mate.y, face: mate.face } : undefined,
  });
  for (const k in pressed) delete pressed[k];
  for (const k in released) delete released[k];
  for (const e of game.events.splice(0)) {
    if (e.type === 'swap') { poof = 0.25; meowT[game.p.cat] = 0.4; hop = null; if (canTrade) trail = [lead]; }
    react(e);
  }
  const to = wayOut(game.L, game.p, up);
  if (to) return travel(to, up);
  const p = game.p, f = feet(p);
  follow();
  animate(p.cat, f.x, f.y, p.face, p.grounded, p.vy, DT, p.hurt > 0 ? 'hurt' : p.pounce > 0 ? 'pounce' : undefined);
  const o = other(p.cat), a = anims[o], g = trail[0];
  let gx = g.x, gy = g.y, settled = !g.air;
  if (p.grounded && p.ride < 0 && Math.abs(f.x - gx) < 40) { // Settle beside the leader, not inside.
    const side = a.x > f.x ? 1 : -1, spot = [side, -side].find(k => firm(f.x + k * 46, f.y));
    if (spot) { gx = f.x + spot * 46; gy = f.y; settled = true; }
  }
  if (hop && (p.vy < 0 || Math.abs(f.x - a.x) > 150 || (p.grounded && gy < a.y - 4))) hop = null; // the leader has moved on
  if (hop) {
    hop.t += DT;
    let y = a.y, landed = hop.t < 0.16;
    if (!landed) {
      if (a.drop < 0 && !hop.vy) a.drop = 0;
      hop.vy += 2400 * DT; y = Math.min(a.y + hop.vy * DT, f.y);
      if (p.grounded && y >= gy - 1) { y = gy; landed = true; hop = null; }
    }
    animate(o, a.x, y, a.face, landed, 0, DT);
  } else {
    const d = gx - a.x;
    animate(o, a.x + d * 0.45, a.y + (gy - a.y) * 0.6, Math.abs(d) > 1 ? Math.sign(d) : a.face, settled, (gy - a.y) * 40, DT);
  }
  if (Math.abs(p.x - a.x) > 700) resetTrail();
  const tgt = camTarget();
  cam.x += (tgt.x - cam.x) * 0.1;
}
function camTarget() { // Rooms that fit are centred; longer ones scroll, showing the walls at each end.
  const p = game.p, y = 110 - H, full = game.L.w + 2 * T;
  if (full <= W) return { x: (game.L.w - W) / 2, y };
  return { x: Math.max(-T, Math.min(full - T - W, p.x + p.w / 2 - W / 2 + p.face * 50)), y };
}
function burst(x, y, n, colors, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 7, v = (o.v ?? 160) * (0.4 + Math.random());
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 60), g: o.g ?? 500, life: o.life ?? 0.55, max: o.life ?? 0.55, s: (o.s ?? 4) * (0.6 + Math.random() * 0.8), color: colors[i % colors.length], r: a, vr: 6 });
  }
}
function react(e) {
  play(e.type, game.p.cat);
  const { x, y } = e;
  switch (e.type) {
    case 'drop': {
      const lead = anims[game.p.cat], tag = anims[other(game.p.cat)];
      lead.drop = 0; lead.landing = false;
      if (Math.abs(tag.y - lead.y) < 4) hop = { t: 0, vy: 0 };
      burst(x, y, 4, ['#fff8ea'], { v: 50, up: 0, g: 0, life: 0.3, s: 3 }); break;
    }
    case 'jump': case 'land': burst(x, y, 5, ['#fff8ea'], { v: 60, up: 10, g: 0, life: 0.3, s: 3 }); break;
    case 'smash': burst(x, y, 14, ['#c4935a', '#e3c08c', '#8f6433'], { v: 280, s: 8, life: 0.8, up: 130, g: 900 }); if (!calm) shake = 7; break;
    case 'splash': burst(x, y, 6, ['#8fcbe4'], { v: 90, s: 3 }); break;
    case 'hurt': if (!calm) shake = 9; burst(x, y, 10, ['#c23b32', '#ffd66b']); break;
    case 'grab': case 'knock': if (!calm) shake = 5; burst(x, y, 12, ['#fff', '#ffd66b'], { v: 200 }); break;
    case 'free': burst(x, y, 7, ['#fff8ea'], { up: 120 }); break;
    case 'clunk': burst(x, y, 12, ['#ffd66b', '#9aa0aa']); break;
    case 'coo': burst(x, y, 14, ['#a9b3c4', '#fff', '#66718a'], { g: 120, life: 0.9, v: 130 }); break;
    case 'boing': burst(x, y, 10, ['#7db661', '#fff'], { up: 160 }); break;
  }
}

// ---------- drawing ----------
function resize() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = Math.max(400, Math.min(1280, (r.width / r.height) * H));
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  scale = canvas.height / H;
  if (game) cam = camTarget();
}
new ResizeObserver(resize).observe(canvas); resize();

function sign(text, x, y) { // which way leads where
  c.font = `700 16px ${FONT}`; c.textAlign = 'center';
  const w = c.measureText(text).width + 26;
  art.box(c, x - w / 2, y - 21, w, 30, 15, 'rgba(255,250,238,.95)'); c.fillStyle = INK; c.fillText(text, x, y);
}
function drawWorld() {
  const { L, p } = game, t = game.t;
  c.fillStyle = '#2b2420'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(-cam.x + (shake > 0.3 ? Math.sin(clock * 90) * shake : 0), -cam.y);
  drawRoom(c, L, HOUSE);
  for (const e of game.ents) if (!e.held) { art.entity(c, e, t); if (e.on && e.daze > 0) art.stars(c, e, clock); }

  for (const who of [other(p.cat), p.cat]) {
    const a = anims[who];
    if (!a.pose) continue;
    c.save(); c.translate(a.x, a.y);
    if (who === p.cat) {
      if (p.inv > 0 && p.pounce <= 0 && Math.sin(clock * 40) > 0.3) c.globalAlpha = 0.35;
      if (poof > 0) { const k = 1 + Math.sin((poof / 0.25) * Math.PI) * 0.18; c.scale(k, k); }
    }
    if (a.pose !== 'air' && a.pose !== 'drop' && a.pose !== 'pounce') art.disc(c, 0, 0, 27, 'rgba(50,30,20,.2)', 4);
    drawCat(c, who, a); c.restore();
  }
  if (p.held >= 0) { // the catch, and how long he can hang on
    const e = game.ents[p.held], k = p.holdT / CATS[p.cat].hold, x = p.x + p.w / 2 - 25, y = p.y - 42;
    c.save(); c.translate(Math.sin(clock * (k < 0.3 ? 60 : 25)) * (k < 0.3 ? 2.5 : 1), 0); art.entity(c, e, t); c.restore();
    art.box(c, x - 2, y - 2, 54, 10, 5, '#3b2c22'); art.box(c, x, y, Math.max(6, 50 * k), 6, 3, k < 0.3 ? '#e4573d' : '#ffd66b');
  }
  for (const d of game.drops) art.disc(c, d.x + 7, d.y + 6, 8, '#6fbbe0', 6);
  for (const b of bits) { c.save(); c.globalAlpha = Math.max(0, b.life / b.max); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.color; c.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); c.restore(); }
  drawFront(c, L);
  if (poof > -0.7) { // point out who you are now
    const y = p.y - 34 - Math.abs(Math.sin(clock * 7)) * 7, x = p.x + p.w / 2;
    c.globalAlpha = Math.min(1, (poof + 0.7) * 3); c.fillStyle = '#ffd66b'; c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 10, y - 12); c.lineTo(x + 10, y - 12); c.lineTo(x, y); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1;
  }
  const mid = p.x + p.w / 2, door = doorHere(L, p);
  if (door) sign(`↑ ${HOUSE[door.to].name}`, door.x, Math.min(p.y - 44, -DOOR_H * T * 0.42));
  if (L.exits.left && mid < 3 * T) sign(`← ${HOUSE[L.exits.left].name}`, 1.4 * T, -3.4 * T);
  if (L.exits.right && mid > L.w - 3 * T) sign(`${HOUSE[L.exits.right].name} →`, L.w - 1.4 * T, -3.4 * T);
  c.restore();
}
function drawHud() {
  const who = game.p.cat;
  art.box(c, 14, 12, 196, 56, 28, 'rgba(255,250,238,.94)');
  c.save(); c.translate(46, 45); c.scale(1.35, 1.35); drawHead(c, who); c.restore();
  c.fillStyle = INK; c.textAlign = 'left'; c.font = `800 18px ${FONT}`; c.fillText(who === 'ikatz' ? 'Ikatz' : 'Euri', 80, 36);
  c.font = `400 15px ${FONT}`; c.fillText(game.L.name, 80, 56);
}
function drawTitle() {
  art.backdrop(c, { theme: 'living' }, { x: 0, y: 110 - H }, W, H, clock);
  c.save(); c.translate(0, H - 110);
  art.solid(c, { style: 'floor', x: 0, y: 0, w: Math.ceil(W / 96) * 96, h: 200 }, 'living');
  const x = Math.min(60, W * 0.05), r = W - x - 250;
  art.decor(c, { type: 'plant', x, y: 0 });
  art.decor(c, { type: 'sofa', x: r, y: 0, w: 240 });
  for (const [who, px, py, face] of [['ikatz', r + 78, -50, 1], ['euri', r + 166, -50, -1]]) {
    c.save(); c.translate(px, py); c.scale(1.3, 1.3);
    drawCat(c, who, { t: clock + (face > 0 ? 0 : 1.7), face, pose: 'sit', blink: (clock + (face > 0 ? 0 : 1.7)) % 3.7 < 0.13 }); c.restore();
  }
  c.restore();
}


let prev = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - prev) / 1000); prev = now;
  while (acc >= DT) { if (mode !== 'pause') tick(); acc -= DT; }
  c.setTransform(scale, 0, 0, scale, 0, 0);
  if (canvas.width / scale > W) c.scale(canvas.width / scale / W, 1);
  if (game) {
    drawWorld(); drawHud();
    if (dark > 0) { c.fillStyle = `rgba(28,22,19,${dark})`; c.fillRect(0, 0, W, H); }
  } else drawTitle();
  requestAnimationFrame(frame);
}
title();
requestAnimationFrame(frame);

// For automated checks from the console: __game.state(), __game.go('toilet', tileX, height)
window.__game = {
  state: () => game, mode: () => mode, anims, start,
  go(id, x, h = 0) { enter(id, { x: x * T, face: 1 }, game.p.cat); game.p.y = -h * T - game.p.h; resetTrail(); cam = camTarget(); },
};
