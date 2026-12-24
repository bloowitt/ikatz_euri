// Level data. Horizontal units are tiles; `h` is height above the floor, in tiles.
// Solids:  solid = blocks from every side, otherwise you can jump up through it.
export const T = 48;

function builder(meta) {
  const L = { solids: [], ents: [], treats: [], cans: [], decor: [], hints: [], pits: [], killH: -1.1, ...meta };
  const add = (style, x, w, top, height, solid, extra) =>
    L.solids.push({ style, x: x * T, y: -top * T, w: w * T, h: height * T, solid, ...extra });
  const ent = (type, x, h, w, hh, extra) =>
    L.ents.push({ type, x: x * T, y: -h * T - hh, w, h: hh, on: true, ...extra });

  const b = {
    L,
    // Ground from x0 to x1, optionally raised.
    floor: (x0, x1, h = 0) => add('floor', x0, x1 - x0, h, 14 + h, true),
    pit: (x0, x1) => L.pits.push({ x: x0 * T, w: (x1 - x0) * T }),
    block: (style, x, w, top, base = 0) => add(style, x, w, top, top - base, true, { legs: 1.7 * T }),
    plat: (style, x, w, h, extra) => add(style, x, w, h, 0.35, false, extra),
    sofa(x, w) {
      L.decor.push({ type: 'sofa', x: x * T, y: 0, w: w * T });
      add('none', x + 0.3, w - 0.6, 1.1, 0.3, false);
      add('none', x, w, 2.3, 0.3, false);
    },
    catTree(x, heights) {
      const top = Math.max(...heights);
      L.decor.push({ type: 'post', x: (x + 1.5) * T, y: 0, h: top * T });
      heights.forEach((h, i) => add('carpet', x + (i % 2 ? 1 : 0), 2, h, 0.3, false));
    },
    // A wall down to a doorway two tiles high, blocked by cardboard boxes.
    boxedDoor(x) {
      add('wall', x, 1, 30, 28, true);
      for (const h of [0, 1]) ent('crate', x, h, T, T);
    },
    crate: (x, h) => ent('crate', x, h, T, T),
    roomba: (x0, x1) => ent('roomba', x0, 0, 66, 18, { x0: x0 * T, x1: x1 * T, v: 95 }),
    spray: (x, h) => ent('spray', x, h, 28, 46, { cd: 1.2 }),
    cucumber: (x, h = 0) => ent('cucumber', x, h, 50, 14),
    pigeon: (x, h, range = 2) => ent('pigeon', x, h, 38, 26, { cx: x * T, cy: -h * T - 26, r: range * T, dir: -1 }),
    mover: (x, h, w, dx, dh, period, look) =>
      ent('mover', x, h, w * T, 16, { x0: x * T, y0: -h * T, dx: dx * T, dy: -dh * T, period, look, y: -h * T }),
    burner: (x, w, h, phase = 0) => ent('burner', x, h, w * T, 14, { phase, on: false }),
    bed: (x, h = 0) => ent('bed', x, h, 72, 22, { on: false }),
    goal: (x, h = 0) => ent('goal', x, h, 60, 26),
    treats(...list) { for (const [x, h] of list) L.treats.push({ x: x * T, y: -h * T }); },
    row(x, h, n, step = 1) { for (let i = 0; i < n; i++) L.treats.push({ x: (x + i * step) * T, y: -h * T }); },
    arc(x, h, n, rise = 1.3) {
      for (let i = 0; i < n; i++) L.treats.push({ x: (x + i) * T, y: -(h + Math.sin((i / (n - 1)) * Math.PI) * rise) * T });
    },
    can: (x, h) => L.cans.push({ x: x * T, y: -h * T }),
    decor: (type, x, h = 0, extra) => L.decor.push({ type, x: x * T, y: -h * T, ...extra }),
    hint: (x, h, ...lines) => L.hints.push({ x: x * T, y: -h * T, lines }),
    ends(len) { L.length = len * T; add('wall', -1, 1, 40, 54, true); add('wall', len, 1, 40, 54, true); },
  };
  return b;
}

function livingRoom() {
  const b = builder({ name: 'The Living Room', theme: 'living', start: 3 });
  b.ends(110);
  b.floor(0, 30); b.pit(30, 33); b.floor(33, 66); b.pit(66, 72); b.floor(72, 110);

  b.hint(3.2, 4.4, 'Breakfast is late.', '← → to walk', 'SPACE to jump');
  b.decor('window', 10.2, 5.6); b.decor('plant', 7);
  b.sofa(9, 6);
  b.row(10, 1.6, 4); b.row(10.5, 2.8, 4);
  b.plat('table', 17.5, 3, 1.4);
  b.treats([18.5, 2], [19.5, 2]);
  b.decor('picture', 18.2, 4);
  b.catTree(22, [1.5, 3, 4.5, 6]);
  b.plat('shelf', 26, 3.2, 7);
  b.can(27.6, 7.8); b.row(26.4, 7.5, 1);
  b.arc(29, 1.2, 6);

  b.roomba(35, 43);
  b.hint(35.6, 4.4, 'The vacuum bites', 'at ankle height.', 'Pounce, or ride it!');
  b.decor('window', 39, 3.4);
  b.row(37, 1.6, 5);
  b.hint(43.2, 5.2, 'Too tall?', 'Go up in steps.', 'Euri can just leap.');
  b.plat('table', 44.6, 1.8, 1.7);
  b.block('bookcase', 47, 2, 4);
  b.treats([47.5, 4.6], [48.5, 4.6]);
  b.hint(51.4, 4.4, 'Boxes in the way?', 'X to POUNCE', 'right through.');
  b.decor('lamp', 56);
  b.boxedDoor(58);
  b.bed(60.5);

  b.plat('shelf', 68, 2, 1.2);
  b.arc(66, 1.6, 6, 1);
  b.hint(73.4, 4.4, 'Is that a…', 'CUCUMBER?!');
  b.cucumber(76.5);
  b.plat('shelf', 78.5, 4, 6.4);
  b.can(81.6, 7.2); b.treats([77, 4], [77, 5.2], [79.2, 7], [80.2, 7]);
  b.decor('picture', 74.4, 6.2);
  b.sofa(80, 6);
  b.row(81, 1.6, 4);
  b.plat('table', 89, 2.4, 1.4); b.spray(90, 1.4);
  b.decor('window', 87.5, 3.8);
  b.block('wardrobe', 94, 6, 4.2, 1.7);
  b.crate(94, 0); b.crate(99, 0);
  b.can(97, 0.8); b.row(95, 4.8, 5);
  b.decor('plant', 102.4);
  b.goal(106);
  return b.L;
}

function kitchen() {
  const b = builder({ name: 'The Kitchen', theme: 'kitchen', start: 2.5 });
  b.ends(124);
  b.floor(0, 40); b.pit(40, 47); b.floor(47, 78); b.pit(78, 92); b.floor(92, 124);

  b.hint(2.4, 4.6, 'Stoves glow orange', 'before they bite.', 'Wait, then run.');
  b.block('bin', 7.2, 1.5, 1.3);
  b.block('counter', 9.5, 15, 2.3);
  b.burner(13, 2.2, 2.3, 0); b.burner(18, 2.2, 2.3, 1.6);
  b.row(10.5, 2.9, 2); b.row(16, 2.9, 2); b.row(21.5, 2.9, 2);
  b.decor('bottle', 11.8, 2.3); b.decor('bread', 16.2, 2.3); b.decor('jug', 23, 2.3);
  b.plat('shelf', 13.6, 5, 5); b.row(14, 5.5, 5);
  b.decor('window', 26.6, 3.6);
  b.roomba(26, 32);
  b.row(27, 1.6, 5);
  b.plat('table', 32.7, 1.6, 2);
  b.block('fridge', 34.5, 2.2, 4.5);
  b.plat('cupboard', 38, 4, 6.9); b.can(40.6, 7.7); b.treats([36, 5.4], [37.4, 6.6]);
  b.mover(40.4, 0.2, 2, 4.4, 0, 5, 'tray');
  b.arc(40.5, 1.6, 6, 0.8);
  b.bed(47.8);

  b.plat('table', 51.5, 2.6, 1.6); b.spray(52.4, 1.6);
  b.decor('window', 50.2, 3.8);
  b.boxedDoor(57);
  b.block('washer', 61, 2, 2);
  b.treats([61.5, 2.6], [62.5, 2.6]);
  b.cucumber(65.5);
  b.plat('cupboard', 67.5, 8, 6.6); b.row(68, 7.2, 5); b.can(74.6, 7.4);
  b.pigeon(71, 2.2, 2);
  b.decor('bins', 73);

  b.block('counter', 80.6, 3.2, 1.4, -2); b.burner(81.4, 1.6, 1.4, 0.4);
  b.block('counter', 86, 3, 2.3, -2); b.treats([87, 2.9], [88, 2.9]);
  b.arc(83.5, 2.6, 3, 1); b.arc(89.4, 2.4, 3, 0.8);
  b.bed(92.8);

  b.roomba(96, 104); b.plat('table', 98.5, 3, 1.8); b.row(98.8, 2.4, 3);
  b.decor('window', 98.4, 4);
  b.plat('table', 104.7, 1.6, 2);
  b.block('fridge', 106.5, 2.2, 4.5); b.spray(107.2, 4.5);
  b.block('wardrobe', 111, 5, 4, 1.7);
  b.crate(111, 0); b.crate(115, 0); b.can(113.5, 0.8);
  b.row(111.7, 4.6, 4);
  b.goal(120);
  return b.L;
}

function rooftops() {
  const b = builder({ name: 'Over the Balcony', theme: 'roofs', start: 2.5, killH: -7 });
  b.ends(130);
  b.floor(0, 13, 0);
  b.hint(2.4, 4.4, 'Someone left the', 'balcony door open.', 'Mind the gaps.');
  b.decor('plant', 7.2);
  b.plat('table', 9, 2.4, 1.4); b.row(9.4, 2, 2);

  b.floor(16, 22, 1); b.arc(12.8, 1.4, 4, 1.2);
  b.pigeon(19, 2.6, 2);
  b.floor(25, 30, 2.6); b.arc(22, 2.4, 4, 1.4);
  b.plat('awning', 27, 3, 5); b.row(27.4, 5.6, 3);
  b.plat('awning', 23, 2.4, 7.4); b.can(24.2, 8.2);

  b.mover(31, 2.6, 2.2, 6, 0, 5.5, 'basket');
  b.row(32, 4, 6);
  b.floor(41, 54, 1.5); b.bed(42, 1.5);
  b.spray(47, 1.5);
  b.decor('plant', 45, 1.5);
  b.plat('awning', 48.9, 1.8, 3.6);
  b.block('chimney', 51, 1.6, 5.7, 1.5); b.treats([51.4, 6.3], [52.2, 6.3]);

  b.mover(55.2, 1, 2.2, 0, 4.4, 4.5, 'basket');
  b.floor(58.5, 72, 4); b.row(59.5, 4.6, 3);
  b.pigeon(63, 5.4, 2.5); b.pigeon(68, 6, 2);
  b.cucumber(65, 4); b.plat('awning', 66.5, 3, 10); b.can(68.2, 10.8);
  b.treats([65.5, 7], [65.5, 8.2]);

  b.plat('awning', 74, 2, 3.4); b.plat('awning', 78, 2, 2.6);
  b.pigeon(76.6, 4.6, 1.2);
  b.treats([74.6, 4], [75.2, 4], [78.6, 3.2], [79.2, 3.2]);
  b.floor(82, 98, 1.5); b.bed(83, 1.5);
  b.block('chimney', 88, 1, 30, 3.5);
  b.crate(88, 1.5); b.crate(88, 2.5);
  b.spray(94.5, 1.5); b.decor('plant', 91, 1.5);

  b.mover(99, 1.5, 2, 5, 2.5, 5, 'basket');
  b.arc(99.5, 3.6, 6, 1);
  b.floor(108, 113, 3.6); b.pigeon(110.5, 5, 2);
  b.block('loft', 116, 5, 5.4, 3.2); b.floor(115, 130, 1.5);
  b.crate(116, 1.5); b.crate(120, 1.5); b.can(118.5, 2.3); b.row(116.6, 6, 4);
  b.decor('plant', 123, 1.5);
  b.goal(126, 1.5);
  return b.L;
}

export const LEVELS = [livingRoom(), kitchen(), rooftops()];
