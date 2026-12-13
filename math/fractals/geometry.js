import { path } from './core.js?v=15';

export const SQRT3 = Math.sqrt(3);
export const triangle = (x, y, side) => [[x, y], [x + side / 2, y + side * SQRT3 / 2], [x - side / 2, y + side * SQRT3 / 2]];

export function sierpinski(x, y, side, depth, visit, clip) {
  const half = side / 2;
  const rise = half * SQRT3;
  if (clip && (x + half < 0 || x - half > clip.w || y > clip.h || y + rise < 0)) return;
  if (depth === 0) { visit(x, y, side); return; }
  sierpinski(x, y, half, depth - 1, visit, clip);
  sierpinski(x - half / 2, y + rise / 2, half, depth - 1, visit, clip);
  sierpinski(x + half / 2, y + rise / 2, half, depth - 1, visit, clip);
}

export function drawSierpinski(g, x, y, side, depth, clip) {
  g.beginPath();
  sierpinski(x, y, side, depth, (cx, cy, length) => {
    const [a, b, c] = triangle(cx, cy, length);
    g.moveTo(...a);
    g.lineTo(...b);
    g.lineTo(...c);
    g.closePath();
  }, clip);
  g.fill();
}

// Every new edge is exactly one third as long as the edge it replaces.
export function koch(points, levels, turn = () => -1) {
  for (let level = 0; level < levels; level++) {
    const next = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], [u, v] = points[i];
      const dx = (u - x) / 3, dy = (v - y) / 3;
      const sign = turn(level, i - 1) * SQRT3 / 2;
      next.push([x + dx, y + dy], [x + 1.5 * dx - dy * sign, y + 1.5 * dy + dx * sign],
        [x + 2 * dx, y + 2 * dy], points[i]);
    }
    points = next;
  }
  return points;
}

export function line(g, points, color, width = 1) {
  path(g, points);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function branchSegments(depth, angle, ratio, start = [0, 0], direction = -Math.PI / 2, length = 1) {
  const segments = [];
  function branch(x, y, heading, span, level) {
    const next = [x + Math.cos(heading) * span, y + Math.sin(heading) * span];
    segments.push({ a: [x, y], b: next, level, span });
    if (level < depth) {
      branch(...next, heading - angle, span * ratio, level + 1);
      branch(...next, heading + angle, span * ratio, level + 1);
    }
  }
  branch(...start, direction, length, 1);
  return segments;
}

