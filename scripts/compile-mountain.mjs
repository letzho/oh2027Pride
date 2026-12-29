import { mkdir, copyFile, writeFile } from 'fs/promises';
import path from 'path';

if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
}

const { loadImage } = await import('canvas');
const tf = await import('@tensorflow/tfjs');
const { OfflineCompiler } = await import('../node_modules/mind-ar/src/image-target/offline-compiler.js');

const root = process.cwd();
const source = path.join(root, process.argv[2] ?? 'mountain3.JPG');
const outDir = path.join(root, 'public', 'targets');
const mindPath = path.join(outDir, 'mountain.mind');
const jpegPath = path.join(outDir, 'mountain.jpeg');

await mkdir(outDir, { recursive: true });
await copyFile(source, jpegPath);

await tf.setBackend('cpu');
await tf.ready();

const image = await loadImage(source);
const compiler = new OfflineCompiler();
let last = -1;
await compiler.compileImageTargets([image], (progress) => {
  const next = Math.floor(progress);
  if (next !== last && next % 5 === 0) {
    last = next;
    console.log(`compile ${next}%`);
  }
});

const buffer = compiler.exportData();
await writeFile(mindPath, Buffer.from(buffer));
console.log(`wrote ${mindPath} (${buffer.byteLength} bytes)`);
