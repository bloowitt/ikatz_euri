import { T } from './levels.js';
import { HOUSE, START, CARRIER, DOOR_H, doorHere, wayOut, arrival } from './house.js';
import { INTRO, MEET, Scene, hitsCarrier } from './story.js';
import { newGame, step, DT, CATS } from './sim.js';
import * as smoothCats from './cats.js';
import * as pixelCats from './pixelcats.js';
import * as art from './scenery.js';
import { drawRoom, drawFront, drawCarrier, setClock } from './rooms.js';
import { play, unlock, toggleMute } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), c = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = 540, INK = '#3b2c22', FONT = '"Trebuchet MS", ui-rounded, sans-serif';
let W = 960, scale = 1;
let mode = 'scene', game = null, clock = 0, shake = 0, poof = 0; // mode: scene, play, door (changing room), pause
let cam = { x: 0, y: 110 - H }, bits = [], trail = [], meowT = { ikatz: 0, euri: 0 };
let passage = null, dark = 0, lift = 0.22; // the room change in progress, how dark the screen is, and how long it takes to clear
const anims = { ikatz: fresh(), euri: fresh() };
function fresh() { return { x: 0, y: 0, face: 1, phase: 0, idle: 0, drop: -1 }; } // drop: seconds into a ledge drop, or -1

// ---------- saved choices ----------
let save = { cats: 'pixel' };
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
  if (mode === 'scene' && !e.repeat) {
    if (e.code === 'Escape') return scene.skip();
    if (KEYS[e.code] || e.code === 'Enter') { e.preventDefault(); return scene.hurry(); }
  }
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
canvas.addEventListener('pointerdown', () => scene?.hurry());
for (const b of document.querySelectorAll('#touch button')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); down(b.dataset.k); });
  for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => up(b.dataset.k));
}
function mute() { const m = toggleMute(); $('mute').textContent = m ? 'Sound off' : 'Sound on'; }
$('mute').onclick = () => { mute(); $('mute').blur(); };

// ---------- screens ----------
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('touch').hidden = !!id || mode === 'scene';
  $('skip').hidden = !!id || mode !== 'scene';
  $('swap').hidden = $('swapKey').hidden = !euri;
  $('keys').hidden = !(mode === 'play' && !id && hintT > 0);
  if (id) $(id).querySelector('.main').focus(); else document.activeElement?.blur();
}
function pause() { mode = 'pause'; clearInput(); show('pause'); }
function resume() { mode = 'play'; clearInput(); show(null); }

// ---------- the story ----------
let scene = null;            // the scene being acted out, in mode 'scene'
let euri = false;            // has Euri been found? Until then Ikatz is on his own
let opened = false;          // is the carrier open?
let callT = 0, rattle = 0;   // seconds to Euri's next meow, and how long the carrier still shakes
let hintT = 0;               // seconds left on the key reminder

function begin() { // Kitchen, fade from black.
  passage = null; clearInput(); euri = opened = false; hintT = 0; kitchenDoor.shut = false;
  enter(START.room, { x: START.x * T, face: 1 }, 'ikatz');
  dark = 1; lift = 1.8; act(INTRO);
}
function act(steps) { scene = new Scene(steps); mode = 'scene'; clearInput(); show(null); }
function curtain() { scene = null; mode = 'play'; clearInput(); hintT = 14; show(null); }
function openCarrier() {
  const p = game.p; opened = true;
  Object.assign(p, { pounce: 0, vx: -p.face * 150, vy: -220 }); // he bounces off
  burst(CARRIER.x + CARRIER.w / 2, CARRIER.y + CARRIER.h / 2, 14, ['#e8ebec', '#ffd66b', '#c23b32'], { v: 220, up: 110 });
  play('knock'); if (!calm) shake = 6;
  act(MEET);
}
function letOut() { // Euri hops down and joins his brother
  const x = CARRIER.x + CARRIER.w / 2, y = CARRIER.y + CARRIER.h, f = feet(game.p);
  euri = opened = true; trail = [{ ...f, air: false }]; hop = { t: 0, vy: 0 };
  Object.assign(anims.euri, fresh(), { x, y, face: Math.sign(f.x - x) || 1, drop: 0 });
  game.p.face = Math.sign(x - f.x) || 1;
  meowT.euri = 0.5; play('meow', 'euri');
}
const kitchenDoor = HOUSE.hallway.doors.find(d => d.to === 'kitchen');
function shutKitchen() { kitchenDoor.shut = true; play('slam'); if (!calm) shake = 5; }
function callOut() { // shut in, he meows and rattles the door
  rattle -= DT;
  if (game.L.id !== CARRIER.room || (callT -= DT) > 0) return;
  callT = 3.6; rattle = 0.5; meowT.euri = 0.5; play('meow', 'euri');
}
$('skip').onclick = () => { scene?.skip(); $('skip').blur(); };
$('resume').onclick = resume;
$('again').onclick = begin;

// ---------- moving between rooms ----------
const FADE = 0.16;
function enter(id, at, who) {
  const was = game?.p;
  game = newGame(HOUSE[id], { x: at.x, y: 0 }, who);
  game.p.face = at.face ?? at.turn ?? was?.face ?? 1;
  if (was && at.face) game.p.vx = was.vx; // keep walking through side passages
  bits = []; resetTrail(); cam = camTarget(); callT = 0.7; rattle = 0;
}
function travel(to, door) {
  passage = { to, from: game.L.id, t: 0 }; mode = 'door';
  if (door) play('door');
}
function pass() {
  passage.t += DT; dark = Math.min(1, passage.t / FADE);
  if (passage.t < FADE) return;
  const { to, from } = passage;
  passage = null; lift = 0.22; mode = 'play';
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
  dark = Math.max(0, dark - DT / lift);
  if (hintT > 0 && (hintT -= DT) <= 0) $('keys').hidden = true;
  const door = doorHere(game.L, game.p);
  $('up').hidden = !door;
  for (const d of game.L.doors) d.slide += ((d === door ? 1 : 0) - d.slide) * 0.12; // sliding doors open as you come close
  const up = pressed.up && door, jump = pressed.jump || (pressed.up && !door);
  if (up && door.shut) { door.knock = 0.35; play('knock'); }
  if (door?.knock > 0) door.knock -= DT;
  const mate = anims[other(game.p.cat)];
  const canTrade = euri && !hop && Math.abs(mate.x - feet(game.p).x) < 700 && firm(mate.x, mate.y);
  const lead = { ...feet(game.p), air: !game.p.grounded };
  step(game, scene ? scene.drive(game) : {
    left: held.left, right: held.right, downP: pressed.down,
    jumpP: jump, jumpR: released.jump || released.up, actP: pressed.act,
    swapP: pressed.swap && euri, mate: canTrade ? { x: mate.x, y: mate.y, face: mate.face } : undefined,
  });
  for (const k in pressed) delete pressed[k];
  for (const k in released) delete released[k];
  for (const e of game.events.splice(0)) {
    if (e.type === 'swap') { poof = 0.25; meowT[game.p.cat] = 0.4; hop = null; if (canTrade) trail = [lead]; }
    react(e);
  }
  if (!opened) { if (hitsCarrier(game.L.id, game.p)) openCarrier(); else callOut(); }
  for (const cue of scene?.cues.splice(0) ?? []) if (cue === 'euri') letOut(); else shutKitchen();
  if (scene?.done) curtain();
  const to = wayOut(game.L, game.p, up);
  if (to) return travel(to, up);
  const p = game.p, f = feet(p);
  follow();
  animate(p.cat, f.x, f.y, p.face, p.grounded, p.vy, DT, p.hurt > 0 ? 'hurt' : p.pounce > 0 ? 'pounce' : undefined);
  if (euri) tagAlong(p, f);
  const tgt = camTarget();
  cam.x += (tgt.x - cam.x) * 0.1;
}
function tagAlong(p, f) {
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
      if (euri && Math.abs(tag.y - lead.y) < 4) hop = { t: 0, vy: 0 };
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
  if (L.id === CARRIER.room) drawCarrier(c, CARRIER, opened, rattle > 0 && !calm ? Math.sin(clock * 45) : 0, (x, y) => {
    if (euri) return;
    c.save(); c.translate(x - 4, y); c.scale(0.92, 0.92); drawCat(c, 'euri', { pose: 'sit', face: 1, t: clock, blink: clock % 3.7 < 0.13, meow: meowT.euri > 0 }); c.restore();
  });
  for (const e of game.ents) if (!e.held) { art.entity(c, e, t); if (e.on && e.daze > 0) art.stars(c, e, clock); }

  for (const who of euri ? [other(p.cat), p.cat] : [p.cat]) {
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
  if (scene) { drawScene(p); c.restore(); return; }
  const mid = p.x + p.w / 2, door = doorHere(L, p);
  if (door) sign(door.shut ? 'Closed' : `↑ ${HOUSE[door.to].name}`, door.x, Math.min(p.y - 44, -DOOR_H * T * 0.42));
  if (!opened && L.id === CARRIER.room && Math.abs(mid - CARRIER.x - CARRIER.w / 2) < 3 * T) sign(matchMedia('(pointer: coarse)').matches ? 'Jump, then Pounce!' : 'Jump, then X to pounce!', CARRIER.x + CARRIER.w / 2, CARRIER.y - 26);
  if (L.exits.left && mid < 3 * T) sign(`← ${HOUSE[L.exits.left].name}`, 1.4 * T, -3.4 * T);
  if (L.exits.right && mid > L.w - 3 * T) sign(`${HOUSE[L.exits.right].name} →`, L.w - 1.4 * T, -3.4 * T);
  c.restore();
}
function drawScene(p) { // marks and thoughts over the cat's head
  const x = p.x + p.w / 2, y = p.y - 26, s = scene.step, t = scene.t, pop = Math.min(1, t / 0.15);
  if (s?.emote) {
    c.save(); c.translate(x + 14, y - 8); c.scale(pop, pop); art.disc(c, 0, -14, 19, '#fffaee');
    c.fillStyle = s.emote === '…' ? INK : '#c23b32'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillText(s.emote, 0, s.emote === '…' ? -10 : -5); c.restore();
  }
  if (!s?.think) return;
  c.font = `700 19px ${FONT}`;
  const lines = ['']; // wrap
  for (const w of s.think.split(' ')) { const k = lines.length - 1; if (c.measureText(`${lines[k]} ${w}`).width > 250) lines.push(w); else lines[k] = `${lines[k]} ${w}`.trim(); }
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 56, h = lines.length * 26 + 40;
  const left = Math.max(cam.x + 14, Math.min(cam.x + W - w - 14, x - w * 0.76)), top = y - 58 - h; // to the left, so it doesn't hide what he is looking at
  c.save(); c.globalAlpha = pop;
  const cloud = (grow, fill) => {
    c.fillStyle = fill; c.beginPath(); c.roundRect(left - grow, top - grow, w + 2 * grow, h + 2 * grow, 34); c.fill();
    for (let i = 0, n = Math.round(w / 52); i < n; i++) for (const e of [top + 5, top + h - 5]) art.disc(c, left + 32 + (i * (w - 64)) / (n - 1), e, 24 + grow, fill, 15 + grow);
    art.disc(c, x + 8, y - 34, 10 + grow, fill, 8 + grow); art.disc(c, x + 3, y - 14, 5.5 + grow, fill, 4.5 + grow);
  };
  cloud(3, INK); cloud(0, '#fffdf6');
  c.fillStyle = INK; c.textAlign = 'center'; lines.forEach((l, i) => c.fillText(l, left + w / 2, top + 40 + i * 26));
  c.restore();
}
function drawHud() {
  const who = game.p.cat;
  art.box(c, 14, 12, 196, 56, 28, 'rgba(255,250,238,.94)');
  c.save(); c.translate(46, 45); c.scale(1.35, 1.35); drawHead(c, who); c.restore();
  c.fillStyle = INK; c.textAlign = 'left'; c.font = `800 18px ${FONT}`; c.fillText(who === 'ikatz' ? 'Ikatz' : 'Euri', 80, 36);
  c.font = `400 15px ${FONT}`; c.fillText(game.L.name, 80, 56);
}
let prev = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - prev) / 1000); prev = now;
  while (acc >= DT) { if (mode !== 'pause') tick(); acc -= DT; }
  c.setTransform(scale, 0, 0, scale, 0, 0);
  if (canvas.width / scale > W) c.scale(canvas.width / scale / W, 1);
  drawWorld(); if (!scene) drawHud();
  if (dark > 0) { c.fillStyle = `rgba(8,6,5,${dark})`; c.fillRect(0, 0, W, H); }
  requestAnimationFrame(frame);
}
begin();
requestAnimationFrame(frame);

// For automated checks from the console: __game.state(), __game.go('toilet', tileX, height)
window.__game = {
  state: () => game, mode: () => mode, scene: () => scene, anims, begin, joinEuri: letOut,
  go(id, x, h = 0) { enter(id, { x: x * T, face: 1 }, game.p.cat); dark = 0; game.p.y = -h * T - game.p.h; resetTrail(); cam = camTarget(); },
};
