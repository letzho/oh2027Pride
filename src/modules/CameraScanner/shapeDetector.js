const ANALYSIS_W = 400;
const ANALYSIS_H = 300;

let scratchCanvas = null;
let cvPromise = null;

/** Preload OpenCV in background — never blocks the camera button */
export function preloadOpenCv() {
  if (globalThis.cv?.Mat) return Promise.resolve(globalThis.cv);
  if (cvPromise) return cvPromise;

  cvPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('OpenCV load timeout')), 25000);

    const onReady = () => {
      clearTimeout(timeout);
      resolve(globalThis.cv);
    };

    if (globalThis.cv?.Mat) {
      onReady();
      return;
    }

    const existing = document.querySelector('script[data-opencv]');
    if (existing) {
      globalThis.cv = globalThis.cv || {};
      globalThis.cv.onRuntimeInitialized = onReady;
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://docs.opencv.org/4.7.0/opencv.js';
    script.async = true;
    script.dataset.opencv = 'true';
    script.onload = () => {
      globalThis.cv.onRuntimeInitialized = onReady;
    };
    script.onerror = () => {
      clearTimeout(timeout);
      reject(new Error('OpenCV failed to load'));
    };
    document.head.appendChild(script);
  }).catch((err) => {
    cvPromise = null;
    throw err;
  });

  return cvPromise;
}

/** Main entry — OpenCV when ready, otherwise edge + blob fallback */
export function detectShapeFromFrame(sourceCanvas, cv = null) {
  if (!sourceCanvas?.width || !sourceCanvas?.height) return null;

  const frame = cropToScanZone(sourceCanvas);
  if (cv?.Mat) {
    const result = detectWithOpenCV(cv, frame);
    if (result) return result;
  }
  return detectWithFallback(frame);
}

function cropToScanZone(sourceCanvas) {
  if (!scratchCanvas) scratchCanvas = document.createElement('canvas');

  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;
  const marginX = sw * 0.12;
  const marginY = sh * 0.14;
  const cw = sw - marginX * 2;
  const ch = sh - marginY * 2;

  scratchCanvas.width = ANALYSIS_W;
  scratchCanvas.height = ANALYSIS_H;
  const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceCanvas, marginX, marginY, cw, ch, 0, 0, ANALYSIS_W, ANALYSIS_H);
  return scratchCanvas;
}

function detectWithOpenCV(cv, canvas) {
  const src = cv.imread(canvas);
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const edges = new cv.Mat();
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);
    cv.Canny(blurred, edges, 50, 150);

    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    return pickBestShape(classifyOpenCVContours(cv, contours));
  } finally {
    src.delete();
    gray.delete();
    blurred.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();
  }
}

function classifyOpenCVContours(cv, contours) {
  const results = [];

  for (let i = 0; i < contours.size(); i += 1) {
    const contour = contours.get(i);
    const area = cv.contourArea(contour);
    if (area < 800) continue;

    const peri = cv.arcLength(contour, true);
    const approx = new cv.Mat();
    cv.approxPolyDP(contour, approx, 0.04 * peri, true);
    const vertices = approx.rows;
    const points = getPoints(approx);
    const circularity = peri > 0 ? (4 * Math.PI * area) / (peri * peri) : 0;

    const classified = classifyByFeatures({ vertices, circularity, points, area });
    approx.delete();

    if (classified) results.push(classified);
  }

  return results;
}

function getPoints(mat) {
  const pts = [];
  for (let i = 0; i < mat.rows; i += 1) {
    pts.push({ x: mat.intPtr(i, 0)[0], y: mat.intPtr(i, 0)[1] });
  }
  return pts;
}

function detectWithFallback(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { data, width: w, height: h } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const gray = new Uint8Array(w * h);

  for (let i = 0; i < gray.length; i += 1) {
    const p = i * 4;
    gray[i] = (data[p] + data[p + 1] + data[p + 2]) / 3;
  }

  const results = [];

  for (const invert of [false, true]) {
    const threshold = otsuThreshold(gray, invert);
    const binary = new Uint8Array(gray.length);
    for (let i = 0; i < gray.length; i += 1) {
      binary[i] = invert ? (gray[i] > threshold ? 1 : 0) : (gray[i] < threshold ? 1 : 0);
    }

    results.push(...detectFromEdges(binary, w, h));
    results.push(...detectFromFilledBlobs(binary, w, h));
  }

  return pickBestShape(results);
}

function detectFromEdges(binary, w, h) {
  const edges = sobelEdges(binary, w, h);
  const contours = findBoundaryContours(edges, w, h);
  const results = [];

  for (const contour of contours) {
    const area = polygonArea(contour);
    if (area < 500) continue;

    const peri = polygonPerimeter(contour);
    const simplified = simplifyRDP(contour, Math.max(4, peri * 0.04));
    const circularity = peri > 0 ? (4 * Math.PI * area) / (peri * peri) : 0;

    const classified = classifyByFeatures({
      vertices: simplified.length,
      circularity,
      points: simplified,
      area,
    });

    if (classified) results.push(classified);
  }

  return results;
}

function detectFromFilledBlobs(binary, w, h) {
  const visited = new Uint8Array(binary.length);
  const results = [];

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = y * w + x;
      if (!binary[idx] || visited[idx]) continue;

      const blob = floodFill(binary, visited, w, h, x, y);
      if (blob.area < 800) continue;

      const fillRatio = blob.area / (blob.width * blob.height);
      if (fillRatio < 0.55) continue;

      const peri = polygonPerimeter(blob.boundary);
      const simplified = simplifyRDP(blob.boundary, Math.max(4, peri * 0.05));
      const circularity = peri > 0 ? (4 * Math.PI * blob.area) / (peri * peri) : 0;
      const aspect = Math.min(blob.width, blob.height) / Math.max(blob.width, blob.height);

      const classified = classifyByFeatures({
        vertices: simplified.length,
        circularity,
        points: simplified,
        area: blob.area,
        fillRatio,
        aspect,
      });

      if (classified) results.push(classified);
    }
  }

  return results;
}

/**
 * Classify shape — circle checked FIRST to avoid round blobs being called rectangles.
 */
function classifyByFeatures({ vertices, circularity, points, area, fillRatio = 0, aspect = 1 }) {
  const roundScore = circularity + (aspect > 0.7 ? 0.1 : 0);

  // 1. Circle — round boundary or many vertices with high circularity
  if (circularity > 0.58 || (vertices >= 6 && roundScore > 0.62)) {
    return { shape: 'circle', area, confidence: Math.min(circularity, 1) };
  }

  // 2. Triangle — exactly 3 corners
  if (vertices === 3) {
    return { shape: 'triangle', area, confidence: 0.85 };
  }

  // 3. Rectangle — 4 corners with ~90° angles, must NOT be round
  if (vertices === 4 && isRectanglePoints(points) && circularity < 0.72) {
    return { shape: 'rectangle', area, confidence: 0.8 };
  }

  // 4. Filled elongated blob — only if clearly non-circular (not a circle)
  if (
    fillRatio > 0.65
    && circularity < 0.52
    && aspect < 0.82
    && vertices >= 4
    && vertices <= 6
  ) {
    return { shape: 'rectangle', area, confidence: 0.55 };
  }

  return null;
}

function pickBestShape(results) {
  if (!results.length) return null;
  results.sort((a, b) => b.confidence * b.area - a.confidence * a.area);
  return results[0].shape;
}

function floodFill(binary, visited, w, h, sx, sy) {
  const stack = [[sx, sy]];
  let area = 0;
  let minX = sx;
  let maxX = sx;
  let minY = sy;
  let maxY = sy;
  const pixels = [];

  while (stack.length) {
    const [x, y] = stack.pop();
    const idx = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || visited[idx] || !binary[idx]) continue;

    visited[idx] = 1;
    area += 1;
    pixels.push({ x, y });
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  const boundary = extractBoundary(pixels, w, h);
  return {
    area,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    boundary: boundary.length > 8 ? boundary : pixels,
  };
}

function extractBoundary(pixels, w, h) {
  const set = new Set(pixels.map((p) => `${p.x},${p.y}`));
  return pixels.filter((p) => {
    const neighbors = [
      `${p.x + 1},${p.y}`, `${p.x - 1},${p.y}`,
      `${p.x},${p.y + 1}`, `${p.x},${p.y - 1}`,
    ];
    return neighbors.some((n) => !set.has(n));
  });
}

function sobelEdges(binary, w, h) {
  const edges = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const idx = y * w + x;
      if (!binary[idx]) continue;

      const gx =
        -binary[idx - w - 1] + binary[idx - w + 1]
        - 2 * binary[idx - 1] + 2 * binary[idx + 1]
        - binary[idx + w - 1] + binary[idx + w + 1];
      const gy =
        -binary[idx - w - 1] - 2 * binary[idx - w] - binary[idx - w + 1]
        + binary[idx + w - 1] + 2 * binary[idx + w] + binary[idx + w + 1];
      const mag = Math.hypot(gx, gy);
      edges[idx] = mag > 2.5 ? 1 : 0;
    }
  }
  return edges;
}

function findBoundaryContours(binary, w, h) {
  const visited = new Uint8Array(binary.length);
  const contours = [];

  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const idx = y * w + x;
      if (!binary[idx] || visited[idx]) continue;

      const contour = traceBoundary(binary, visited, w, h, x, y);
      if (contour.length > 12) contours.push(contour);
    }
  }

  return contours;
}

const NEIGHBORS8 = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
];

function traceBoundary(binary, visited, w, h, sx, sy) {
  const points = [{ x: sx, y: sy }];
  visited[sy * w + sx] = 1;
  let x = sx;
  let y = sy;
  let dir = 0;
  const start = { x: sx, y: sy };
  let steps = 0;

  while (steps < w * h) {
    let found = false;
    for (let i = 0; i < 8; i += 1) {
      const nd = (dir + i) % 8;
      const nx = x + NEIGHBORS8[nd][0];
      const ny = y + NEIGHBORS8[nd][1];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (binary[ni]) {
        x = nx;
        y = ny;
        dir = (nd + 5) % 8;
        if (!visited[ni]) {
          visited[ni] = 1;
          points.push({ x, y });
        }
        found = true;
        break;
      }
    }
    if (!found) break;
    if (x === start.x && y === start.y && points.length > 8) break;
    steps += 1;
  }

  return points;
}

function otsuThreshold(gray, invert = false) {
  const hist = new Uint32Array(256);
  for (let i = 0; i < gray.length; i += 1) hist[gray[i]] += 1;

  const total = gray.length;
  let sum = 0;
  for (let i = 0; i < 256; i += 1) sum += i * hist[i];

  let sumB = 0;
  let wB = 0;
  let maxVar = 0;
  let threshold = 128;

  for (let t = 0; t < 256; t += 1) {
    wB += hist[t];
    if (!wB) continue;
    const wF = total - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const variance = wB * wF * (mB - mF) ** 2;
    if (variance > maxVar) {
      maxVar = variance;
      threshold = t;
    }
  }

  return threshold;
}

function simplifyRDP(points, epsilon) {
  if (points.length < 3) return points;

  let dmax = 0;
  let index = 0;
  const end = points.length - 1;

  for (let i = 1; i < end; i += 1) {
    const d = perpDistance(points[i], points[0], points[end]);
    if (d > dmax) {
      index = i;
      dmax = d;
    }
  }

  if (dmax > epsilon) {
    const left = simplifyRDP(points.slice(0, index + 1), epsilon);
    const right = simplifyRDP(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }

  return [points[0], points[end]];
}

function perpDistance(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const mag = Math.hypot(dx, dy);
  if (!mag) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / mag;
}

function polygonArea(pts) {
  let area = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const j = (i + 1) % pts.length;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area) / 2;
}

function polygonPerimeter(pts) {
  let peri = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const j = (i + 1) % pts.length;
    peri += Math.hypot(pts[j].x - pts[i].x, pts[j].y - pts[i].y);
  }
  return peri;
}

function isRectanglePoints(pts) {
  if (pts.length !== 4) return false;

  const angles = [];
  for (let i = 0; i < 4; i += 1) {
    const p1 = pts[(i + 3) % 4];
    const p2 = pts[i];
    const p3 = pts[(i + 1) % 4];
    angles.push(angleBetween(p1, p2, p3));
  }

  return angles.every((a) => a > 55 && a < 125);
}

function angleBetween(p1, p2, p3) {
  const v1x = p1.x - p2.x;
  const v1y = p1.y - p2.y;
  const v2x = p3.x - p2.x;
  const v2y = p3.y - p2.y;
  const dot = v1x * v2x + v1y * v2y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (!mag1 || !mag2) return 90;
  const cos = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return (Math.acos(cos) * 180) / Math.PI;
}
