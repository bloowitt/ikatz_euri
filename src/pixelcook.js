// The man at the stove, seen from behind: painted like the pixel cats, with the same pixel size and light.
// He wears a T-shirt, shorts, an apron, slippers and headphones, and nods along while he stirs. x = 0 is between his feet.
import { Painter, PX, ramp, lit } from './pixelcats.js';

const SIZE = { GW: 176, GH: 276, OX: 84, OY: 268, U: PX };
const RAMPS = {
  base: ramp('#6b4843 #ab8177 #d6ac9d #edcbbc #f8dfd3 #fff1ea'), // pale skin
  hair: ramp('#33262a #4e3c3e #6b5653 #86706a #9d867e #b39c92'), // body hair
  black: ramp('#050507 #0d0d12 #17171e #22222b #33333f #4e4e5e'),
  fade: ramp('#2b2224 #4a3d3e #6d5b59 #8d7872 #a68f87 #bba49a'),
  apron: ramp('#6f6450 #a89a7e #cfc3a6 #e8dfc8 #f6f0e0 #fffdf5'),
  shirt: ramp('#16303a #22485a #2f6377 #417e93 #5f9cb0 #8dbfce'),
  shorts: ramp('#17191f #252932 #353b47 #485060 #606a7c #808a9c'),
  blue: ramp('#122750 #1c3f80 #2a5bb0 #3f7ad6 #6a9deb #a3c5f8'),
  phones: ramp('#3c4148 #6b727b #979fa8 #bfc6cd #dfe4e8 #ffffff'),
  red: ramp('#4a120e #7d211a #a93128 #cc4639 #e0685a #f09a8c'),
  soup: ramp('#7a4312 #a8641d #cf862c #e9a545 #f5c06a #ffdc98'),
  wood: ramp('#4a3018 #765029 #a0733f #c09257 #d6ae78 #ebcb9d'),
  pan: ramp('#0b0c0e #17191c #26292e #383c42 #50555d #747b85'),
};
const STIR = 12, TASTE = 6;
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
// Short downward strokes of hair, thicker where density is higher.
const hairy = density => (x, y) => { const i = Math.round(x / PX), j = Math.round(y / PX); return hash(i, Math.floor((j + Math.floor(hash(i, 7) * 4)) / 3)) < density ? 'hair' : 'base'; };

// A form given by its half-width at each height, rounded from side to side. shade adds the muscles.
function slab(P, cx, profile, skin, shade = () => 0) {
  P.part++;
  const top = profile.at(-1)[0], wide = Math.max(...profile.map(p => p[1]));
  P.each(cx - wide, top, cx + wide, profile[0][0], (x, y, k) => {
    let i = 0; while (i < profile.length - 2 && y < profile[i + 1][0]) i++;
    const [y0, w0] = profile[i], [y1, w1] = profile[i + 1], t = (y0 - y) / (y0 - y1);
    if (t < 0 || t > 1) return;
    const w = w0 + (w1 - w0) * (t * t * (3 - 2 * t)), nx = (x - cx) / w;
    if (Math.abs(nx) < 1) P.set(k, skin(x - cx, y), lit(nx, -0.25, Math.sqrt(1 - nx * nx)) + shade(x - cx, y));
  });
}

function paint(P, a, taste) { // a: angle of the stir, taste: 0 stirring ... 1 spoon at his mouth
  const mix = (p, q) => p + (q - p) * taste, s = Math.sin(a) * 2.6 * (1 - taste), nod = Math.abs(Math.sin(a)) * 2.6 * (1 - taste), b = -1 + Math.cos(a) * 0.8 * (1 - taste);
  const plain = m => () => m, arm = (x, y) => (t, v, px, py) => hairy(t > 0.5 ? 0.2 : 0.07)(px, py);
  // pan and pot
  const shake = Math.sin(a * 3) * 1.6 * (1 - taste);
  P.tube([[-30 + shake, -190, 3], [-50 + shake, -191, 3], [-74 + shake, -192, 3.4]], plain('pan'));
  P.tube([[56, -201, 3], [82, -201, 3], [108, -201, 3]], plain('red'));
  slab(P, 82, [[-182, 22], [-210, 24]], plain('red')); P.ball(82, -210, 25, 5, plain('red')); P.ball(82, -210, 20, 3.2, plain('soup'));
  // the apron hangs in front of him and shows at the sides and between the legs
  slab(P, s, [[-74, 43], [-120, 47], [-168, 47], [-205, 39]], plain('apron'), x => (Math.sin(x * 0.32) > 0.6 ? -0.14 : 0) - 0.12);
  for (const e of [-1, 1]) {
    P.ball(e * 24, -9, 15, 10, plain('blue'));
    P.tube([[e * 23, -13, 8.5], [e * 24, -30, 8.5], [e * 26, -62, 15], [e * 23, -92, 12.5], [e * 23 + s * 0.6, -124, 18]], (t, v, x, y) => hairy(0.12)(x, y));
    P.tube([[e * 24 - 11, -4, 4], [e * 24, -4, 4], [e * 24 + 11, -4, 4]], plain('blue'));
  }
  // shorts, down to just above the knee
  for (const e of [-1, 1]) slab(P, e * 22 + s * 0.8, [[-103, 21.5], [-108, 21.5], [-140, 21.5], [-168, 21]], plain('shorts'), (x, y) => (y > -108 ? -0.14 : 0) - (Math.abs(x - e * 9 - (y + 125) * 0.2) < 1.4 && y > -140 ? 0.12 : 0));
  slab(P, s, [[-146, 43], [-168, 43], [-200, 37]], plain('shorts'), (x, y) => (Math.abs(x) < 1.2 ? -0.18 : 0) + (y > -152 ? -0.06 : 0));
  // stirring arm
  const hx = mix(84 + Math.cos(a) * 9, 31), hy = mix(-238 + Math.sin(a) * 2.5, -312), ex = mix(107 + Math.cos(a) * 2, 104), ey = mix(-254, -262);
  P.tube([[hx, hy, 2.4], [(hx + mix(82 + Math.cos(a) * 13, 8)) / 2, (hy + mix(-211, -318)) / 2, 2.4], [mix(82 + Math.cos(a) * 13, 8), mix(-211, -318), 2.4]], plain('wood'));
  P.tube([[ex, ey, 14], [(ex + hx) / 2, (ey + hy) / 2, 13.5], [hx, hy, 8.5]], arm());
  P.ball(hx, hy, 9.5, 9, plain('base'));
  P.tube([[80 + s / 2, -260 + b, 14.5], [ex, ey, 13]], arm());
  P.tube([[50 + s, -263 + b, 17], [68 + s / 2, -262 + b, 17], [84 + s / 2, -259 + b, 16.5]], plain('shirt'));
  // the T-shirt, over a broad back
  slab(P, s, [[-172, 41], [-186, 41], [-202, 38], [-224, 44], [-246, 54], [-266, 58], [-280, 48], [-291, 27], [-300, 19]], plain('shirt'),
    (x, y) => {
      const m = Math.abs(x);
      return -0.1 * Math.exp(-((x / 3.4) ** 2)) * (y > -284 && y < -205 ? 1 : 0) + 0.07 * Math.exp(-(((m - 25) / 13) ** 2) - ((y + 259) / 13) ** 2)
        - 0.13 * Math.exp(-(((m - 26 - (y + 240) * 0.5) / 3) ** 2) - ((y + 241) / 9) ** 2) - (y > -176 ? 0.12 : 0);
    });
  // the other arm, on the pan
  P.tube([[-70 + s / 2, -246, 14], [-82, -224, 13]], arm());
  P.tube([[-82, -224, 13], [-79, -207, 12.5], [-70 + shake, -193, 8.5]], arm()); P.ball(-68 + shake, -191, 9.5, 9, plain('base'));
  for (const e of [-1, 1]) P.ball(e * 52 + s, -265 + b, 18, 17.5, plain('shirt'));
  P.tube([[-52 + s, -263 + b, 17], [-64 + s / 2, -252, 17], [-73 + s / 2, -240, 16]], plain('shirt'));
  // apron strings and bow
  P.tube([[-39 + s, -201, 2.6], [s, -197, 2.6], [39 + s, -201, 2.6]], plain('apron'));
  P.tube([[s, -197, 2.4], [-7 + s * 1.5, -182, 2.4], [-9 + s * 2.2, -166, 2.6]], plain('apron')); P.tube([[s, -197, 2.4], [7 + s * 1.5, -184, 2.4], [10 + s * 2.2, -171, 2.6]], plain('apron'));
  for (const e of [-1, 1]) { P.ball(e * 11 + s, -200, 11, 6.5, plain('apron')); P.ball(e * 12 + s, -200, 5, 2.4, plain('apron'), 0.45); }
  P.ball(s, -198, 4.5, 4.5, plain('apron'));
  // neck and head: black on top, faded down to the skin
  const X = s * 0.8 + mix(0, -5), Y = nod + mix(0, 3);
  P.tube([[s, -290 + b, 18], [X * 0.9, -301 + b, 17], [X, -314 + Y, 16]], (t, v, x, y) => 'base');
  P.tube([[X - 17, -291 + b, 2.4], [s, -284 + b, 2.4], [X + 17, -291 + b, 2.4]], plain('apron'));
  for (const e of [-1, 1]) P.ball(X + e * 25, -324 + Y, 5, 8, plain('base'));
  P.ball(X, -328 + Y, 24.5, 28, (nx, ny) => {
    const i = Math.round(nx * 17.5), j = Math.round(ny * 20), d = ny + nx * nx * 0.12 + (((i & 1) * 2 + (j & 1) * 3) % 4 - 1.5) * 0.055;
    return d < 0.16 ? 'black' : d < 0.56 ? 'fade' : 'base';
  });
  P.ball(X, -341 + Y, 23.5, 17, plain('black'));
  P.tube([[X - 28, -326 + Y, 3.4], [X - 23, -351 + Y, 3.8], [X, -363 + Y, 4.2], [X + 23, -351 + Y, 3.8], [X + 28, -326 + Y, 3.4]], plain('phones'));
  for (const e of [-1, 1]) { P.ball(X + e * 25, -323 + Y, 6.5, 13, plain('pan')); P.ball(X + e * 30, -323 + Y, 7, 12, plain('phones')); }
}

const cache = new Map();
function sprite(kind, f) {
  const key = kind + f;
  if (!cache.has(key)) {
    const P = new Painter('cook', SIZE, RAMPS), k = f / (TASTE - 1);
    if (kind === 'stir') paint(P, (f / STIR) * Math.PI * 2, 0); else paint(P, 0, k * k * (3 - 2 * k));
    cache.set(key, P.finish());
  }
  return cache.get(key);
}
// Paint the frames one at a time in quiet moments.
const warm = [...Array(STIR).keys()].map(f => ['stir', f]).concat([...Array(TASTE).keys()].map(f => ['taste', f]));
(function next() { if (warm.length) { sprite(...warm.shift()); setTimeout(next, 12); } })();

export function drawCook(c, t) {
  // Four rounds of stirring (6 s), then a taste: spoon up, hold, down.
  const u = t % 8.6, frame = u < 6 ? ['stir', Math.floor(u * 8) % STIR] : ['taste', Math.max(0, Math.min(TASTE - 1, Math.floor(Math.min(u - 6, 8.6 - u) * 10)))];
  const smooth = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
  c.drawImage(sprite(...frame), -(SIZE.OX + 0.5) * PX, -(SIZE.OY + 0.5) * PX, SIZE.GW * PX, SIZE.GH * PX);
  c.imageSmoothingEnabled = smooth;
  c.fillStyle = 'rgba(255,255,255,.55)'; // steam, thinning out pixel by pixel
  for (let n = 0; n < 4; n++) {
    const a = (Math.floor(t * 10) / 10 * 0.32 + n / 4) % 1, r = 3 + a * 5, cx = Math.round((82 + Math.sin(a * 6 + n * 2) * 7) / PX), cy = Math.round((-218 - a * 80) / PX);
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j < r * r && hash(i + n * 20, j) > 0.25 + a * 0.75) c.fillRect((cx + i) * PX, (cy + j) * PX, PX, PX);
  }
}
