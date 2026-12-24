// The script. A scene is a list of steps; each one steers the cat with the same inputs a player has,
// so scenes obey the real physics. Positions are in tiles.
//   wait: seconds            walk: to this x             jump: straight up, or with dir -1 / 1
//   cue: something main.js must do                      drop: down from a ledge
//   face: -1 / 1             emote: a mark over the head think: a thought from lang.js, until a key or time passes
import { T } from './levels.js';
import { CARRIER, HAM } from './house.js';
import { t } from './lang.js';

export const INTRO = [
  { wait: 1.7 },
  { emote: '!', wait: 0.9 },
  { walk: 15.7 }, { wait: 0.35 },
  { jump: 0 }, { wait: 0.3 },
  { jump: 0 }, { wait: 0.45 },
  { walk: 12.6 }, { face: 1 }, { wait: 0.35 },
  { walk: 14.6, run: true }, { jump: 1 }, { wait: 0.6 },
  { walk: 14.6 }, { face: 1 }, { emote: '…', wait: 1.1 },
  { think: 'cannotReach' },
  { think: 'findEuri' },
  { wait: 0.3 },
];

// Ikatz comes into the entrance hall and sees where Euri is.
export const SPOT = [{ walk: 9.4 }, { face: 1 }, { wait: 0.3 }, { emote: '!', wait: 0.9 }, { think: 'tooHigh' }];

// The carrier has crashed to the floor, still locked.
export const LOCKED = [
  { wait: 1.2 }, { emote: '…', wait: 0.9 },
  { think: 'needKey' },
];
export const LOCKED_WITH_KEY = [{ wait: 1.2 }, { think: 'haveKey' }];

// Ikatz has unlocked the carrier.
export const MEET = [
  { wait: 0.5 },
  { cue: 'euri' }, { wait: 0.8 }, // Euri hops out
  { emote: '♥', wait: 1.3 },
  { cue: 'slam' }, { emote: '!', wait: 1 }, // somewhere in the house, the kitchen door shuts
];

// The kitchen door is shut: the cats have to meow this many times in front of it.
export const MEOWS = 4;
export const SHUT = [{ think: 'meowDoor' }];

// Euri has thrown the ham to the floor, around x: a slice each, and off they go. Euri acts; the cues move Ikatz.
export const ending = x => [
  { wait: 1.2 }, { drop: true }, { cue: 'fetch' }, { walk: x - 1.05 }, { face: 1 }, { wait: 0.7 },
  { cue: 'take' }, { emote: '♥', wait: 1 },
  { cue: 'flee' }, { walk: -0.45, run: true }, { cue: 'end' },
];
export const hitsHam = (room, p) => room === HAM.room && p.cat === 'euri' && p.pounce > 0 &&
  p.x + p.w > HAM.x && p.x < HAM.x + HAM.w && p.y + p.h > HAM.y - HAM.h && p.y < HAM.y + 4;

// Ikatz knocks the carrier off its shelf by pouncing into it.
export const hitsCarrier = (room, p) => room === CARRIER.room && p.pounce > 0 &&
  p.x + p.w > CARRIER.x && p.x < CARRIER.x + CARRIER.w && p.y + p.h > CARRIER.y && p.y + p.h < CARRIER.y + CARRIER.h + 2;

export class Scene {
  constructor(steps) { this.cues = []; this.steps = steps; this.i = 0; this.t = 0; }
  get step() { return this.steps[this.i]; }
  get done() { return this.i >= this.steps.length; }
  get thought() { return this.step?.think && t(this.step.think); }
  next() { this.i++; this.t = 0; }
  hurry() { if (this.thought && this.t > 0.25) this.next(); } // the player has read it
  skip() { for (const s of this.steps.slice(this.i)) if (s.cue) this.cues.push(s.cue); this.i = this.steps.length; } // cues still happen

  // The inputs for this tick.
  drive(game) {
    const { p } = game, s = this.step, first = this.t === 0, mid = p.x + p.w / 2;
    if (!s) return {};
    this.t += 1 / 60;
    if (s.cue) { this.cues.push(s.cue); this.next(); return {}; }
    if (s.face) { p.face = s.face; this.next(); return {}; }
    if (s.drop) { // get down to the floor
      if (!first && this.t > 0.3 && p.grounded) this.next();
      return { downP: first };
    }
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
    if (this.t >= (s.think ? Math.max(3.5, this.thought.length * 0.085) : s.wait)) this.next();
    return {};
  }
}
