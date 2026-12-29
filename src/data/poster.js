/**
 * Layout of the printed poster (mountain3.JPG, 925 × 658 px).
 * Positions are pixel centres measured on that image.
 * If the poster artwork changes, re-measure these and run `npm run compile:target`.
 */
export const POSTER_WIDTH = 925;
export const POSTER_HEIGHT = 658;
export const POSTER_ASPECT = POSTER_HEIGHT / POSTER_WIDTH;
export const POSTER_SRC = '/targets/mountain.jpeg';

const at = (x, y) => ({ x: x / POSTER_WIDTH, y: y / POSTER_HEIGHT });

/** The PRIDE lion logo, top left. */
export const LION = at(77, 88);

/**
 * Small white dots, one student each. The letter is the zone:
 *   A = Alumni (gold, top), F = Founders (red, middle), B = Budding (green, bottom).
 * Numbered left to right; B1–B9 is the upper green path, B10–B16 the lower one.
 */
const slot = (id, x, y) => ({ id, ...at(x, y) });

export const SLOTS = [
  slot('A1', 541, 141),
  slot('A2', 593, 144),
  slot('A3', 640, 139),

  slot('F1', 223, 380),
  slot('F2', 295, 367),
  slot('F3', 362, 328),
  slot('F4', 437, 340),
  slot('F5', 499, 336),
  slot('F6', 586, 309),
  slot('F7', 684, 333),
  slot('F8', 818, 346),

  slot('B1', 156, 493),
  slot('B2', 263, 489),
  slot('B3', 369, 483),
  slot('B4', 456, 496),
  slot('B5', 523, 482),
  slot('B6', 601, 477),
  slot('B7', 675, 505),
  slot('B8', 758, 495),
  slot('B9', 831, 490),
  slot('B10', 123, 583),
  slot('B11', 275, 561),
  slot('B12', 408, 577),
  slot('B13', 503, 552),
  slot('B14', 603, 557),
  slot('B15', 729, 588),
  slot('B16', 875, 561),
];

export const SLOT_GROUP = { A: 'alumni', F: 'founders', B: 'budding' };

export const getSlot = (id) => SLOTS.find((s) => s.id === id.toUpperCase());

/** Big orange circles: neon titles for each stage of the climb. */
export const ZONE_MARKERS = [
  { id: 'zone-budding', text: 'Journey Begins', color: '#4ade80', ...at(501, 599) },
  { id: 'zone-founders', text: 'Startup Founders', color: '#f43f5e', ...at(532, 426) },
  { id: 'zone-alumni', text: 'Our Alumni', color: '#facc15', ...at(559, 238) },
];
