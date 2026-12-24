// A lit burner should sting, not act like a wall or a trampoline.
import { LEVELS, T } from '../src/levels.js';
import { newGame, step, burnerState } from '../src/sim.js';

let failed = false;
const check = (ok, text) => { failed ||= !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
const L = LEVELS[1];

L.ents.filter(e => e.type === 'burner').forEach((b, n) => {
  for (const dir of [1, -1]) {
    const s = newGame(L), p = s.p, top = b.y + b.h;
    while (burnerState(b, s.t) !== 'on') s.t += 1 / 60; // freshly lit
    Object.assign(p, { x: dir > 0 ? b.x - p.w - 6 : b.x + b.w + 6, y: top - p.h, vx: dir * 300 });
    let back = 0, high = 0, x = p.x, firstHit = null;
    for (let f = 0; f < 45; f++) {
      step(s, { right: dir > 0, left: dir < 0 });
      if (firstHit === null && s.lives < 7) firstHit = dir > 0 ? p.x + p.w - b.x : b.x + b.w - p.x;
      back = Math.max(back, (x - p.x) * dir); x = p.x;
      high = Math.max(high, top - p.y - p.h);
    }
    const crossed = dir > 0 ? p.x > b.x + b.w : p.x + p.w < b.x;
    check(s.lives === 6 && back === 0 && high < 20 && crossed,
      `burner ${n + 1} ${dir > 0 ? '->' : '<-'}: lives ${s.lives}, stung ${firstHit?.toFixed(0)}px in, thrown back ${back.toFixed(1)}px/frame, up ${high.toFixed(0)}px, crossed ${crossed}`);
  }
});
process.exit(failed ? 1 : 0);
