// The two cats, drawn from their photos.
// Ikatz: sleek, coal black, long neck, pale yellow eyes.
// Euri: sturdier grey-brown tabby, banded legs, spotted flanks, cream muzzle, brick nose.
const LOOK = {
  ikatz: { base: '#1b1a21', far: '#111015', belly: '#24232c', paw: '#1b1a21', rim: '#5b5a70', ear: '#5a4048', nose: '#3a3038', eye: '#ecd96f', whisker: '#8d8b9c', girth: 0.94, head: 0.96 },
  euri: { base: '#a99679', far: '#85745c', belly: '#e2d2b2', paw: '#c4b08e', rim: '#cdbb9b', ear: '#c79f92', nose: '#b0614a', eye: '#dba63c', whisker: '#fffaf0', mark: '#352a22', girth: 1.12, head: 1.05 },
};

function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill();
}
function line(c, pts, w, color) {
  c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0], pts[1]);
  if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3]);
  c.stroke();
}
const q = (a, b, d, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * d;

function leg(c, k, hx, hy, fx, fy, bend, far) {
  const kx = (hx + fx) / 2 + bend, ky = (hy + fy) / 2, col = far ? k.far : k.base;
  line(c, [hx, hy, kx, ky, fx, fy - 3], 7.4, col);
  ellipse(c, fx + 2, fy - 3, 5.4, 3.2, far ? k.far : k.paw);
  if (k.mark) {
    for (const t of [0.42, 0.62, 0.82]) {
      const x = q(hx, kx, fx, t), y = q(hy, ky, fy - 3, t);
      line(c, [x - 3.4, y - 0.6, x, y + 1.6, x + 3.4, y - 0.6], 1.9, k.mark);
    }
  }
}

function tail(c, k, pts, w = 6) {
  const [x0, y0, x1, y1, x2, y2] = pts, n = 26;
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = (w / 2) * (1 - t * 0.3);
    const ringed = k.mark && (t > 0.86 || (t > 0.2 && Math.floor(t * 9) % 2 === 0));
    ellipse(c, q(x0, x1, x2, t), q(y0, y1, y2, t), r, r, ringed ? k.mark : k.base);
  }
}

export function drawHead(c, who, o = {}) {
  const k = LOOK[who];
  c.save(); c.scale(k.head, k.head); c.lineCap = 'round'; c.lineJoin = 'round';
  const flat = o.scared ? 5 : 0;
  const ear = (x, lean, far) => {
    c.fillStyle = far ? k.far : k.base;
    c.beginPath(); c.moveTo(x - 6, -6); c.lineTo(x + lean - flat, -21 + flat * 1.4); c.lineTo(x + 6.5, -7); c.fill();
    c.fillStyle = k.ear;
    c.beginPath(); c.moveTo(x - 2.6, -8); c.lineTo(x + lean - flat, -17.5 + flat * 1.4); c.lineTo(x + 4, -8.4); c.fill();
  };
  ear(6.5, 1.5, true); ear(-5.5, -2, false);
  ellipse(c, 0, 0, 13, 11.4, k.base);
  if (who === 'ikatz') {
    ellipse(c, 7.5, 4.6, 6.4, 4.8, k.belly);
    c.strokeStyle = k.rim; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 12, 3.6, 4.5); c.stroke();
  } else {
    ellipse(c, 8, 5, 6.6, 5, '#f0e5cf');
    ellipse(c, 3.6, -1.6, 5, 4.4, '#dccbab'); ellipse(c, 10.4, -1.8, 3.4, 4, '#dccbab');
    // The tabby "M" and cheek stripes.
    line(c, [0.5, -10.5, 1.5, -6.5], 1.9, k.mark); line(c, [4, -11, 4.6, -6], 1.9, k.mark); line(c, [8, -9.6, 7.6, -6], 1.9, k.mark);
    line(c, [-3.4, -9.6, -1.6, -6.6], 1.7, k.mark);
    line(c, [-1.4, 0, -6, 0, -10.6, 2.6], 1.7, k.mark); line(c, [0, 4.6, -4, 5.6, -8, 7.6], 1.6, k.mark);
  }
  if (o.blink) {
    const col = k.mark || k.rim;
    line(c, [0.6, -1, 3.8, 1.2, 7, -1], 1.5, col); line(c, [9.4, -1, 11, 0.8, 12.6, -1], 1.5, col);
  } else {
    if (k.mark) { ellipse(c, 3.8, -1.2, 4.3, 4.1, k.mark); ellipse(c, 10.8, -1.4, 2.9, 3.8, k.mark); }
    ellipse(c, 3.8, -1.2, 3.5, 3.4, k.eye); ellipse(c, 10.8, -1.4, 2.2, 3.1, k.eye);
    const pw = o.scared ? 2.7 : 1.5;
    ellipse(c, 4.4, -1.2, pw, 2.8, '#100e12'); ellipse(c, 11.1, -1.4, pw * 0.7, 2.6, '#100e12');
    ellipse(c, 5.1, -2.4, 0.9, 0.9, '#fff'); ellipse(c, 11.5, -2.5, 0.6, 0.7, '#fff');
  }
  c.fillStyle = k.nose; c.beginPath(); c.moveTo(9, 2); c.lineTo(13, 2); c.lineTo(11.2, 4.4); c.fill();
  if (o.meow) ellipse(c, 10.6, 7.4, 2.4, 2.8, '#7b2f35');
  else line(c, [8, 6.6, 10.4, 7.8, 11.2, 4.8], 1, k.mark || k.rim);
  c.globalAlpha *= 0.75;
  for (const a of [-1.6, 0.8, 3]) line(c, [5, 5 + a * 0.4, -3, 4.4 + a, -9, 5 + a * 2], 0.7, k.whisker);
  c.restore();
}

function coat(c, k) {
  if (!k.mark) return;
  // Bold bars at the shoulder that break into spots along the flank.
  for (const [x, y, h, s] of [[14, -40, 15, -2], [8, -39, 12, -3], [1, -38, 8, -2], [-7, -39, 8, -2], [-14, -39, 9, -1]])
    line(c, [x, y, x + s - 2, y + h / 2, x + s, y + h], 2.7, k.mark);
  for (const [x, y] of [[2, -25], [-4, -26], [-10, -24], [-17, -25], [-1, -21], [-14, -19.5], [6, -22]])
    ellipse(c, x, y, 2.5, 1.7, k.mark, -0.4);
}

// Origin is the ground beneath the cat's middle, facing right.
export function drawCat(c, who, a) {
  const k = LOOK[who], t = a.t;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.scale(a.face * 1.12, 1.12);
  const wag = Math.sin(t * 2.2) * 4;
  const head = { blink: a.blink, scared: a.pose === 'hurt', meow: a.meow };

  if (a.pose === 'sit') {
    tail(c, k, [-12, -5, -34, -3 + wag * 0.4, -25, -18 + wag], 6);
    c.fillStyle = k.base;
    c.beginPath(); c.moveTo(9, -34); c.bezierCurveTo(-8, -36, -21, -20, -18, 0); c.lineTo(9, 0);
    c.bezierCurveTo(15, -10, 17, -26, 9, -34); c.fill();
    ellipse(c, -8, -8, 11 * k.girth, 8.4, k.base);
    if (k.mark) {
      ellipse(c, 10, -22, 4.4, 9, k.belly, -0.1);
      for (const [x, y, h] of [[0, -33, 9], [-7, -29, 9], [-12, -22, 8]]) line(c, [x, y, x - 1, y + h / 2, x + 3, y + h], 2.6, k.mark);
      for (const [x, y] of [[-3, -15], [-9, -11], [-14, -8], [-6, -5], [-12, -3]]) ellipse(c, x, y, 2.5, 1.7, k.mark, 0.4);
    } else line(c, [1, -33, -14, -26, -16, -8], 1.3, k.rim);
    leg(c, k, 11, -20, 12, 0, 1, true); leg(c, k, 6, -20, 6, 0, 1, false);
    ellipse(c, -4, -2.6, 6, 3, k.paw);
    c.translate(9, -42 + Math.sin(t * 2) * 0.5); drawHead(c, who, head);
    c.restore(); return;
  }

  if (a.pose === 'flop') { // Belly up, as in Euri's photo.
    tail(c, k, [-22, -8, -36, -4, -40, -12 + wag], 6);
    ellipse(c, -4, -11, 24, 11 * k.girth, k.base); ellipse(c, -4, -15, 18, 7, k.belly);
    if (k.mark) for (const [x, y] of [[-18, -10], [-12, -7], [-5, -6], [2, -7], [-14, -16], [-6, -17], [2, -15]]) ellipse(c, x, y, 2.7, 1.9, k.mark, 0.5);
    const w = Math.sin(t * 3) * 1.5;
    leg(c, k, 8, -16, 6 + w, -30, 5, true); leg(c, k, 3, -16, -2 - w, -29, 5, false);
    leg(c, k, -16, -14, -20 + w, -27, -5, false);
    c.translate(24, -11); c.scale(1, -1); drawHead(c, who, { ...head, blink: Math.sin(t * 0.8) > 0 });
    c.restore(); return;
  }

  let bob = 0, F, tl, tilt = 0, hx = 24, hy = -41, nod = 0;
  if (a.pose === 'run') {
    const p = a.phase, foot = (x, o) => [x + Math.sin(p + o) * 12, -Math.max(0, Math.cos(p + o)) * 8];
    bob = Math.sin(p * 2) * 1.3; tilt = Math.sin(p) * 0.03;
    F = [foot(17, 0.7), foot(15, 0), foot(-15, 3.8), foot(-17, 3.1)];
    tl = [-22, -31, -36, -34, -45, -42 + Math.sin(p) * 5];
  } else if (a.pose === 'air' || a.pose === 'hurt') {
    const up = Math.max(-1, Math.min(1, -a.vy / 600)); tilt = -up * 0.28; bob = -2;
    F = [[27 + up * 3, -9 - up * 8], [23 + up * 4, -6 - up * 8], [-20 - up * 7, -5 + up * 2], [-25 - up * 7, -3 + up * 2]];
    tl = [-22, -31, -36, -32, -42, -30 + up * 16];
  } else if (a.pose === 'drop') { // crouch, tip over the edge, dive, then level out
    const k = a.drop < 0.06 ? 0 : Math.min(1, (a.drop - 0.06) / 0.1), late = Math.min(1, Math.max(0, (a.drop - 0.3) / 0.15));
    bob = 6 * (1 - k); tilt = 0.72 * k - 0.42 * late; nod = 0.3 + k * 0.2;
    F = [[20 + 18 * k, -17 * k], [16 + 19 * k, -12 * k], [-12 - 15 * k, -15 * k], [-17 - 14 * k, -10 * k]];
    tl = [-22, -30, -38, -33, -47, -44];
  } else if (a.pose === 'land') {
    bob = 8 * Math.max(0, 1 - a.drop / 0.16); nod = 0.1;
    F = [[22, 0], [17, 0], [-14, 0], [-20, 0]]; tl = [-22, -31, -38, -28, -43, -42];
  } else if (a.pose === 'pounce') {
    tilt = 0.02; bob = -3; hx = 27; hy = -36;
    F = [[36, -21], [33, -17], [-34, -20], [-37, -15]];
    tl = [-22, -31, -38, -32, -54, -34];
  } else {
    bob = Math.sin(t * 2) * 0.5; F = [[18, 0], [14, 0], [-14, 0], [-19, 0]];
    tl = [-22, -31, -38, -28, -37, -50 + wag];
  }
  c.translate(0, bob);
  if (a.pose === 'drop') { c.translate(0, -26); c.rotate(tilt); c.translate(0, 26); } else c.rotate(tilt);
  const y = f => f[1] - bob;
  tail(c, k, tl);
  leg(c, k, 16, -24, F[0][0], y(F[0]), 2, true); leg(c, k, -15, -24, F[2][0], y(F[2]), -5, true);

  c.save(); c.translate(0, -28); c.scale(1, k.girth); c.translate(0, 28);
  const body = new Path2D('M-25 -28 C-24 -40 -6 -37 7 -38 C13 -39 16 -46 24 -48 C34 -44 29 -22 17 -18 C6 -15 -6 -19 -13 -16 C-23 -13 -27 -20 -25 -28Z');
  c.fillStyle = k.base; c.fill(body);
  c.save(); c.clip(body);
  ellipse(c, 4, -15, 24, 5.4, k.belly); ellipse(c, 27, -30, 6, 10, k.belly);
  coat(c, k);
  c.restore();
  if (who === 'ikatz') { c.strokeStyle = k.rim; c.lineWidth = 1.3; c.stroke(new Path2D('M-22 -33 C-18 -38 -6 -36.5 7 -37.4 C11 -38 13 -41 16 -43')); }
  c.restore();

  leg(c, k, 14, -24, F[1][0], y(F[1]), 2, false); leg(c, k, -17, -25, F[3][0], y(F[3]), -5, false);
  c.translate(hx, hy); c.rotate(-tilt * (nod ? 1 : 0.7) + nod); drawHead(c, who, head);
  c.restore();
}
