// The house: one connected map. Units are tiles; `h` is height above the floor.
//
//   entrance hall <-> hallway <-> living room
//                       |               |  sliding door: balcony
//                       |  doors: toilet, bureau, bedroom, kitchen
import { T } from './levels.js';
import { t } from './lang.js';

export const CEILING = 8.7, DOOR_H = 5.6, DOOR_W = 2.8;
export const START = { room: 'kitchen', x: 12.4 };

// exits: walk off that side of the room.
// doors: press up in front of them. `turn` is the way you face when you come through.
function room(id, width, { left, right, doors = [] }, furnish) {
  const R = {
    id, get name() { return t(id); }, w: width * T, length: width * T, start: 1, killH: -4,
    exits: { left, right }, doors: doors.map(([to, x, o]) => ({ to, x: x * T, slide: 0, ...o })),
    solids: [], decor: [], front: [], ents: [], treats: [], cans: [], pits: [], hints: [],
  };
  const add = (style, x, w, top, height, solid) => R.solids.push({ style, x: x * T, y: -top * T, w: w * T, h: height * T, solid, legs: 0 });
  add('shell', -3, width + 6, 0, 8, true);
  add('shell', -3, width + 6, CEILING + 3, 3, true);
  for (const [exit, x] of [[left, -1], [right, width]]) {
    if (exit) { add('shell', x, 1, CEILING, CEILING - DOOR_H, true); add('shell', x < 0 ? -3 : width + 1, 2, CEILING, CEILING, true); }
    else add('shell', x < 0 ? -3 : width, 3, CEILING, CEILING, true);
  }
  furnish({
    // Something to look at.
    put: (type, x, h = 0, o = {}) => R.decor.push({ type, x: x * T, y: -h * T, ...o, ...(o.w ? { w: o.w * T } : {}) }),
    front: (type, x, h = 0, o = {}) => R.front.push({ type, x: x * T, y: -h * T, ...o, ...(o.w ? { w: o.w * T } : {}) }),
    // A ledge: jump up through it, stand on it, press down to leave it. Style draws it; 'none' is invisible.
    ledge: (x, w, h, style = 'none') => add(style, x, w, h, 0.3, false),
    // A solid wall or beam.
    wall: (style, x, w, top, h) => add(style, x, w, top, h, true),
    // A box the cats can push between min and max, and stand on.
    box: (x, w, h, min, max) => R.ents.push({ type: 'box', x: x * T, y: -h * T, w: w * T, h: h * T, min: min * T, max: max * T }),
    // Furniture drawn from its top down to the floor. Cats walk past in front of it.
    piece: (style, x, w, h) => add(style, x, w, h, h, false),
  });
  return R;
}

// Where Euri is locked in: a box in the entrance hall, on a high shelf until Ikatz knocks it off.
export const CARRIER = { room: 'entrance', x: 11.2 * T, y: -6 * T, w: 2.5 * T, h: 1.8 * T };
// Its key: on top of the wardrobe. To hide it elsewhere, change the room, x and height.
export const KEY = { room: 'bedroom', x: 3.7 * T, y: -5.3 * T };
// The plate of ham on the kitchen table.
export const HAM = { room: 'kitchen', x: 16.7 * T, y: -3.9 * T, w: 72, h: 30 };

export const HOUSE = Object.fromEntries([
  room('hallway', 24, { left: 'entrance', right: 'living', doors: [['toilet', 3.6], ['bureau', 9.2], ['bedroom', 14.8], ['kitchen', 20.4]] }, b => {
    b.put('runner', 1.5, 0, { w: 21 });
    b.put('shoeCabinet', 5.4); b.ledge(5.4, 2, 1.7);
    b.put('picture', 11, 3.7);
    b.put('stool', 16.7); b.ledge(16.7, 1.8, 1.3);
    b.put('picture', 16.7, 3.9);
    for (const x of [6.4, 12, 17.6]) b.put('ceilingLamp', x, CEILING);
  }),

  // Euri is on the shelf. Ikatz reaches 2.85, so he needs the moving box under it; the arch stops him from
  // leaping across from where the box starts.
  room('entrance', 15, { right: 'hallway' }, b => {
    b.put('frontDoor', 0.4, 0); b.put('doormat', 0.3, 0);
    b.box(3.7, 1.9, 1.7, 2, 8.6);
    b.wall('arch', 7.7, 0.6, CEILING, CEILING - 4.6);
    b.put('mirror', 8.6, 3.1);
    b.put('coats', 10.8, 3.9); b.put('shoeRack', 10.75); b.ledge(10.75, 3.1, 1.1);
    b.ledge(10.5, 3.5, 4.2, 'shelf'); // the carrier stands on it
    b.put('umbrellas', 14.1, 0);
    b.put('ceilingLamp', 4.8, CEILING); b.put('ceilingLamp', 9.9, CEILING);
  }),

  room('living', 40, { left: 'hallway', doors: [['balcony', 37.3, { look: 'sliding', turn: -1 }]] }, b => {
    b.put('radiator', 0.4);
    b.piece('bookcase', 2.4, 2.4, 4.4);
    b.put('stool', 5.1, 0, { tall: 86 }); b.ledge(5.1, 1.8, 1.8);
    b.put('tv', 7.4); b.ledge(7.4, 5, 1.6);
    b.put('rug', 13, 0, { w: 6 });
    b.ledge(14.4, 3.4, 1.3, 'table');
    b.put('picture', 15.3, 4);
    b.put('lamp', 19.2);
    b.put('sofa', 21.2, 0, { w: 7 }); b.ledge(21.5, 6.4, 1.1); b.ledge(21.2, 7, 2.3);
    b.ledge(22.6, 4.4, 4.8, 'shelf'); b.put('books', 23, 4.8);
    b.put('plant', 29.4);
    b.put('post', 33, 0, { h: 6 * T });
    [6, 4.5, 3, 1.5].forEach((h, i) => b.ledge(32.8 - (i % 2), 2, h, 'carpet'));
  }),

  // Runs right to left from the sliding door.
  room('balcony', 30, { doors: [['living', 27.3, { look: 'sliding', turn: -1 }]] }, b => {
    b.put('acUnit', 0.8); b.ledge(0.8, 2.8, 2.1);
    b.put('clothes', 4.6, CEILING, { w: 9 }); b.ledge(4.6, 9, 4.7);
    b.put('shutters', 17.6, 5.9);
    b.put('bench', 16.2, 0, { w: 5.4 }); b.ledge(16.2, 5.4, 1.4);
    b.put('plant', 22.7); b.put('wallLamp', 24, 5.4);
    b.front('railing', 0, 0, { w: 30 });
  }),

  room('toilet', 15, { doors: [['hallway', 2.2]] }, b => {
    b.put('litterBox', 4.6); b.ledge(4.8, 2, 2.2);
    b.put('wc', 7.5); b.ledge(7.5, 1.2, 1.25); b.ledge(8.5, 0.9, 2.3);
    b.put('bathMirror', 9.95, 3.4);
    b.put('basin', 9.8); b.ledge(9.8, 2, 2.2);
    b.put('shower', 12.1); b.put('towel', 7.3, 4.6);
  }),

  // Everything here is too high for Ikatz (he reaches 2.85); Euri (4.27) can get to the ham.
  room('kitchen', 31, { left: 'hallway' }, b => {
    b.piece('fridge', 3, 2.6, 5.5);
    b.put('hood', 6.75, 6.2);
    b.put('stove', 6.5); b.ledge(6.5, 2.6, 3.8); b.put('cook', 7.2);
    b.put('cupboard', 9.9); b.ledge(9.9, 3.2, 5.5);
    b.put('window', 18.4, 7.6);
    b.ledge(16.2, 6, 3.9, 'table'); // the ham is on it
    b.put('washer', 25.4); b.ledge(25.4, 2.6, 3.7);
    b.ledge(24.9, 3.6, 5.6, 'shelf'); b.put('detergent', 25.3, 5.6);
    b.ledge(24.9, 3.6, 7.2, 'shelf'); b.put('jars', 25.3, 7.2);
  }),

  room('bedroom', 20, { left: 'hallway' }, b => {
    b.piece('wardrobe', 2, 3.4, 5.3);
    b.ledge(5.8, 1.7, 3.6, 'shelf'); b.put('books', 5.9, 3.6, { n: 5 });
    b.put('window', 9.2, 5.5);
    b.put('rug', 7, 0, { w: 9 });
    b.put('bed', 7.8, 0, { w: 7.2, look: 'double' }); b.ledge(7.8, 7, 1.6);
    b.put('nightstand', 15.4); b.ledge(15.4, 1.4, 1.6);
    b.put('drawers', 17.2); b.ledge(17.2, 2.4, 2.4);
    b.put('picture', 17.4, 4);
  }),

  room('bureau', 18, { left: 'hallway' }, b => {
    b.ledge(2.6, 3.8, 4.8, 'shelf'); b.put('books', 2.8, 4.8);
    b.put('desk', 2.4); b.ledge(2.4, 4.6, 2.3);
    b.put('officeChair', 6.9); b.ledge(6.9, 1.4, 1.3);
    b.put('window', 10.2, 5.3);
    b.put('bed', 9, 0, { w: 6, look: 'single' }); b.ledge(9, 5.8, 1.5);
    b.piece('bookcase', 15.5, 2, 4.2);
  }),
].map(R => [R.id, R]));

// The way out within reach, if any: side exits trigger by walking, doors only when `up` is pressed.
export function doorHere(R, p) {
  if (!p.grounded || Math.abs(p.y + p.h) > 2) return undefined;
  return R.doors.find(d => Math.abs(p.x + p.w / 2 - d.x) < 0.95 * T);
}
export function wayOut(R, p, up) {
  const mid = p.x + p.w / 2;
  if (R.exits.left && mid < -0.2 * T) return R.exits.left;
  if (R.exits.right && mid > R.w + 0.2 * T) return R.exits.right;
  const door = up && doorHere(R, p);
  return door && !door.shut ? door.to : undefined;
}
// Where you appear in room R when you come from room `from`.
export function arrival(R, from, width) {
  if (R.exits.left === from) return { x: 0.5 * T, face: 1 };
  if (R.exits.right === from) return { x: R.w - 0.5 * T - width, face: -1 };
  const door = R.doors.find(d => d.to === from);
  return { x: door.x - width / 2, turn: door.turn };
}
