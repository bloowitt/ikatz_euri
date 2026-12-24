// Acts out the intro with the real physics: Ikatz tries, fails, and thinks of Euri.
import { T } from '../src/levels.js';
import { HOUSE, START, wayOut } from '../src/house.js';
import { INTRO, MEET, Scene, hitsCarrier } from '../src/story.js';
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

// Freeing Euri: a jump and a pounce does it, from either side; a pounce along the floor does not.
const tryIt = (x, face, jump) => {
  const g = newGame(HOUSE.entrance, { x: x * T, y: 0 }); g.p.face = face;
  for (let f = 0; f < 90; f++) { step(g, { jumpP: jump && f === 5, actP: f === (jump ? 20 : 5) }); g.events = []; if (hitsCarrier(g.L.id, g.p)) return true; }
  return false;
};
check(tryIt(8.6, -1, true) && tryIt(2.4, 1, true), 'Ikatz can jump and pounce on the carrier from both sides');
check(!tryIt(8.6, -1, false), 'a pounce along the floor goes under it');
const meet = new Scene(MEET); meet.skip();
check(meet.cues.join() === 'euri,slam' && meet.done, 'skipping the scene still lets Euri out and shuts the kitchen');
const hall = HOUSE.hallway, door = hall.doors.find(d => d.to === 'kitchen'), there = { grounded: true, x: door.x - 20, w: 40, y: -40, h: 40 };
door.shut = true; check(!wayOut(hall, there, true), 'a shut door does not let the cats through');
door.shut = false; check(wayOut(hall, there, true) === 'kitchen', 'an open one does');
process.exit(failed ? 1 : 0);
