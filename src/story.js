// The script. A scene is a list of steps; each one steers the cat with the same inputs a player has,
// so scenes obey the real physics. Positions are in tiles.
//   wait: seconds            walk: to this x             jump: straight up, or with dir -1 / 1
//   face: -1 / 1             emote: a mark over the head think: a thought, until a key or time passes
import { T } from './levels.js';

export const INTRO = [
  { wait: 1.7 },
  { emote: '!', wait: 0.9 },
  { walk: 15.7 }, { wait: 0.35 },
  { jump: 0 }, { wait: 0.3 },
  { jump: 0 }, { wait: 0.45 },
  { walk: 12.6 }, { face: 1 }, { wait: 0.35 },
  { walk: 14.6, run: true }, { jump: 1 }, { wait: 0.6 },
  { walk: 14.6 }, { face: 1 }, { emote: '…', wait: 1.1 },
  { think: 'I cannot get there, but I know someone who can!' },
  { think: "My brother Euri. Let's find him!" },
  { wait: 0.3 },
];

export class Scene {
  constructor(steps) { this.steps = steps; this.i = 0; this.t = 0; }
  get step() { return this.steps[this.i]; }
  get done() { return this.i >= this.steps.length; }
  get thought() { return this.step?.think; }
  next() { this.i++; this.t = 0; }
  hurry() { if (this.thought && this.t > 0.25) this.next(); } // the player has read it
  skip() { this.i = this.steps.length; }

  // The inputs for this tick.
  drive(game) {
    const { p } = game, s = this.step, first = this.t === 0, mid = p.x + p.w / 2;
    if (!s) return {};
    this.t += 1 / 60;
    if (s.face) { p.face = s.face; this.next(); return {}; }
    if (s.walk !== undefined) {
      const gap = s.walk * T - mid;
      if (Math.abs(gap) > (s.run ? 6 : 14) && this.t < 6) return { right: gap > 0, left: gap < 0 };
      this.next();
      return s.run ? { right: gap > 0, left: gap < 0 } : {}; // run straight into the next step
    }
    if (s.jump !== undefined) {
      if (!first && this.t > 0.15 && p.grounded) { this.next(); return {}; }
      return { jumpP: first, right: s.jump > 0, left: s.jump < 0 };
    }
    if (this.t >= (s.think ? Math.max(3.5, s.think.length * 0.085) : s.wait)) this.next();
    return {};
  }
}
