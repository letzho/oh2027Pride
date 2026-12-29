import { GROUPS, students } from './students';
import { LION, POSTER_ASPECT, ZONE_MARKERS } from './poster';

export { POSTER_ASPECT, ZONE_MARKERS };

const prideText =
  'PRIDE nurtures students through innovation, entrepreneurship and real-world learning. Celebrating their journey from budding ideas to founders and alumni impact.';

const PRIDE_HOTSPOT = {
  id: 'pride-lion',
  layer: 'pride',
  label: 'The PRIDE',
  icon: '🦁',
  color: '#c9a227',
  ...LION,
  kind: 'info',
  info: {
    title: 'The PRIDE',
    subtitle: 'Found & Lead',
    text: prideText,
  },
};

/** Aimable points: the PRIDE lion plus one white dot per student folder. */
export const HOTSPOTS = [
  PRIDE_HOTSPOT,
  ...students.map(({ groupId, dot, profile }) => ({
    id: `student-${profile.id}`,
    layer: groupId,
    ...GROUPS[groupId],
    x: dot.x,
    y: dot.y,
    slot: dot.slot,
    profile,
  })),
];

/** Poster fraction (0–1, origin top left) to MindAR anchor space (centre origin, Y up). */
export const posterPoint = (point) => ({
  x: point.x - 0.5,
  y: (0.5 - point.y) * POSTER_ASPECT,
  z: 0,
});
