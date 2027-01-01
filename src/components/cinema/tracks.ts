/**
 * Keyframe tracks for the opening act.
 *
 * Every animated value is a monotone cubic over story time. Monotone matters:
 * a Catmull-Rom spline overshoots, and an overshooting fan briefly turns
 * inside out. Fritsch-Carlson clamps the tangents so a value that should only
 * grow never dips first, and every move still starts and settles softly.
 *
 * Because each value is a pure function of story time, scrolling back up
 * plays the whole act in reverse for free. Nothing holds state.
 */

export type Key = readonly [t: number, v: number];

/** Fritsch-Carlson tangents: smooth, and never past the keyed values. */
function tangents(keys: readonly Key[]): number[] {
  const n = keys.length;
  if (n < 2) return [0];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dt = keys[i + 1][0] - keys[i][0];
    slope.push(dt === 0 ? 0 : (keys[i + 1][1] - keys[i][1]) / dt);
  }
  const m: number[] = new Array(n);
  m[0] = slope[0];
  m[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    m[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  for (let i = 0; i < n - 1; i += 1) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / slope[i];
    const b = m[i + 1] / slope[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      m[i] = (3 / h) * a * slope[i];
      m[i + 1] = (3 / h) * b * slope[i];
    }
  }
  return m;
}

export class Track {
  private readonly keys: readonly Key[];
  private readonly m: number[];

  constructor(keys: readonly Key[]) {
    this.keys = keys;
    this.m = tangents(keys);
  }

  at(t: number): number {
    const k = this.keys;
    if (t <= k[0][0]) return k[0][1];
    if (t >= k[k.length - 1][0]) return k[k.length - 1][1];
    let i = 0;
    while (i < k.length - 2 && t > k[i + 1][0]) i += 1;
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    const h = t1 - t0;
    const s = (t - t0) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * v0 +
      (s3 - 2 * s2 + s) * h * this.m[i] +
      (-2 * s3 + 3 * s2) * v1 +
      (s3 - s2) * h * this.m[i + 1]
    );
  }
}

/**
 * Scroll position to story time, piecewise linear.
 *
 * Flat where there is something to read and steep between: a straight
 * scroll-to-film mapping feels cheap, because the picture never waits for the
 * sentence. Each text moment sits on a shallow stretch, so the film slows
 * into the line and speeds up once the eye is done.
 */
export function piecewise(ins: readonly number[], outs: readonly number[]) {
  return (x: number): number => {
    if (x <= ins[0]) return outs[0];
    const last = ins.length - 1;
    if (x >= ins[last]) return outs[last];
    let i = 0;
    while (i < last - 1 && x > ins[i + 1]) i += 1;
    const span = ins[i + 1] - ins[i];
    const f = span === 0 ? 0 : (x - ins[i]) / span;
    return outs[i] + (outs[i + 1] - outs[i]) * f;
  };
}

/** A value's window on the act: 0 before, 1 across the middle, 0 after. */
export function window4(
  t: number,
  inFrom: number,
  inTo: number,
  outFrom: number,
  outTo: number,
): number {
  if (t <= inFrom || t >= outTo) return 0;
  if (t < inTo) return smooth((t - inFrom) / (inTo - inFrom));
  if (t <= outFrom) return 1;
  return smooth(1 - (t - outFrom) / (outTo - outFrom));
}

export const smooth = (x: number): number => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};
