/** Load OpenCV.js once for shape detection */
export function loadOpenCv() {
  return new Promise((resolve, reject) => {
    if (globalThis.cv?.Mat) {
      resolve(globalThis.cv);
      return;
    }

    const existing = document.querySelector('script[data-opencv]');
    if (existing) {
      existing.addEventListener('load', () => {
        globalThis.cv.onRuntimeInitialized = () => resolve(globalThis.cv);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://docs.opencv.org/4.9.0/opencv.js';
    script.async = true;
    script.dataset.opencv = 'true';
    script.onload = () => {
      globalThis.cv.onRuntimeInitialized = () => resolve(globalThis.cv);
    };
    script.onerror = () => reject(new Error('Failed to load OpenCV.js'));
    document.body.appendChild(script);
  });
}

/**
 * Analyse a video frame canvas and return detected shape id.
 * Uses contour approximation: 3 verts = triangle, 4 = rectangle, high circularity = circle.
 */
export function detectShapeFromFrame(cv, sourceCanvas) {
  if (!sourceCanvas?.width || !sourceCanvas?.height) return null;

  const src = cv.imread(sourceCanvas);
  const gray = new cv.Mat();
  const blurred = new cv.Mat();
  const edges = new cv.Mat();
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(7, 7), 0);
    cv.Canny(blurred, edges, 60, 160);

    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    let best = null;
    let bestArea = 0;

    for (let i = 0; i < contours.size(); i += 1) {
      const contour = contours.get(i);
      const area = cv.contourArea(contour);
      if (area < 2500) continue;

      const peri = cv.arcLength(contour, true);
      const approx = new cv.Mat();
      cv.approxPolyDP(contour, approx, 0.035 * peri, true);
      const vertices = approx.rows;

      let shape = null;
      if (vertices === 3) {
        shape = 'triangle';
      } else if (vertices === 4) {
        shape = isRectangle(cv, approx) ? 'rectangle' : null;
      } else if (vertices >= 6) {
        const circularity = (4 * Math.PI * area) / (peri * peri);
        if (circularity > 0.72) shape = 'circle';
      }

      approx.delete();

      if (shape && area > bestArea) {
        bestArea = area;
        best = shape;
      }
    }

    return best;
  } finally {
    src.delete();
    gray.delete();
    blurred.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();
  }
}

function isRectangle(cv, approx) {
  if (approx.rows !== 4) return false;

  const pts = [];
  for (let i = 0; i < 4; i += 1) {
    pts.push({
      x: approx.intPtr(i, 0)[0],
      y: approx.intPtr(i, 0)[1],
    });
  }

  const angles = [];
  for (let i = 0; i < 4; i += 1) {
    const p1 = pts[(i + 3) % 4];
    const p2 = pts[i];
    const p3 = pts[(i + 1) % 4];
    const a = angleBetween(p1, p2, p3);
    angles.push(a);
  }

  return angles.every((a) => a > 65 && a < 115);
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
