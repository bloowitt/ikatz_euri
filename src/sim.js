// Game rules. No DOM, no drawing: state in, state out, so it can be tested in Node.
import { T } from './levels.js';

export const LIVES = 7; // In Spain cats get seven, not nine.
export const DT = 1 / 60;
const P = {
  w: 40, h: 36, run: 300, accel: 2600, airAccel: 1900, friction: 2800,
  gravity: 2400, fall: 900, cut: 0.45,
  push: 110, coyote: 0.1, buffer: 0.12, pounceCd: 0.35, daze: 1.5,
};
// How the cats differ. Euri's take-off speed gives exactly 1.5x Ikatz's jump height.
export const CATS = {
  ikatz: { jump: 830, pounceV: 760, pounceT: 0.32, hold: 5 },
  euri: { jump: 1012, pounceV: 600, pounceT: 0.23, hold: 0 },
};

export function newGame(L, from, cat = 'ikatz') {
  const bed = from ?? { x: L.start * T, y: 0 };
  const p = {
    x: bed.x, y: bed.y - P.h, w: P.w, h: P.h, vx: 0, vy: 0, face: 1, cat,
    grounded: true, ride: -1, coyote: 0, buffer: 0, canPounce: true, pounce: 0, cd: 0, inv: 0, hurt: 0, drop: 0,
    held: -1, holdT: 0,
  };
  return {
    L, t: 0, p, lives: LIVES, over: false, won: false,
    ents: structuredClone(L.ents), drops: [],
    treats: L.treats.map(() => false), cans: L.cans.map(() => false),
    safe: { x: p.x, y: p.y }, bed, events: [],
  };
}

export function cloneGame(s) {
  const { L, ...rest } = s;
  return { L, ...structuredClone(rest) };
}

const hit = (a, b, m = 0) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.h && a.y + a.h > b.y;
// Touching is not overlapping: without this margin, rounding errors put resting feet "inside" the floor.
const SKIN = 0.01;
const overlaps = (a, b) => a.x < b.x + b.w - SKIN && a.x + a.w > b.x + SKIN && a.y < b.y + b.h - SKIN && a.y + a.h > b.y + SKIN;
const isWall = e => (e.type === 'crate' && e.on) || e.type === 'box';
const isRide = e => e.type === 'mover' || (e.type === 'roomba' && !e.held);
const isPrey = e => e.on && (e.type === 'roomba' || e.type === 'spray' || e.type === 'pigeon');
const helpless = e => e.held || e.daze > 0;

export function burnerState(e, t) {
  const c = (t + e.phase) % 3.2;
  return c > 1.9 ? 'on' : c > 1.2 ? 'warn' : 'off';
}

export function step(s, inp) {
  if (s.over || s.won) return;
  const { p, L } = s, dt = DT, cat = CATS[p.cat];
  const say = (type, x = p.x + p.w / 2, y = p.y + p.h / 2) => s.events.push({ type, x, y });
  s.t += dt;

  // --- moving things first, so riders are carried by this frame's motion
  s.ents.forEach((e, i) => {
    const ox = e.x, oy = e.y;
    if (e.vy !== undefined) drop(s, e, say);
    if (e.daze > 0) e.daze -= dt;
    if (isPrey(e) && helpless(e)) return;
    if (e.type === 'roomba' && e.on) {
      e.x += e.v * dt;
      if (e.x > e.x1) { e.x = e.x1; e.v = -Math.abs(e.v); }
      if (e.x < e.x0) { e.x = e.x0; e.v = Math.abs(e.v); }
    } else if (e.type === 'mover') {
      const k = (1 - Math.cos((s.t / e.period) * Math.PI * 2)) / 2;
      e.x = e.x0 + e.dx * k; e.y = e.y0 + e.dy * k;
    } else if (e.type === 'pigeon' && e.on) {
      // Head for its usual loop at a limited speed, so a freed bird flies home rather than jumping there.
      const tx = e.cx + Math.sin(s.t * 1.3 + e.cx) * e.r - e.x, ty = e.cy + Math.sin(s.t * 2.9) * 12 - e.y;
      const d = Math.hypot(tx, ty), k = d > 5 ? 5 / d : 1;
      e.x += tx * k; e.y += ty * k;
      e.dir = Math.cos(s.t * 1.3 + e.cx) > 0 ? 1 : -1;
    } else if (e.type === 'burner') {
      e.on = burnerState(e, s.t) === 'on';
    } else if (e.type === 'spray' && e.on) {
      const d = p.x - e.x;
      e.dir = d > 0 ? 1 : -1;
      e.cd -= dt;
      if (e.cd <= 0 && Math.abs(d) < 9 * T && Math.abs(p.y - e.y) < 5 * T) {
        e.cd = 2.1;
        s.drops.push({ x: e.x + e.w / 2 + e.dir * 16 - 7, y: e.y + 4, w: 14, h: 12, vx: e.dir * 270, vy: -90, life: 2.2 });
        say('spray', e.x, e.y);
      }
    }
    if (p.ride === i) {
      moveX(s, e.x - ox);
      p.y += e.y - oy;
    }
  });

  // --- timers
  p.coyote = p.grounded ? P.coyote : p.coyote - dt;
  p.buffer = inp.jumpP ? P.buffer : p.buffer - dt;
  p.cd -= dt; p.inv -= dt; p.hurt -= dt; p.drop -= dt;
  if (p.held >= 0 && (p.holdT -= dt) <= 0) release(s, say);

  // --- switch cat: control passes to the other one, where they stand (inp.mate, their feet)
  if (inp.swapP && p.pounce <= 0) {
    release(s, say);
    say('swap');
    p.cat = p.cat === 'ikatz' ? 'euri' : 'ikatz';
    if (inp.mate) Object.assign(p, { x: inp.mate.x - p.w / 2, y: inp.mate.y - p.h, vx: 0, vy: 0, face: inp.mate.face, ride: -1 });
    return;
  }

  // --- pounce: once per jump
  if (inp.actP && p.cd <= 0 && p.pounce <= 0 && p.canPounce && p.hurt <= 0) {
    p.pounce = cat.pounceT; p.vy = 0; p.canPounce = false;
    if (!!inp.right !== !!inp.left) p.face = inp.right ? 1 : -1;
    say('pounce');
  }

  // --- horizontal
  const dir = p.hurt > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (p.pounce > 0) {
    p.pounce -= dt;
    p.vx = p.face * cat.pounceV; p.vy = 0;
    if (p.pounce <= 0) { p.cd = P.pounceCd; p.vx = p.face * P.run; }
  } else if (dir) {
    p.face = dir;
    const a = (p.grounded ? P.accel : P.airAccel) * dt;
    p.vx += Math.max(-a, Math.min(a, dir * P.run - p.vx));
  } else {
    const f = P.friction * (p.grounded ? 1 : 0.4) * dt;
    p.vx = Math.abs(p.vx) < f ? 0 : p.vx - Math.sign(p.vx) * f;
  }

  // --- push a box: slowly, from the floor
  if (dir && p.grounded && p.pounce <= 0) for (const e of s.ents) {
    if (e.type !== 'box' || p.y + p.h < e.y + e.h - 2 || Math.abs(dir > 0 ? e.x - p.x - p.w : p.x - e.x - e.w) > 1) continue;
    const x = Math.max(e.min, Math.min(e.max, e.x + dir * P.push * dt));
    if (x === e.x) continue;
    e.x = x; p.vx = dir * P.push;
    if ((e.scrape = (e.scrape ?? 0) - dt) <= 0) { e.scrape = 0.22; say('push', e.x + (dir > 0 ? 0 : e.w), 0); }
  }

  // --- jump (release first, so a quick re-press isn't cut short)
  if (inp.jumpR && p.vy < -200) p.vy *= P.cut;
  if (inp.downP && p.grounded) p.drop = 0.16; // slip through a ledge; one press, one ledge
  if (p.buffer > 0 && p.pounce <= 0) {
    if (p.coyote > 0) {
      p.vy = -cat.jump; p.coyote = 0; p.buffer = 0; p.grounded = false; p.ride = -1;
      say('jump', p.x + p.w / 2, p.y + p.h);
    }
  }
  if (p.pounce <= 0) p.vy = Math.min(P.fall, p.vy + P.gravity * dt);

  // --- smash boxes before colliding with them
  if (p.pounce > 0) {
    const reach = { x: p.x + (p.face > 0 ? 0 : -16), y: p.y - 40, w: p.w + 16, h: p.h + 80 };
    for (const e of s.ents) {
      if (e.type === 'crate' && isWall(e) && hit(reach, e)) { e.on = false; say('smash', e.x + e.w / 2, e.y + e.h / 2); }
    }
  }

  const wasAir = !p.grounded, fallV = p.vy;
  moveX(s, p.vx * dt);
  moveY(s, p.vy * dt);
  if (p.drop > 0 && !wasAir && !p.grounded) say('drop', p.x + p.w / 2, p.y + p.h);
  if (p.grounded && wasAir && fallV > 250) say('land', p.x + p.w / 2, p.y + p.h);
  if (p.grounded && p.pounce <= 0) p.canPounce = true;

  // --- interactions
  s.ents.forEach((e, i) => interact(s, e, i, say));
  if (p.held >= 0) { // carried in the jaws
    const e = s.ents[p.held];
    e.x = p.x + p.w / 2 + p.face * 34 - e.w / 2; e.y = p.y + 16 - e.h / 2;
  }
  for (const d of s.drops) {
    d.vy += 260 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
    if (hit(p, d)) {
      if (p.pounce <= 0) hurt(s, Math.sign(d.vx), say);
      d.life = 0;
    } else if (L.solids.some(q => q.solid && hit(d, q))) d.life = 0;
    if (d.life <= 0) say('splash', d.x, d.y);
  }
  s.drops = s.drops.filter(d => d.life > 0);

  const near = (o, r) => Math.abs(o.x - p.x - p.w / 2) < r + p.w / 2 && Math.abs(o.y - p.y - p.h / 2) < r + p.h / 2;
  L.treats.forEach((o, i) => { if (!s.treats[i] && near(o, 14)) { s.treats[i] = true; say('treat', o.x, o.y); } });
  L.cans.forEach((o, i) => { if (!s.cans[i] && near(o, 18)) { s.cans[i] = true; say('can', o.x, o.y); } });

  // --- remember the last firm footing, for falls
  if (p.grounded && p.ride < 0 && p.hurt <= 0) {
    const foot = p.y + p.h, firm = x => L.solids.some(q => q.solid && Math.abs(q.y - foot) < 1 && x > q.x && x < q.x + q.w);
    const stove = s.ents.some(e => e.type === 'burner' && Math.abs(e.y + e.h - foot) < 2 && p.x < e.x + e.w + 30 && p.x + p.w > e.x - 30);
    if (!stove && firm(p.x - 12) && firm(p.x + p.w + 12)) s.safe = { x: p.x, y: p.y };
  }
  if (p.y > -L.killH * T) {
    say('fall');
    release(s, say);
    loseLife(s, say);
    Object.assign(p, { x: s.safe.x, y: s.safe.y, vx: 0, vy: 0, pounce: 0, hurt: 0.25, inv: 1.6, grounded: false, ride: -1 });
  }
}

// Ikatz bites and hangs on; Euri only bowls them over.
function pounceOn(s, e, i, say) {
  const { p } = s, { hold } = CATS[p.cat];
  if (hold && p.held < 0) {
    p.held = i; p.holdT = hold; e.held = true; delete e.vy;
    say('grab', e.x + e.w / 2, e.y + e.h / 2);
  } else {
    e.daze = P.daze;
    say('knock', e.x + e.w / 2, e.y + e.h / 2);
  }
}

function release(s, say) {
  const { p } = s;
  if (p.held < 0) return;
  const e = s.ents[p.held];
  p.held = -1; e.held = false; e.daze = P.daze;
  e.x = p.x + p.w / 2 - e.w / 2; e.y = p.y + p.h - e.h;
  if (e.type !== 'pigeon') e.vy = 0; // birds fly off; the rest fall
  say('free', e.x + e.w / 2, e.y);
}

// A dropped victim falls to the nearest surface and carries on from there.
function drop(s, e, say) {
  e.vy = Math.min(P.fall, e.vy + P.gravity * DT);
  const foot = e.y + e.h, mid = e.x + e.w / 2;
  e.y += e.vy * DT;
  const under = s.L.solids.find(q => mid > q.x && mid < q.x + q.w && foot <= q.y + 1 && e.y + e.h >= q.y);
  if (under) {
    e.y = under.y - e.h; delete e.vy;
    if (e.type === 'roomba') { // a new patrol, between whatever is on either side
      let lo = under.x, hi = under.x + under.w;
      for (const q of [...s.L.solids.filter(q => q.solid), ...s.ents.filter(isWall)]) {
        if (q === under || q.y >= e.y + e.h - 1 || q.y + q.h <= e.y) continue;
        if (q.x + q.w <= mid) lo = Math.max(lo, q.x + q.w); else if (q.x >= mid) hi = Math.min(hi, q.x);
      }
      e.x0 = Math.max(lo, mid - 3 * T); e.x1 = Math.max(e.x0, Math.min(hi, mid + 3 * T) - e.w);
      e.x = Math.max(e.x0, Math.min(e.x1, e.x));
    }
  } else if (e.y > -s.L.killH * T) { e.on = false; delete e.vy; say('splash', mid, e.y); }
}

function interact(s, e, i, say) {
  const { p } = s;
  if (e.held || !hit(p, e, 4)) return;
  if (isPrey(e) && p.pounce > 0) { if (!helpless(e)) pounceOn(s, e, i, say); return; }
  if (isPrey(e) && helpless(e)) return;
  const stomp = p.vy > 60 && p.y + p.h - e.y < 26;
  const bounce = () => { p.vy = -560; p.canPounce = true; p.grounded = false; };
  const away = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
  switch (e.type) {
    case 'cucumber':
      if (p.vy < -300) break;
      Object.assign(p, { vy: -1320, grounded: false, coyote: 0, canPounce: true, pounce: 0, ride: -1 });
      say('boing', e.x + e.w / 2, e.y);
      break;
    case 'roomba':
      if (!e.on || p.y + p.h <= e.y + 8) break;
      hurt(s, away, say);
      break;
    case 'spray':
    case 'pigeon':
      if (!e.on) break;
      if (stomp) {
        e.on = false; say(e.type === 'pigeon' ? 'coo' : 'clunk', e.x + e.w / 2, e.y + e.h / 2);
        bounce();
      } else hurt(s, away, say);
      break;
    case 'burner':
      // Stings, but never blocks or launches: you keep running, briefly safe.
      if (e.on && p.pounce <= 0 && p.inv <= 0 && p.x + p.w > e.x + 14 && p.x < e.x + e.w - 14) {
        p.inv = 1.4; say('hurt'); loseLife(s, say);
      }
      break;
    case 'bed':
      if (!e.on) {
        e.on = true; s.bed = { x: e.x + 16, y: e.y + e.h }; s.lives = LIVES;
        say('bed', e.x + e.w / 2, e.y);
      }
      break;
    case 'goal':
      if (p.grounded) { s.won = true; say('win', e.x + e.w / 2, e.y); }
  }
}

function hurt(s, dir, say) {
  const { p } = s;
  if (p.inv > 0) return false;
  Object.assign(p, { inv: 1.4, hurt: 0.28, vx: dir * 260, vy: -330, grounded: false, ride: -1 });
  say('hurt');
  release(s, say);
  loseLife(s, say);
  return true;
}

function loseLife(s, say) {
  s.lives--;
  if (s.lives <= 0) { s.over = true; say('over'); }
}

function moveX(s, dx) {
  const { p } = s;
  p.x += dx;
  const block = q => {
    if (!overlaps(p, q)) return;
    p.x = dx > 0 ? q.x - p.w : q.x + q.w;
    p.vx = 0;
  };
  if (!dx) return;
  for (const q of s.L.solids) if (q.solid) block(q);
  for (const e of s.ents) if (isWall(e)) block(e);
}

function moveY(s, dy) {
  const { p } = s, oldFoot = p.y + p.h;
  p.y += dy; p.grounded = false;
  const oldRide = p.ride; p.ride = -1;
  const land = (q, ride = -1) => { p.y = q.y - p.h; p.vy = 0; p.grounded = true; p.ride = ride; };
  const full = q => {
    if (!overlaps(p, q)) return;
    if (dy >= 0) land(q); else { p.y = q.y + q.h; p.vy = 0; }
  };
  const top = (q, ride) => {
    if (dy < 0 || p.drop > 0) return;
    const slack = ride === oldRide && ride >= 0 ? 8 : 1;
    if (p.x + p.w > q.x && p.x < q.x + q.w && oldFoot <= q.y + slack && p.y + p.h >= q.y) land(q, ride);
  };
  for (const q of s.L.solids) q.solid ? full(q) : top(q);
  s.ents.forEach((e, i) => { if (isWall(e)) full(e); else if (isRide(e)) top(e, i); });
}
