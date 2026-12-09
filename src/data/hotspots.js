import { GROUPS, students } from './students';

/** mountain2.jpeg is 1445×1089. MindAR local Y is up, in units of image width. */
export const POSTER_ASPECT = 1089 / 1445;

const prideText =
  'PRIDE nurtures students through innovation, entrepreneurship and real-world learning. Celebrating their journey from budding ideas to founders and alumni impact.';

const PRIDE_HOTSPOT = {
  id: 'pride-lion',
  layer: 'pride',
  label: 'The PRIDE',
  icon: '🦁',
  color: '#c9a227',
  x: 0.117,
  y: 0.161,
  kind: 'info',
  info: {
    title: 'The PRIDE',
    subtitle: 'Found & Lead',
    text: prideText,
  },
};

/** One dot per student folder in /students, plus the PRIDE lion. */
export const HOTSPOTS = [
  PRIDE_HOTSPOT,
  ...students.map(({ groupId, dot, profile }) => ({
    id: `student-${profile.id}`,
    layer: groupId,
    ...GROUPS[groupId],
    x: dot.x,
    y: dot.y,
    profile,
  })),
];

export const posterPoint = (hotspot) => ({
  x: hotspot.x - 0.5,
  y: (0.5 - hotspot.y) * POSTER_ASPECT,
  z: 0,
});
