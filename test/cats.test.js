// The rules that set the two cats apart.
import { LEVELS, T } from '../src/levels.js';
import { newGame, step } from '../src/sim.js';

let failed = false;
const check = (ok, text) => { failed ||= !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
const run = (s, frames, inp = {}) => { for (let i = 0; i < frames; i++) step(s, i ? { ...inp, jumpP: false, actP: false } : inp); };
const settled = (cat, x = 4) => { const s = newGame(LEVELS[0], { x: x * T, y: 0 }, cat); run(s, 5); return s; };

const height = cat => {
  const s = settled(cat), y = s.p.y; let top = 0;
  step(s, { jumpP: true });
  for (let i = 0; i < 90; i++) { step(s, { jumpP: i === 20 }); top = Math.max(top, y - s.p.y); } // second press must do nothing
  return top;
};
const hi = height('ikatz'), he = height('euri');
check(Math.abs(he / hi - 1.5) < 0.01, `Euri jumps ${(he / hi).toFixed(3)}x as high as Ikatz (${(hi / T).toFixed(2)} and ${(he / T).toFixed(2)} tiles), no double jump`);

const reach = cat => { const s = settled(cat), x = s.p.x; step(s, { actP: true }); while (s.p.pounce > 0) step(s, {}); return s.p.x - x; };
check(reach('ikatz') > reach('euri') * 1.3, `pounce reach: Ikatz ${reach('ikatz').toFixed(0)}px, Euri ${reach('euri').toFixed(0)}px`);

for (const type of ['roomba', 'pigeon', 'spray']) for (const cat of ['ikatz', 'euri']) {
  const s = settled(cat, 50), proto = LEVELS.flatMap(l => l.ents).find(e => e.type === type);
  const e = { ...structuredClone(proto), x: s.p.x + 90, y: -proto.h };
  Object.assign(e, type === 'roomba' ? { x0: e.x - 90, x1: e.x + 90 } : {}, type === 'pigeon' ? { cx: e.x, cy: e.y - 90 } : {});
  s.ents = [e];
  step(s, { actP: true });
  let held = 0, dazed = 0;
  for (let i = 0; i < 60 * 8; i++) { step(s, {}); held += !!e.held; dazed += !e.held && e.daze > 0; if (e.held && e.on) s.p.inv = 0; if (!e.held && held && dazed > 80) break; if (!held && dazed > 80) break; }
  const want = cat === 'ikatz' ? 5 : 0;
  check(Math.abs(held / 60 - want) < 0.05 && dazed > 0 && s.lives === 7 && e.on, `${cat} pounces on ${type}: held ${(held / 60).toFixed(2)}s, then dazed, no damage taken`);
}
for (const cat of ['ikatz', 'euri']) { // the living room cat tree has ledges at 6, 4.5 (other side), 3 and 1.5
  const s = newGame(LEVELS[0], { x: 23.6 * T, y: -6 * T }, cat), feet = () => -(s.p.y + s.p.h) / T, stops = [];
  run(s, 5); stops.push(feet());
  for (let i = 0; i < 6; i++) { step(s, { downP: true }); run(s, 50); stops.push(feet()); }
  const want = [6, 4.5, 3, 1.5, 0, 0, 0];
  check(stops.every((v, i) => Math.abs(v - want[i]) < 0.01), `${cat} gets down one ledge per press: ${stops.map(v => v.toFixed(1)).join(' > ')}`);
}
process.exit(failed ? 1 : 0);
