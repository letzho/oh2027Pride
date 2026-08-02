export const STAGE_ORDER = [
  'vision',
  'idea',
  'action',
  'challenge',
  'growth',
  'impact',
];

export const STAGE_META = {
  vision: {
    id: 'vision',
    label: 'Vision',
    tagline: 'Saw a problem. Wanted to solve it.',
    icon: '👁',
    color: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.65)',
  },
  idea: {
    id: 'idea',
    label: 'Idea',
    tagline: 'Turned an idea into a plan.',
    icon: '💡',
    color: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.65)',
  },
  action: {
    id: 'action',
    label: 'Action',
    tagline: 'Built the first prototype.',
    icon: '⚡',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.65)',
  },
  challenge: {
    id: 'challenge',
    label: 'Challenge',
    tagline: 'Faced failures, kept going.',
    icon: '⛰',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.65)',
  },
  growth: {
    id: 'growth',
    label: 'Growth',
    tagline: 'Attracted users and investors.',
    icon: '📈',
    color: '#14b8a6',
    glow: 'rgba(20, 184, 166, 0.65)',
  },
  impact: {
    id: 'impact',
    label: 'Impact',
    tagline: 'Helping thousands every day.',
    icon: '❤',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.65)',
  },
};

/** Body point + inward label anchor (all % inside frame) */
export const HOTSPOT_LAYOUT = {
  vision:    { x: 44, y: 13, labelX: 18, labelY: 12, labelSide: 'right' },
  idea:      { x: 56, y: 13, labelX: 82, labelY: 12, labelSide: 'left' },
  action:    { x: 42, y: 36, labelX: 18, labelY: 34, labelSide: 'right' },
  challenge: { x: 50, y: 42, labelX: 82, labelY: 40, labelSide: 'left' },
  growth:    { x: 50, y: 58, labelX: 18, labelY: 56, labelSide: 'right' },
  impact:    { x: 50, y: 84, labelX: 82, labelY: 80, labelSide: 'left' },
};

/** Hover regions — split head into left (vision) and right (idea) */
export const BODY_ZONES = {
  vision:    { x: 42, y: 13, w: 24, h: 14 },
  idea:      { x: 58, y: 13, w: 24, h: 14 },
  action:    { x: 42, y: 36, w: 30, h: 14 },
  challenge: { x: 50, y: 42, w: 28, h: 12 },
  growth:    { x: 50, y: 58, w: 28, h: 12 },
  impact:    { x: 50, y: 84, w: 30, h: 14 },
};
