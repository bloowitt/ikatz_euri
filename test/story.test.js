// Acts out the intro with the real physics: Ikatz tries, fails, and thinks of Euri.
import { T } from '../src/levels.js';
import { HOUSE, START, KEY, wayOut } from '../src/house.js';
import { INTRO, MEET, ending, hitsHam, Scene, hitsCarrier } from '../src/story.js';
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

// Knocking the carrier down: a jump and a pounce does it, from either side; a pounce along the floor does not.
const tryIt = (x, face, jump) => {
  const g = newGame(HOUSE.entrance, { x: x * T, y: 0 }); g.p.face = face;
  for (let f = 0; f < 90; f++) { step(g, { jumpP: jump && f === 5, actP: f === (jump ? 20 : 5) }); g.events = []; if (hitsCarrier(g.L.id, g.p)) return true; }
  return false;
};
check(tryIt(8.6, -1, true) && tryIt(2.4, 1, true), 'Ikatz can jump and pounce on the carrier from both sides');
check(!tryIt(8.6, -1, false), 'a pounce along the floor goes under it');
const meet = new Scene(MEET); meet.skip();
const under = HOUSE[KEY.room].solids.find(q => !q.solid && Math.abs(q.y - KEY.y) < 1 && KEY.x > q.x + 10 && KEY.x < q.x + q.w - 10);
check(!!under, 'the key lies on a piece of furniture (the house test climbs them all with Ikatz)');
check(meet.cues.join() === 'euri,slam' && meet.done, 'skipping the scene still lets Euri out and shuts the kitchen');
const hall = HOUSE.hallway, door = hall.doors.find(d => d.to === 'kitchen'), there = { grounded: true, x: door.x - 20, w: 40, y: -40, h: 40 };
door.shut = true; check(!wayOut(hall, there, true), 'a shut door does not let the cats through');
door.shut = false; check(wayOut(hall, there, true) === 'kitchen', 'an open one does');
// The ham: Euri can get at it, from the floor or along the table; then the ending plays out by itself.
const grab = (cat, x, face, jumpT, actT, h = 0) => {
  const g = newGame(HOUSE.kitchen, { x: x * T, y: 0 }, cat); g.p.face = face; if (h) g.p.y = -h * T - g.p.h;
  for (let f = 0; f < 120; f++) { step(g, { jumpP: f === jumpT, actP: f === actT }); g.events = []; if (hitsHam(g.L.id, g.p)) return g; }
};
check(!!grab('euri', 14, 1, 5, 26) && !!grab('euri', 19.5, -1, -1, 5, 3.9), 'Euri can pounce on the ham from the floor and from the table');
check(!grab('ikatz', 14, 1, 5, 26), 'Ikatz cannot');
for (const dir of [-1, 1]) {
  const g = dir < 0 ? grab('euri', 19.5, -1, -1, 5, 3.9) : grab('euri', 14, 1, 5, 26), end = new Scene(ending(17.45 + dir * 2.2)); let n = 0; const cues = [];
  g.p.pounce = 0; while (!end.done && n < 1800) { step(g, end.drive(g)); g.events = []; cues.push(...end.cues.splice(0)); n++; }
  check(cues.join() === 'fetch,take,flee,end' && g.p.x < 0 && g.p.grounded && n < 900, `the ending runs out of the kitchen in ${(n / 60).toFixed(1)}s`);
}
process.exit(failed ? 1 : 0);
