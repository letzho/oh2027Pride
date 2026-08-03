const ANALYSIS_W = 320;
const ANALYSIS_H = 240;
const MIN_AREA = 600;

let scratchCanvas = null;

/**
 * Lightweight shape detector — no external libraries, instant on mobile.
 * Analyses a downscaled video frame: triangle (3 verts), rectangle (4), circle (high circularity).
 */
export function detectShapeFromFrame(sourceCanvas) {
  if (!sourceCanvas?.width || !sourceCanvas?.height) return null;

  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
  }
  scratchCanvas.width = ANALYSIS_W;
  scratchCanvas.height = ANALYSIS_H;

  const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceCanvas, 0, 0, ANALYSIS_W, ANALYSIS_H);

  const { data } = ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
  const gray = new Uint8Array(ANALYSIS_W * ANALYSIS_H);

  for (let i = 0; i < gray.length; i += 1) {
    const p = i * 4;
    gray[i] = (data[p] + data[p + 1] + data[p + 2]) / 3;
  }

  const threshold = otsuThreshold(gray);
  const binary = new Uint8Array(gray.length);

  for (let i = 0; i < gray.length; i += 1) {
    binary[i] = gray[i] < threshold ? 1 : 0;
  }

  const contours = findContours(binary, ANALYSIS_W, ANALYSIS_H);

  let best = null;
  let bestArea = 0;

  for (const contour of contours) {
    const area = polygonArea(contour);
    if (area < MIN_AREA) continue;

    const simplified = simplifyRDP(contour, 6);
    const verts = simplified.length;
    const peri = polygonPerimeter(simplified);
    const circularity = peri > 0 ? (4 * Math.PI * area) / (peri * peri) : 0;

    let shape = null;
    if (verts === 3) {
      shape = 'triangle';
    } else if (verts === 4 && isRectangle(simplified)) {
      shape = 'rectangle';
    } else if (verts >= 6 && circularity > 0.62) {
      shape = 'circle';
    }

    if (shape && area > bestArea) {
      bestArea = area;
      best = shape;
    }
  }

  return best;
}

function otsuThreshold(gray) {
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

function findContours(binary, w, h) {
  const visited = new Uint8Array(binary.length);
  const contours = [];

  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const idx = y * w + x;
      if (!binary[idx] || visited[idx]) continue;
      if (binary[idx - 1]) continue;

      const contour = traceContour(binary, visited, w, h, x, y);
      if (contour.length > 24) contours.push(contour);
    }
  }

  return contours;
}

const NEIGHBORS = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
];

function traceContour(binary, visited, w, h, sx, sy) {
  const points = [];
  const stack = [[sx, sy]];

  while (stack.length) {
    const [x, y] = stack.pop();
    const idx = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || visited[idx] || !binary[idx]) continue;

    visited[idx] = 1;
    points.push({ x, y });

    for (const [dx, dy] of NEIGHBORS) {
      stack.push([x + dx, y + dy]);
    }
  }

  return downsampleContour(points, 80);
}

function downsampleContour(points, maxPoints) {
  if (points.length <= maxPoints) return points;
  const step = Math.floor(points.length / maxPoints);
  const result = [];
  for (let i = 0; i < points.length; i += step) result.push(points[i]);
  return result;
}

function simplifyRDP(points, epsilon) {
  if (points.length < 4) return points;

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

function isRectangle(pts) {
  if (pts.length !== 4) return false;

  const angles = [];
  for (let i = 0; i < 4; i += 1) {
    const p1 = pts[(i + 3) % 4];
    const p2 = pts[i];
    const p3 = pts[(i + 1) % 4];
    angles.push(angleBetween(p1, p2, p3));
  }

  return angles.every((a) => a > 60 && a < 120);
}

function angleBetween(p1, p2, p3) {
  const v1x = p1.x - p2.x;
  const v1y = p1.y - p2.y;
  const v2x = p3.x - p2.x;
  const v2y = p3.y - p2.y;
  const dot = v1x * v2x + v1y * v2y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (!mag1 || !mag2) return 0;
  const cos = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return (Math.acos(cos) * 180) / Math.PI;
}
