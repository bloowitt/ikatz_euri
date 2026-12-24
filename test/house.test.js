// Walks the whole house with each cat: every connection works both ways, nothing blocks the floor,
// and every ledge can be climbed.
import { T } from '../src/levels.js';
import { HOUSE, START, wayOut, arrival } from '../src/house.js';
import { newGame, cloneGame, step } from '../src/sim.js';

let failed = false;
const check = (ok, text) => { failed ||= !ok; if (!ok || text.startsWith('=')) console.log(`${ok ? 'ok  ' : 'FAIL'} ${text.replace('= ', '')}`); };
let seed = 5; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), pick = a => a[Math.floor(rnd() * a.length)];

const PLAN = { // straight from the brief
  hallway: ['living', 'entrance', 'toilet', 'bureau', 'bedroom', 'kitchen'], entrance: ['hallway'], living: ['hallway', 'balcony'],
  balcony: ['living'], toilet: ['hallway'], kitchen: ['hallway'], bedroom: ['hallway'], bureau: ['hallway'],
};
const ways = R => [...Object.values(R.exits).filter(Boolean), ...R.doors.map(d => d.to)];
for (const id in PLAN) check(ways(HOUSE[id]).sort().join() === PLAN[id].sort().join(), `${id} connects to ${PLAN[id]}`);
// Left to right: entrance hall, hallway, living room. The balcony is through a door at the living room's right end.
const ROW = ['entrance', 'hallway', 'living'];
for (const [id, to] of [['living', 'balcony'], ['balcony', 'living']]) check(HOUSE[id].doors[0]?.to === to && HOUSE[id].doors[0].x > HOUSE[id].w * 0.85, `${id} has its sliding door on the right`);
ROW.forEach((id, i) => check(HOUSE[id].exits.left === ROW[i - 1] && HOUSE[id].exits.right === ROW[i + 1], `${id} is in its place in the row`));
check(HOUSE.living.w > HOUSE.balcony.w && HOUSE.balcony.w > HOUSE.hallway.w && HOUSE.entrance.w < HOUSE.hallway.w, 'relative sizes');
check(START.room === 'kitchen' && !failed, '= the plan matches the brief');

const enter = (id, from, cat) => { const R = HOUSE[id], at = from ? arrival(R, from, 40) : { x: START.x * T, face: 1 }; const s = newGame(R, { x: at.x, y: 0 }, cat); if (at.face) s.p.face = at.face; return s; };
function walk(s, to) { // hold a direction until we are out; press up only at the right door
  const R = s.L, door = R.doors.find(d => d.to === to), left = R.exits.left === to;
  for (let i = 0; i < 1200; i++) {
    const mid = s.p.x + 20, atDoor = door && Math.abs(mid - door.x) < 20, dir = door ? Math.sign(door.x - mid) : left ? -1 : 1;
    step(s, atDoor ? {} : { left: dir < 0, right: dir > 0 });
    const out = wayOut(R, s.p, atDoor && s.p.grounded);
    if (out) return out;
  }
}
for (const cat of ['ikatz', 'euri']) {
  let hops = 0;
  // Every arrival followed by every departure, so each way in is tested with each way out.
  for (const id in HOUSE) for (const from of [id === START.room ? null : undefined, ...ways(HOUSE[id])]) if (from !== undefined) for (const to of ways(HOUSE[id])) {
    const s = enter(id, from, cat); for (let i = 0; i < 30; i++) step(s, {});
    check(wayOut(HOUSE[id], s.p, false) === undefined && s.p.grounded, `${id} from ${from}: stands still on arrival`);
    const got = walk(s, to); hops++; check(got === to, `${cat}: ${from ?? 'start'} > ${id} > ${to} (got ${got})`);
  }
  check(!failed, `= ${cat} walks all ${hops} routes`);

  let total = 0, found = 0;
  HOUSE.entrance.ents[0].x = 8.6 * T; // the moving box, pushed under the shelf (the story test does the pushing)
  const tooHigh = id => cat === 'ikatz' && id === 'kitchen'; // the whole point of the story
  for (const id in HOUSE) {
    const R = HOUSE[id], ledges = R.solids.filter(q => !q.solid), got = new Set(), cells = new Map(), t0 = Date.now();
    const visit = s => { const foot = s.p.y + s.p.h; if (s.p.grounded) ledges.forEach((q, i) => { if (Math.abs(q.y - foot) < 1 && s.p.x + 40 > q.x && s.p.x < q.x + q.w) got.add(i); }); const k = `${Math.floor(s.p.x / T)},${Math.floor(s.p.y / 24)}`; if (!cells.has(k)) cells.set(k, { s: cloneGame(s), n: 0 }); };
    visit(enter(id, id === START.room ? null : ways(R)[0], cat));
    const explore = () => {
      const all = [...cells.values()]; let c = pick(all); for (let i = 0; i < 4; i++) { const d = pick(all); if (d.n < c.n) c = d; } c.n++;
      const s = cloneGame(c.s);
      for (let m = 0; m < 4; m++) { const dir = pick([1, -1, 0]), n = 8 + rnd() * 40, j = rnd() < 0.7, a = rnd() < 0.2; for (let f = 0; f < n; f++) step(s, { left: dir < 0, right: dir > 0, jumpP: j && !f, actP: a && f === 15 }); s.events = []; if (wayOut(R, s.p, false)) break; if (s.p.grounded) visit(s); }
    };
    if (tooHigh(id)) {
      while (Date.now() - t0 < 6000 && !got.size) explore();
      check(!got.size, '= ikatz cannot get up to the ham, or onto anything else in the kitchen');
      continue;
    }
    while (got.size < ledges.length && Date.now() - t0 < 6000) explore();
    total += ledges.length; found += got.size;
    check(got.size === ledges.length, `${cat} in ${id}: can't reach ledge(s) ${ledges.filter((_, i) => !got.has(i)).map(q => `${q.style}@${(q.x / T).toFixed(1)} h${(-q.y / T).toFixed(1)}`)}`);
  }
  check(found === total, `= ${cat} climbs ${found} of ${total} ledges`);
}
process.exit(failed ? 1 : 0);
