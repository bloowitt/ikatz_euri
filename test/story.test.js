// Acts out the intro with the real physics: Ikatz tries, fails, and thinks of Euri.
import { T } from '../src/levels.js';
import { HOUSE, START } from '../src/house.js';
import { INTRO, Scene } from '../src/story.js';
import { newGame, step } from '../src/sim.js';

let failed = false;
const check = (ok, text) => { failed ||= !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
const s = newGame(HOUSE[START.room], { x: START.x * T, y: 0 }), scene = new Scene(INTRO), table = 3.9;
let top = 0, jumps = 0, frames = 0; const thoughts = [];
while (!scene.done && frames < 60 * 60) {
  if (scene.thought && thoughts.at(-1) !== scene.thought) thoughts.push(scene.thought);
  step(s, scene.drive(s)); frames++;
  top = Math.max(top, -(s.p.y + s.p.h) / T); jumps += s.events.filter(e => e.type === 'jump').length; s.events = [];
}
check(scene.done, `the intro plays to the end by itself in ${(frames / 60).toFixed(1)}s`);
check(jumps === 3 && top > 2.5 && top < table, `Ikatz jumps ${jumps} times and gets to ${top.toFixed(2)}; the table is at ${table}`);
check(thoughts.join(' ') === "I cannot get there, but I know someone who can! My brother Euri. Let's find him!", 'he thinks what the script says');
check(s.p.grounded && s.L.id === 'kitchen' && s.p.face === 1 && s.p.x + 20 < 16.2 * T, `he ends on the floor beside the table, looking at the ham`);
process.exit(failed ? 1 : 0);
