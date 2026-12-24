// Pixel-art cats in the style of late 2D sprites: fine pixels, rounded forms, lit from above,
// shaded with short colour ramps and a light dither. Same interface as cats.js.
// Each frame is modelled from tubes and balls, painted once onto a small canvas, then cached.
export const PX = 1.4;                 // one sprite pixel, in game units
const U = PX / 1.12;            // one sprite pixel, in cat units (the cats are drawn at 1.12)
const GW = 108, GH = 76, OX = 54, OY = 66;
const RUN = 12, WAG = 8, TAU = Math.PI * 2;

// Ramps run dark to light. The first tone doubles as the outline.
export const ramp = s => s.split(' ').map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const HAM = {
  meat: ramp('#7d2436 #a83a4d #cf5468 #e8707f #f28f9a #fab4b8'),
  fat: ramp('#a8705f #d3a08c #efcbb6 #fbe5d6 #fff3ea #ffffff'),
};
const SWING = 0.13;             // carried ham is painted at steps of this angle
const RAMPS = {
  ikatz: {
    ...HAM,
    base: ramp('#050508 #0c0c11 #14141b #1e1e28 #2d2d3b #50506a'),
    soft: ramp('#07070b #101016 #191921 #252530 #363645 #59596f'),
    ear: ramp('#24161c #38232b #4e323b #64434d #7a5560 #8d6671'),
    nose: ramp('#1d161b #2c2229 #40323b #57454f #6e5a65 #8b7681'),
    iris: ramp('#6d5a18 #a08a28 #cdb740 #ebd866 #f8ee9a #fffbd0'),
  },
  euri: {
    ...HAM,
    base: ramp('#3b2d22 #634f3b #8a7458 #ab9574 #c6b18d #dfcfae'),
    soft: ramp('#6a5641 #a18c6e #cbb793 #e6d7ba #f4ead5 #fffaf0'),
    mark: ramp('#140e0b #211812 #30241c #423227 #574437 #705b4a'),
    ear: ramp('#5e3f38 #8a6158 #b1837a #cb9f94 #ddb7ab #ecd0c5'),
    nose: ramp('#4e211a #7a3529 #a54d3b #c0654f #d5836d #e8a591'),
    iris: ramp('#5c3508 #96600f #c98a22 #e9ae3e #f8cf72 #ffeab0'),
  },
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LX = 0.22, LY = -0.8, LZ = 0.56;
export const lit = (nx, ny, nz) => 0.36 + 0.56 * (nx * LX + ny * LY + nz * LZ);
const near = (x, y, x0, y0, x1, y1) => { // distance from a point to a line segment
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
};

export class Painter {
  constructor(who, size = { GW, GH, OX, OY, U }, ramps = RAMPS[who]) {
    Object.assign(this, size); this.ramps = ramps;
    const cells = size.GW * size.GH;
    this.who = who; this.tabby = who === 'euri'; this.part = 0;
    this.mat = new Array(cells).fill(null);
    this.light = new Float32Array(cells);
    this.id = new Uint8Array(cells);
    this.rot = 0;
  }
  // Tilt the whole pose about the cat's middle.
  at(x, y) {
    const c = Math.cos(this.rot), s = Math.sin(this.rot), v = y + 26;
    return [x * c - v * s, x * s + v * c - 26];
  }
  each(x0, y0, x1, y1, fn) {
    const { GW, GH, OX, OY, U } = this;
    for (let j = Math.max(1, Math.floor(y0 / U) + OY); j <= Math.min(GH - 2, Math.ceil(y1 / U) + OY); j++)
      for (let i = Math.max(1, Math.floor(x0 / U) + OX); i <= Math.min(GW - 2, Math.ceil(x1 / U) + OX); i++) fn((i - OX) * U, (j - OY) * U, j * GW + i);
  }
  set(k, mat, light) { this.mat[k] = mat; this.light[k] = light; this.id[k] = this.part; }

  // A rounded limb through [x, y, radius] points. skin(t, v) picks the coat: t along it, v across (-1 is the upper side).
  tube(points, skin, dim = 0) {
    this.part++;
    const p = points.map(([x, y, r]) => [...this.at(x, y), r]), S = [], n = p.length - 1, steps = 16;
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) for (let s = 0; s < steps + (i === n - 1); s++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
      S.push([0, 1, 2].map(k => cr(a[k], b[k], c[k], d[k], s / steps)).concat((i + s / steps) / n));
    }
    const lo = k => Math.min(...S.map(s => s[k] - s[2])), hi = k => Math.max(...S.map(s => s[k] + s[2]));
    this.each(lo(0), lo(1), hi(0), hi(1), (x, y, k) => {
      let best = 1, m = -1;
      for (let i = 0; i < S.length; i++) { const d = Math.hypot(x - S[i][0], y - S[i][1]) / S[i][2]; if (d < best) { best = d; m = i; } }
      if (m < 0) return;
      const s = S[m], a = S[Math.max(0, m - 1)], b = S[Math.min(S.length - 1, m + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = (x - s[0]) / s[2], ny = (y - s[1]) / s[2];
      const v = (nx * -(b[1] - a[1]) + ny * (b[0] - a[0])) / len;
      this.set(k, skin(s[3], v, x, y), lit(nx, ny, Math.sqrt(1 - best * best)) - dim);
    });
  }
  ball(cx, cy, rx, ry, skin, dim = 0) {
    this.part++;
    const [ax, ay] = this.at(cx, cy);
    this.each(ax - rx, ay - ry, ax + rx, ay + ry, (x, y, k) => {
      const nx = (x - ax) / rx, ny = (y - ay) / ry, d = nx * nx + ny * ny;
      if (d < 1) this.set(k, skin(nx, ny), lit(nx, ny, Math.sqrt(1 - d)) - dim);
    });
  }

  leg(hx, hy, fx, fy, bend, far, hind) {
    const kx = (hx + fx) / 2 + bend, ky = (hy + fy) / 2, dim = far ? 0.24 : 0;
    this.tube([[hx, hy, hind ? 7.4 : 5.6], [kx, ky, hind ? 4.6 : 4], [fx, fy - 4, 3.1]], (t, v) =>
      this.tabby && t > 0.1 && Math.sin(t * 25 + Math.abs(v) * 1.3) > 0.42 ? 'mark' : 'base', dim);
    this.ball(fx + 1.8, fy - 3, 5, 3.1, () => 'soft', dim + (this.tabby ? 0.1 : 0));
  }
  tail(pts) {
    const [a, b, c] = pts, mid = [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
    this.tube([[...a, 3.4], [...mid, 3.2], [...c, 2.5]], t => (this.tabby && (t > 0.86 || (t > 0.12 && Math.sin(t * 27) > 0.15)) ? 'mark' : 'base'));
  }
  coat() { // Bars over the back that break up into spots on the flank, and a pale belly.
    return (t, v) => {
      if (!this.tabby) return v > 0.62 && t < 0.8 ? 'soft' : 'base';
      if (v > 0.6 || (t > 0.8 && v > 0.15)) return 'soft';
      const w = Math.sin(t * 41 + v * 1.8);
      if (v < -0.08) return w > 0.38 ? 'mark' : 'base';
      return w * Math.sin(v * 9.5 + Math.floor((t * 41 + v * 1.8) / TAU) * 2.1) > 0.42 ? 'mark' : 'base';
    };
  }

  head(hx, hy, o = {}) {
    [hx, hy] = this.at(hx, hy);
    const f = o.flip ? -1 : 1, T = this.tabby, g = T ? 1.05 : 0.97;
    const nc = Math.cos(o.nod ?? 0), ns = Math.sin(o.nod ?? 0); // tip of the head, nose down
    const local = (px, py) => { const a = px - hx, b = py - hy; return [(a * nc + b * ns) / g, ((b * nc - a * ns) / g) * f]; };
    const ear = (x0, tip, x1, far) => {
      this.part++;
      const flat = o.face === 'scared' ? 4 : 0;
      this.each(hx - 27, hy - 27, hx + 27, hy + 27, (px, py, k) => {
        const [x, y] = local(px, py), h = (-5 - y) / (17 - flat); // 0 at the base, 1 at the tip
        if (h < 0 || h > 1) return;
        const l = x0 + (tip - flat - x0) * h ** 1.15, r = x1 + (tip - flat - x1) * h ** 0.85;
        if (x < l || x > r) return;
        const inner = x > l + 2 && x < r - 1.5 && h < 0.8;
        this.set(k, inner ? 'ear' : 'base', inner ? 0.35 + h * 0.4 : 0.42 + h * 0.2 - (far ? 0.12 : 0));
      });
    };
    ear(1.5, 9, 12.5, true); ear(-12, -8, 0.5, false);
    this.part++;
    const inOval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    this.each(hx - 18, hy - 18, hx + 18, hy + 18, (px, py, k) => {
      const [x, y] = local(px, py);
      const d = inOval(x, y, 0, 0, 13.4, 11.6), m = inOval(x, y, 8.6, 5.2, 6.4, 5);
      if (d >= 1 && m >= 1) return;
      const nx = m < 1 ? (x - 8.6) / 8 : x / 13.4, ny = m < 1 ? (y - 4.6) / 6.5 : y / 11.6;
      let light = lit(nx, ny * f, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), mat = m < 1 ? 'soft' : 'base';
      if (T) {
        if (inOval(x, y, 3.2, -1.4, 5.8, 5) < 1 || inOval(x, y, 11, -1.4, 3.2, 4.8) < 1 || inOval(x, y, 4, 8, 7, 4) < 1) mat = 'soft';
        const bars = [[-3.8, -11, -2, -6.2], [0.6, -11.6, 1.6, -5.8], [4.6, -11.6, 5, -5.8], [8.4, -10.4, 8, -5.8], [-2.2, 0.4, -12, 3], [-1, 4.4, -10, 8]];
        if (bars.some(b => near(x, y, ...b) < 0.95)) mat = 'mark';
      }
      // Eyes: dark rim, two-tone iris, slit pupil, glint.
      for (const [ex, rx, ry, pw] of [[3.4, 4.1, 4.2, 0.8], [11.2, 2.4, 3.9, 0.55]]) {
        const e = inOval(x, y, ex, -1.2, rx, ry);
        if (inOval(x, y, ex, -1.2, rx + 1, ry + 0.9) >= 1) continue;
        if (o.face === 'blink') { mat = 'base'; if (Math.abs(y + 0.4 - Math.max(0, 1.4 - (x - ex) ** 2 / 7)) < 0.75) { mat = T ? 'mark' : 'base'; light = T ? 0.1 : 0.95; } continue; }
        if (e >= 1) { mat = T ? 'mark' : 'base'; light = 0.02; continue; }
        const wide = o.face === 'scared' ? 2.4 : 1;
        const pupil = inOval(x, y, ex + 0.5, -1.2, pw * wide * 1.15, ry * 0.8) < 1;
        mat = pupil ? 'ink' : 'iris'; light = 0.42 + (y + 1.2 + ry) / (ry * 2) * 0.42;
        if (Math.hypot(x - ex + 1.3, y + 2.9) < 0.72) mat = 'glint';
      }
      if (y > 1.7 && y < 4.4 && Math.abs(x - 11.8) < 2.5 - (y - 1.7) * 0.85) { mat = 'nose'; light = 0.75 - (y - 1.7) * 0.16; }
      const mouth = near(x, y, 11.8, 4.4, 11.4, 6.6) < 0.5 || near(x, y, 11.4, 6.9, 8, 7.4) < 0.55;
      if (o.face === 'meow' ? inOval(x, y, 10.8, 7.4, 2.5, 2.5) < 1 : mouth) { mat = o.face === 'meow' ? 'mouth' : T ? 'mark' : 'base'; light = o.face === 'meow' ? 0.5 : T ? 0.4 : 0.78; }
      this.set(k, mat, light);
    });
    if (o.face !== 'blink' || !o.flip) for (const [y0, x1, y1] of [[4.6, -5, 3.4], [6, -4.4, 6.8]]) // whiskers, one pixel wide
      for (let i = 0; i <= 14; i += 1) { const t = i / 14, u = (4.4 + (x1 - 4.4) * t) * g, w = (y0 + (y1 - y0) * t) * g * f, x = hx + u * nc - w * ns, y = hy + u * ns + w * nc, k = (Math.round(y / U) + OY) * GW + Math.round(x / U) + OX; if (i % 2 === 0 && this.mat[k]) this.set(k, T ? 'soft' : 'base', T ? 0.95 : 0.8); }
    if (o.ham !== undefined) this.slice(hx + (9.5 * nc - 6 * ns) * g, hy + (9.5 * ns + 6 * nc) * g, o.ham * SWING);
  }

  // A slice of ham held in the teeth. It hangs from the mouth at (mx, my); a positive angle swings it back towards the chest.
  slice(mx, my, angle) {
    this.part++;
    const s = Math.sin(angle), c = Math.cos(angle), L = 21;
    this.each(mx - 24, my - 3, mx + 24, my + L + 2, (x, y, k) => {
      const a = x - mx, b = y - my, u = b * c - a * s, v = a * c + b * s; // u: down the slice, v: across it
      if (u < 0 || u > L || b < 0) return;
      const w = Math.min(4.2 + u * 0.95, 8.8 * Math.sqrt(Math.max(0, 1 - ((u - 11) / 10.2) ** 2)) + (u < 5 ? 3 : 0)), n = v / w;
      if (Math.abs(n) >= 1) return;
      const rind = Math.abs(n) > 0.74 || u > L - 2.8, vein = Math.abs(v - 1.5 - Math.sin(u * 0.55) * 1.6) < 0.7 && u > 5 && u < 16;
      this.set(k, rind || vein || Math.hypot(v + 3, u - 13) < 1.5 ? 'fat' : 'meat', lit(n * 0.8, (u - 10) / 22, Math.sqrt(1 - n * n * 0.7)) + (u < 3 ? -0.2 : 0));
    });
  }

  finish() {
    const { GW, GH } = this;
    const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
    const c = cv.getContext('2d'), img = c.createImageData(GW, GH), R = this.ramps;
    const FIXED = { ink: [12, 9, 14], glint: [255, 255, 255], mouth: [140, 46, 56] };
    for (let k = GW; k < GW * GH - GW; k++) {
      const mat = this.mat[k];
      if (!mat || ![k - 1, k + 1, k - GW, k + GW].some(n => this.mat[n])) continue; // skip empty and stray pixels
      let rgb = FIXED[mat];
      if (!rgb) {
        const x = k % GW, y = (k / GW) | 0, r = R[mat] ?? R.base, around = [k - 1, k + 1, k - GW, k + GW];
        let v = Math.max(0, Math.min(0.999, this.light[k])) * 5.4 + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.55;
        if (around.some(n => this.mat[n] && this.id[n] > this.id[k])) v -= 0.8; // shadow where one form tucks behind another
        const top = !this.mat[k - GW];
        if (around.some(n => !this.mat[n])) v = top && this.who === 'ikatz' ? 4.6 : top ? 1 : 0; // Ikatz gets a cool rim light
        rgb = r[Math.max(0, Math.min(5, Math.round(v)))];
      }
      img.data.set([...rgb, 255], k * 4);
    }
    c.putImageData(img, 0, 0);
    return cv;
  }
}

function quad(P, [f1, f2, b1, b2], tl, o = {}) {
  const g = P.tabby ? 1 : 0.9, dy = o.bob ?? 0;
  P.rot = o.tilt ?? 0;
  P.tail(tl);
  P.leg(15, -23 + dy, ...f1, 1.5, true, false); P.leg(-14, -24 + dy, ...b1, -4, true, true);
  P.tube([[-18, -28 + dy, 8.6 * g], [-9, -28 + dy, 10.4 * g], [3, -27 + dy, 9.8 * g], [14, -28.5 + dy, 10.4 * g], [21, -35 + dy, 7.6 * g]], P.coat());
  P.leg(13, -24 + dy, ...f2, 1.5, false, false); P.leg(-16, -25 + dy, ...b2, -4, false, true);
  P.head(o.hx ?? 24, (o.hy ?? -42) + dy, o);
}

const POSES = {
  head: (P, f, o) => P.head(0, 0, o),
  stand(P, f, o) {
    const s = Math.sin((f / WAG) * TAU);
    quad(P, [[18, 0], [14, 0], [-13, 0], [-18, 0]], [[-23, -30], [-39, -27], [-36, -51 + s * 2].map((v, i) => v + (i ? 0 : s * 3))], { ...o, bob: s * 0.5 });
  },
  run(P, f, o) {
    const p = (f / RUN) * TAU, foot = (x, a) => [x + Math.sin(p + a) * 13, -Math.max(0, Math.cos(p + a)) * 8];
    quad(P, [foot(17, 0.7), foot(15, 0), foot(-14, 3.8), foot(-17, 3.1)], [[-23, -30], [-37, -33], [-47, -41 + Math.sin(p) * 5]], { ...o, bob: Math.sin(p * 2) * 1.4, tilt: Math.sin(p) * 0.04 });
  },
  air(P, f, o) { // 0 rising ... 4 falling
    const up = (1 - f / 2) * (f > 2 ? 0.7 : 1);
    quad(P, [[27 + up * 4, -9 - up * 8], [23 + up * 5, -6 - up * 8], [-19 - up * 8, -5 + up * 2], [-24 - up * 8, -3 + up * 2]], [[-23, -30], [-37, -31], [-45, -30 + up * 15]], { ...o, bob: -2, tilt: -up * 0.28 });
  },
  hurt: (P, f, o) => POSES.air(P, 2, o),
  // Getting down from a ledge: crouch, tip over, dive, reach for the ground.
  drop: (P, f, o) => [
    () => quad(P, [[20, 0], [16, 0], [-12, 0], [-17, 0]], [[-23, -25], [-38, -26], [-44, -40]], { ...o, bob: 6, hx: 28, hy: -39, nod: 0.35 }),
    () => quad(P, [[29, -5], [25, -1], [-15, -4], [-20, -2]], [[-23, -30], [-38, -34], [-45, -48]], { ...o, bob: 1, tilt: 0.36, hx: 27, hy: -40, nod: 0.5 }),
    () => quad(P, [[38, -17], [35, -12], [-27, -15], [-31, -10]], [[-23, -30], [-38, -33], [-50, -42]], { ...o, tilt: 0.72, hx: 26, hy: -40, nod: 0.45 }),
    () => quad(P, [[28, -6], [24, -2], [-20, -9], [-25, -6]], [[-23, -30], [-36, -36], [-42, -50]], { ...o, tilt: 0.3, nod: 0.25 }),
  ][f](),
  // Knees bent on touchdown, then coming back up.
  land: (P, f, o) => quad(P, [[22, 0], [17, 0], [-14, 0], [-20, 0]], [[-23, f ? -28 : -23], [-39, f ? -27 : -20], [-44, f ? -44 : -33]], { ...o, bob: f ? 3 : 8, hx: 26, nod: f ? 0.05 : 0.18 }),
  pounce: (P, f, o) => quad(P, [[37, -21], [34, -16], [-33, -20], [-37, -14]], [[-23, -30], [-39, -32], [-56, -34]], { ...o, bob: -2, hx: 27, hy: -37 }),
  sit(P, f, o) {
    const s = Math.sin((f / WAG) * TAU), T = P.tabby, g = T ? 1.05 : 0.94;
    P.tail([[-13, -5], [-37, -2], [-24, -20 + s * 4]]);
    P.leg(11, -21, 13, 0, 0.5, true, false);
    P.tube([[-7, -9, 9 * g], [-5, -17, 11 * g], [2, -27, 9.2 * g], [8, -35, 6.6 * g]], (t, v) => {
      if (!T) return 'base';
      if (v > 0.45 && t > 0.3) return 'soft';
      const w = Math.sin(t * 24 - v * 2); return w > (v < 0 ? 0.4 : 0.72) ? 'mark' : 'base';
    });
    P.ball(-6, -9, 11 * g, 9, (x, y) => (T && Math.sin(x * 9 + y * 2) * Math.sin(y * 7 + x * 2) > 0.42 ? 'mark' : 'base'));
    P.ball(0, -2.9, 6.4, 3, () => 'soft', 0.08);
    P.leg(7, -22, 7.5, 0, 0.5, false, false);
    P.head(9, -42 + s * 0.5, o);
  },
  flop(P, f, o) { // Belly up, as in Euri's photo.
    const s = Math.sin((f / WAG) * TAU), T = P.tabby;
    P.tail([[-22, -7], [-34, -3], [-43, -9 + s * 4]]);
    P.leg(9, -13, 7 + s, -27, 4, true, false);
    P.tube([[-18, -9.5, 9], [-6, -11, 10.6], [8, -11, 10.4], [18, -11, 8]], (t, v) => {
      if (T && Math.sin(t * 34 + v * 3) * Math.sin(v * 8 + t * 9) > 0.45) return 'mark';
      return v < 0.25 ? 'soft' : 'base';
    });
    P.leg(3, -14, -1 - s, -27, 4, false, false); P.leg(-15, -12, -19 + s, -25, -4, false, true);
    P.head(25, -12, { ...o, flip: true });
  },
};

const cache = new Map();
function sprite(who, pose, frame, face, ham) { // ham: undefined, or how far it swings, in steps
  const key = `${who},${pose},${frame},${face},${ham}`;
  let cv = cache.get(key);
  if (!cv) {
    const P = new Painter(who);
    POSES[pose](P, frame, { face, ham });
    cache.set(key, cv = P.finish());
  }
  return cv;
}

// Paint the common frames ahead of time so none of them cost anything mid-jump.
const COUNT = { stand: WAG, run: RUN, air: 5, hurt: 1, pounce: 1, sit: WAG, drop: 4, land: 2 };
const warm = ['ikatz', 'euri'].flatMap(w => Object.entries(COUNT).flatMap(([p, n]) =>
  Array.from({ length: n }, (_, f) => [w, p, f, p === 'hurt' ? 'scared' : 'open'])));
(function next() {
  if (warm.length) { sprite(...warm.shift()); setTimeout(next, 4); }
})();

function blit(c, cv) {
  const smooth = c.imageSmoothingEnabled;
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, -(OX + 0.5) * PX, -(OY + 0.5) * PX, GW * PX, GH * PX);
  c.imageSmoothingEnabled = smooth;
}

export function drawCat(c, who, a) {
  const t = a.t ?? 0;
  const frame = a.pose === 'drop' ? (a.drop < 0.06 ? 0 : a.drop < 0.12 ? 1 : a.drop < 0.34 ? 2 : 3)
    : a.pose === 'land' ? (a.drop < 0.08 ? 0 : 1)
    : a.pose === 'run' ? Math.floor((a.phase / TAU) * RUN) % RUN
    : a.pose === 'air' ? Math.max(0, Math.min(4, Math.round(2 + (a.vy / 600) * 2)))
      : a.pose === 'pounce' || a.pose === 'hurt' ? 0 : Math.floor(t * 3.2) % WAG;
  const sleepy = a.pose === 'flop' && Math.sin(t * 0.8) > 0;
  const face = a.pose === 'hurt' ? 'scared' : a.meow ? 'meow' : a.blink || sleepy ? 'blink' : 'open';
  c.save(); c.scale(a.face, 1); blit(c, sprite(who, a.pose, frame, face, a.carry ? Math.round((a.swing ?? 0) / SWING) : undefined)); c.restore();
}

export function drawHead(c, who, o = {}) {
  c.save(); c.scale(0.9, 0.9); blit(c, sprite(who, 'head', 0, o.blink ? 'blink' : 'open')); c.restore();
}
