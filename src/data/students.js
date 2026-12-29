import { STAGE_ORDER, STAGE_META } from './journeyStages';
import { getSlot, SLOT_GROUP } from './poster';

/**
 * Students are loaded at build time from /students/<folder>/profile.txt
 * plus a photo in the same folder. See students/_TEMPLATE/profile.txt
 * for the file format. Folders starting with "_" are skipped.
 */

export const GROUPS = {
  budding: { label: 'Budding', icon: '●', color: '#22c55e' },
  founders: { label: 'Founders', icon: '◆', color: '#e11d48' },
  alumni: { label: 'Alumni', icon: '▲', color: '#f5c542' },
};

const texts = import.meta.glob('/students/*/profile.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const photos = import.meta.glob('/students/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  query: '?url',
  import: 'default',
  eager: true,
});

const folderOf = (filePath) => filePath.split('/')[2];

/** Parse "key: value" lines with [section] headers into a plain object. */
export const parseProfileText = (raw) => {
  const result = { stages: {} };
  let target = result;
  let lastKey = null;

  for (const rawLine of raw.replace(/^﻿/, '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const section = line.match(/^\[(.+)\]$/);
    if (section) {
      const id = section[1].trim().toLowerCase();
      result.stages[id] = result.stages[id] ?? {};
      target = result.stages[id];
      lastKey = null;
      continue;
    }

    const pair = line.match(/^([A-Za-z]+)\s*:\s*(.*)$/);
    if (pair) {
      lastKey = pair[1].toLowerCase();
      target[lastKey] = pair[2].trim();
    } else if (lastKey) {
      target[lastKey] = `${target[lastKey]} ${line}`.trim();
    }
  }

  return result;
};

/** "F3" picks a white dot on the poster; "47, 35" is a free position in percent. */
const parseDot = (value) => {
  const text = (value ?? '').trim();
  const found = /^[A-Za-z]\d+$/.test(text) ? getSlot(text) : null;
  if (found) return { x: found.x, y: found.y, slot: found.id, group: SLOT_GROUP[found.id[0]] };

  const nums = text.split(/[,\s]+/).filter(Boolean).map(Number);
  if (nums.length !== 2 || nums.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) return null;
  return { x: nums[0] / 100, y: nums[1] / 100, slot: null, group: null };
};

const pickPhoto = (folder) => {
  const inFolder = Object.entries(photos).filter(([file]) => folderOf(file) === folder);
  const named = inFolder.find(([file]) => /\/photo\.[a-z]+$/i.test(file));
  return (named ?? inFolder[0])?.[1] ?? null;
};

const buildStudent = (folder, raw) => {
  const data = parseProfileText(raw);
  const problems = [];

  if (!data.name) problems.push('missing "name:"');
  const dot = parseDot(data.dot);
  if (!dot) problems.push('"dot:" must be a white-dot ID such as F3 (see the /?dots page)');
  const groupId = dot?.group ?? (data.group ?? '').toLowerCase();
  if (dot && !GROUPS[groupId]) problems.push(`"group:" must be one of ${Object.keys(GROUPS).join(', ')}`);
  const image = pickPhoto(folder);
  if (!image) problems.push('no photo found (add photo.jpg to the folder)');

  if (problems.length) return { folder, problems };

  const stages = STAGE_ORDER.map((id) => {
    const stage = data.stages[id] ?? {};
    return {
      id,
      year: stage.year ?? '',
      title: stage.title ?? `The ${STAGE_META[id].label}`,
      intro: stage.intro ?? '',
      detail: stage.detail ?? '',
    };
  });

  return {
    folder,
    problems: [],
    groupId,
    dot,
    profile: {
      id: folder,
      name: data.name,
      title: data.title ?? '',
      image,
      quote: data.quote ?? '',
      lesson: data.lesson ?? '',
      stages,
    },
  };
};

const takenSlots = new Map();

const results = Object.entries(texts)
  .map(([file, raw]) => ({ folder: folderOf(file), raw }))
  .filter(({ folder }) => !folder.startsWith('_'))
  .sort((a, b) => a.folder.localeCompare(b.folder))
  .map(({ folder, raw }) => buildStudent(folder, raw))
  .map((result) => {
    const slot = result.dot?.slot;
    if (!slot || result.problems.length) return result;
    if (takenSlots.has(slot)) {
      return { folder: result.folder, problems: [`dot ${slot} is already used by "${takenSlots.get(slot)}"`] };
    }
    takenSlots.set(slot, result.folder);
    return result;
  });

/** Folders that could not be loaded, with the reasons. Shown on the /?dots page. */
export const studentProblems = results.filter((r) => r.problems.length);

studentProblems.forEach(({ folder, problems }) => {
  console.warn(`[students] skipped "${folder}": ${problems.join('; ')}`);
});

export const students = results.filter((r) => !r.problems.length);
