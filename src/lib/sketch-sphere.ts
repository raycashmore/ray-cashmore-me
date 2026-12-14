import { STUDY_SIZE } from './sketch-glyphs';
import type { Point, Stroke } from './sketch-glyphs';

type Vec = [number, number, number];
type Sample = Point & { z: number };

const CENTER = { x: 430, y: 236 };
const RADIUS = 184;
const DRAW_TARGET = 32000;
// The pole leans up, right and towards the viewer, so its latitude ring reads
// as an ellipse in the upper right, as in the construction-drawing reference.
const POLE = normalize([0.32, -0.78, 0.54]);

function normalize([x, y, z]: Vec): Vec {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

function cross(a: Vec, b: Vec): Vec {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function length(points: Point[]) {
  let total = 0;
  for (let i = 1; i < points.length; i++)
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return total;
}

function inside(point: Point) {
  return point.x >= 2 && point.x <= STUDY_SIZE.w - 2 && point.y >= 2 && point.y <= STUDY_SIZE.h - 2;
}

// Curves converge from loose dashed currents into a sphere built from tilted
// circles. Geometry is exact; each stroke carries a small fixed waver instead.
export function createSphere(): Stroke[] {
  const strokes: Stroke[] = [];
  let cursor = 0;

  function push(points: Point[], width: number, opacity: number, speed: number, gap = 26) {
    if (points.length < 3) return;
    const phase = strokes.length * 1.9;
    const wavering = points.map((point, i) => {
      const t = i / (points.length - 1);
      const sway = Math.sin(t * Math.PI) * 0.7;
      return { x: point.x + Math.sin(t * 7 + phase) * sway, y: point.y + Math.cos(t * 5 + phase) * sway };
    });
    const duration = 30 + length(points) / speed;
    strokes.push({ points: wavering, width, opacity, start: cursor, duration });
    cursor += duration + gap;
  }

  function line(from: [number, number], to: [number, number], opacity = 0.12, width = 0.7) {
    const count = Math.max(3, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 3));
    const points = Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      return { x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t };
    });
    push(points, width, opacity, 0.55, 40);
  }

  // A circle on the unit sphere: its plane has normal `axis`, offset `height`.
  function circle(axis: Vec, height: number, phase: number, radiusScale = 1): Sample[] {
    const reference: Vec = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const u = normalize(cross(axis, reference));
    const v = cross(axis, u);
    const ring = Math.sqrt(1 - height * height);
    const count = 260;
    return Array.from({ length: count + 1 }, (_, i) => {
      const angle = phase + (i / count) * Math.PI * 2;
      const p = [0, 1, 2].map(
        (k) => axis[k] * height + ring * (Math.cos(angle) * u[k] + Math.sin(angle) * v[k])
      ) as Vec;
      return { x: CENTER.x + p[0] * RADIUS * radiusScale, y: CENTER.y + p[1] * RADIUS * radiusScale, z: p[2] };
    });
  }

  // Front arcs are confident; arcs behind the sphere stay as faint guides.
  function sphereCircle(axis: Vec, height: number, phase: number, opacity: number, width: number) {
    const samples = circle(axis, height, phase);
    let run: Sample[] = [];
    let front = samples[0].z >= 0;
    const flush = () => {
      if (front) push(run, width, opacity, 0.32, 60);
      else push(run, 0.7, 0.13, 0.5, 30);
    };
    for (const sample of samples) {
      if (sample.z >= 0 !== front) {
        flush();
        run = [run[run.length - 1] ?? sample];
        front = !front;
      }
      run.push(sample);
    }
    flush();
  }

  // Currents dissolve towards the study's edges instead of stopping abruptly.
  function edgeFade(piece: Point[]) {
    const middle = piece[Math.floor(piece.length / 2)] ?? { x: 0, y: 0 };
    const distance = Math.min(middle.x, middle.y, STUDY_SIZE.w - middle.x, STUDY_SIZE.h - middle.y);
    return Math.min(1, Math.max(0.15, distance / 70));
  }

  function dashed(points: Point[], opacity: number, dash = 9, space = 7) {
    let piece: Point[] = [];
    let travelled = 0;
    for (let i = 0; i < points.length; i++) {
      const step = i ? Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) : 0;
      travelled += step;
      const drawing = travelled % (dash + space) < dash;
      if (drawing && inside(points[i])) piece.push(points[i]);
      else if (piece.length) {
        push(piece, 0.8, opacity * edgeFade(piece), 0.7, 8);
        piece = [];
      }
    }
    push(piece, 0.8, opacity * edgeFade(piece), 0.7, 8);
  }

  function pause(duration: number) {
    cursor += duration;
  }

  // 1. Construction: a bounding square, centre lines, a raking axis and the pole.
  const { x: cx, y: cy } = CENTER;
  line([cx - RADIUS - 18, cy - RADIUS], [cx + RADIUS + 24, cy - RADIUS]);
  line([cx - RADIUS, cy - RADIUS - 14], [cx - RADIUS, cy + RADIUS + 16]);
  line([cx + RADIUS, cy - RADIUS - 16], [cx + RADIUS, cy + RADIUS + 12]);
  line([cx - RADIUS - 22, cy + RADIUS], [cx + RADIUS + 14, cy + RADIUS]);
  line([cx, 22], [cx, STUDY_SIZE.h - 18], 0.1);
  line([cx - RADIUS - 70, cy], [cx + RADIUS + 90, cy], 0.1);
  line([10, 128], [850, 330], 0.16, 0.75);
  const pole2d = normalize([POLE[0], POLE[1], 0]);
  line(
    [cx - pole2d[0] * RADIUS * 1.2, cy - pole2d[1] * RADIUS * 1.2],
    [cx + pole2d[0] * RADIUS * 1.22, cy + pole2d[1] * RADIUS * 1.22],
    0.2,
    0.8
  );
  pause(500);

  // 2. Dashed currents sweep inward from both sides, each spiralling closer.
  for (let k = 0; k < 3; k++) {
    for (const side of [0, Math.PI]) {
      const outer = RADIUS + 96 + k * 46;
      const inner = RADIUS + 26 + k * 18;
      const start = Math.PI + 1.05 + side - k * 0.18;
      const sweep = -1.9 + k * 0.2;
      const count = 220;
      const points = Array.from({ length: count + 1 }, (_, i) => {
        const t = i / count;
        const angle = start + sweep * t;
        const radius = outer + (inner - outer) * t * t;
        return { x: cx + Math.cos(angle) * radius * 1.12, y: cy + Math.sin(angle) * radius };
      });
      dashed(points, 0.24 - k * 0.04);
      pause(140);
    }
  }
  pause(600);

  // 3. The silhouette, then the tilted circles that make it a solid.
  push(
    circle([0, 0, 1], 0, -2.2).map(({ x, y }) => ({ x, y })),
    1.6,
    0.6,
    0.34,
    260
  );
  sphereCircle(POLE, 0, 0.6, 0.5, 1.3);
  pause(240);
  sphereCircle(POLE, 0.6, 2.4, 0.58, 1.45);
  pause(300);
  const across = normalize(cross(POLE, [0, 0, 1]));
  const along = cross(POLE, across);
  for (const angle of [0.3, 1.25, 2.25]) {
    const meridian = normalize([0, 1, 2].map((k) => Math.cos(angle) * across[k] + Math.sin(angle) * along[k]) as Vec);
    sphereCircle(meridian, 0, -1.4 + angle, 0.48, 1.2);
    pause(180);
  }
  sphereCircle(normalize([-0.5, -0.32, 0.8]), 0, 1.1, 0.36, 1.05);
  pause(400);

  // 4. Imperfect retracing of the outline, then a lower latitude for weight.
  push(
    circle([0, 0, 1], 0, 0.9, 1.008).map(({ x, y }) => ({ x, y })),
    1.1,
    0.34,
    0.5,
    200
  );
  sphereCircle(POLE, -0.42, 4.1, 0.3, 1.0);
  pause(500);

  // 5. Quick tone on the shadow side and a grounding cast shadow.
  for (let angle = 0.05; angle < 1.55; angle += 0.075) {
    const reach = 16 + Math.sin(((angle - 0.05) / 1.5) * Math.PI) * 26;
    const edge = RADIUS - 4;
    const direction = angle + Math.PI + 0.42;
    const from = { x: cx + Math.cos(angle) * edge, y: cy + Math.sin(angle) * edge };
    push(
      [0, 0.5, 1].map((t) => ({
        x: from.x + Math.cos(direction) * reach * t,
        y: from.y + Math.sin(direction) * reach * t
      })),
      0.8,
      0.24,
      0.9,
      14
    );
  }
  pause(300);
  const shadow = Array.from({ length: 121 }, (_, i) => {
    const angle = -0.2 + (i / 120) * (Math.PI + 0.5);
    return { x: cx + 36 + Math.cos(angle) * 158, y: cy + RADIUS + 12 + Math.sin(angle) * 14 };
  });
  push(shadow, 0.9, 0.22, 0.5, 120);
  for (let i = 0; i < 9; i++) {
    const x = cx + 70 + i * 13;
    line([x, cy + RADIUS + 22], [x + 18, cy + RADIUS + 10], 0.2, 0.75);
  }

  const drawEnd = Math.max(...strokes.map((stroke) => stroke.start + stroke.duration));
  return strokes.map((stroke) => ({
    ...stroke,
    start: (stroke.start * DRAW_TARGET) / drawEnd,
    duration: (stroke.duration * DRAW_TARGET) / drawEnd
  }));
}
