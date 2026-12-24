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

// Getting to Euri. Try a great many run-ups, jumps and pounces: none works until the moving box is under the shelf.
const reaches = (boxX, from, h) => {
  for (const x of from) for (const dir of [-1, 1]) for (let j = 0; j < 40; j += 2) for (let a = j + 4; a < j + 48; a += 4) for (const turn of [0, 1]) {
    const g = newGame(HOUSE.entrance, { x: x * T, y: -h * T }), e = g.ents[0]; e.x = e.min = e.max = boxX * T; g.p.face = turn ? -dir : dir;
    for (let f = 0; f < 130; f++) { step(g, { right: dir > 0, left: dir < 0, jumpP: f === j, actP: f === a }); g.events = []; if (hitsCarrier(g.L.id, g.p)) return true; if (g.p.x > 14.5 * T) break; }
  }
  return false;
};
check(!reaches(3.7, [3.5, 4, 4.5, 5, 5.4], 1.7), 'not from the box where it starts');
check(!reaches(3.7, [0.5, 6, 8, 9, 10, 11, 12.5, 14], 0) && !reaches(3.7, [10.8, 12, 13.2], 1.1), 'not from the floor or the shoe rack');
check(!reaches(4.2, [4.2, 5, 5.9], 1.7), 'a small nudge is not enough');
const g = newGame(HOUSE.entrance, { x: 1 * T, y: 0 }), crate = g.ents[0]; let pushed = 0;
while (crate.x < crate.max && pushed++ < 600) { step(g, { right: true }); g.events = []; }
check(crate.x === crate.max && g.p.x + g.p.w <= crate.x + 1, `Ikatz pushes the box under the shelf in ${(pushed / 60).toFixed(1)}s`);
check(reaches(8.6, [8.6, 9, 9.5], 1.7), 'and from there he can pounce on the carrier');
for (let f = 0; f < 600; f++) { step(g, { left: f > 30, jumpP: f === 5 }); g.events = []; }
check(crate.x === crate.max, 'he cannot pull it back from the left');
const back = newGame(HOUSE.entrance, { x: 13 * T, y: 0 }); for (let f = 0; f < 900; f++) { step(back, { left: true }); back.events = []; }
check(back.ents[0].x === back.ents[0].min && back.p.x > back.ents[0].x, 'pushed the other way it stops with room for him behind it');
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
