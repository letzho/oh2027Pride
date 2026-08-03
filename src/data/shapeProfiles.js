import { profiles } from './profiles';

export const SHAPE_TARGETS = {
  triangle: {
    id: 'triangle',
    label: 'Triangle',
    icon: '△',
    color: '#f59e0b',
    profile: profiles.find((p) => p.id === 'marcus'),
  },
  rectangle: {
    id: 'rectangle',
    label: 'Rectangle',
    icon: '▭',
    color: '#3b82f6',
    profile: profiles.find((p) => p.id === 'arjun'),
  },
  circle: {
    id: 'circle',
    label: 'Circle',
    icon: '●',
    color: '#a855f7',
    profile: profiles.find((p) => p.id === 'sarah'),
  },
};

export const SHAPE_ORDER = ['triangle', 'rectangle', 'circle'];

export const getShapeTarget = (shapeId) => SHAPE_TARGETS[shapeId] ?? null;
