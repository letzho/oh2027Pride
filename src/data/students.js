import { STAGE_ORDER, STAGE_META } from './journeyStages';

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

const parseDot = (value) => {
  const nums = (value ?? '').split(/[,\s]+/).filter(Boolean).map(Number);
  if (nums.length !== 2 || nums.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) return null;
  return { x: nums[0] / 100, y: nums[1] / 100 };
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
  if (!dot) problems.push('"dot:" must be two numbers from 0 to 100, e.g. dot: 47, 35');
  const groupId = (data.group ?? '').toLowerCase();
  if (!GROUPS[groupId]) problems.push(`"group:" must be one of ${Object.keys(GROUPS).join(', ')}`);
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

const results = Object.entries(texts)
  .map(([file, raw]) => ({ folder: folderOf(file), raw }))
  .filter(({ folder }) => !folder.startsWith('_'))
  .sort((a, b) => a.folder.localeCompare(b.folder))
  .map(({ folder, raw }) => buildStudent(folder, raw));

/** Folders that could not be loaded, with the reasons. Shown on the /?dots page. */
export const studentProblems = results.filter((r) => r.problems.length);

studentProblems.forEach(({ folder, problems }) => {
  console.warn(`[students] skipped "${folder}": ${problems.join('; ')}`);
});

export const students = results.filter((r) => !r.problems.length);
