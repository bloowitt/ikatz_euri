// Proves each cat can finish every level and reach every tuna can without losing a life.
// Explores by replaying random moves from the most promising places found so far.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { LEVELS, T } from '../src/levels.js';
import { newGame, cloneGame, step } from '../src/sim.js';

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = a => a[Math.floor(rnd() * a.length)];
let failed = false;

function explore(L, { budgetMs, cat }) {
  const cells = new Map(), cans = new Set(), t0 = Date.now();
  let won = false, far = 0, jolts = 0;
  const visit = s => {
    s.cans.forEach((g, i) => g && cans.add(i));
    won ||= s.won;
    if (s.won) return;
    far = Math.max(far, s.p.x / T);
    const key = [Math.floor(s.p.x / T), Math.floor(s.p.y / T), s.ents.filter(e => e.type === 'crate' && !e.on).length].join();
    if (!cells.has(key)) cells.set(key, { s: cloneGame(s), n: 0, x: s.p.x });
  };
  visit(newGame(L, undefined, cat));
  while (Date.now() - t0 < budgetMs && !(won && cans.size === L.cans.length)) {
    const all = [...cells.values()];
    let c = pick(all);
    for (let i = 0; i < 5; i++) { const d = pick(all); if (d.n < c.n || (d.n === c.n && d.x > c.x)) c = d; }
    c.n++;
    const s = cloneGame(c.s);
    s.events = [];
    for (let m = 0; m < 5 && !s.won; m++) {
      const dir = pick([1, 1, 1, -1, 0]), len = 6 + Math.floor(rnd() * 30);
      const jump = rnd() < 0.6, act = rnd() < 0.25;
      for (let f = 0; f < len; f++) {
        const x = s.p.x, y = s.p.y;
        step(s, { right: dir > 0, left: dir < 0, jumpP: jump && f === 0, actP: act && f === 2 });
        if (Math.hypot(s.p.x - x, s.p.y - y) > 40 && !s.events.some(e => e.type === 'fall')) jolts++;
        if (s.won) break;
      }
      const harmed = s.events.some(e => e.type === 'hurt' || e.type === 'fall');
      s.events = [];
      if (harmed) break;
      if (s.p.grounded || s.won || m % 2) visit(s);
    }
  }
  return { won, jolts, cans: cans.size, far: far.toFixed(0), secs: ((Date.now() - t0) / 1000).toFixed(1) };
}

// Every search is independent, so they run side by side: one per worker, leaving a core free.
const jobs = LEVELS.flatMap((_, level) => ['ikatz', 'euri'].map(cat => ({ level, cat })));

function run(job) {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL(import.meta.url), { workerData: job });
    w.once('message', resolve);
    w.once('error', reject);
  });
}

if (isMainThread) {
  const results = [], queue = jobs.map((job, i) => [job, i]);
  const lane = async () => { for (let q; (q = queue.shift());) results[q[1]] = await run(q[0]); };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, lane));
  jobs.forEach(({ level, cat }, i) => {
    const L = LEVELS[level], r = results[i];
    const ok = !r.jolts && r.won && r.cans === L.cans.length;
    failed ||= !ok;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${L.name}, ${cat}: ` +
      `${r.won ? 'finished' : 'stopped'} at ${r.far}/${L.length / T}, cans ${r.cans}/${L.cans.length}, teleports ${r.jolts}, ${r.secs}s`);
  });
  process.exit(failed ? 1 : 0);
} else {
  const { level, cat } = workerData;
  parentPort.postMessage(explore(LEVELS[level], { budgetMs: 40000, cat }));
}
