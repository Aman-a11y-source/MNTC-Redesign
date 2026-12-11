/**
 * The ∞ that the whole world is built on: a lemniscate of Bernoulli lying in the XZ plane,
 * with a gentle vertical wave so flights feel three-dimensional.
 * Each station sits at a parameter t on the curve and is oriented along it.
 */

import { Matrix4, Quaternion, Vector3 } from "three";
import type { StationId } from "./store";

export const PATH_A = 150;
const TAU = Math.PI * 2;

/** Point on the ∞ for parameter t (radians). */
export function pathPoint(t: number, out = new Vector3()) {
  const s = Math.sin(t), c = Math.cos(t);
  const d = 1 + s * s;
  return out.set((PATH_A * c) / d, Math.sin(2 * t) * 10, (PATH_A * s * c) / d);
}

export function pathTangent(t: number, out = new Vector3()) {
  const a = pathPoint(t - 0.001, new Vector3());
  return pathPoint(t + 0.001, out).sub(a).normalize();
}

/** Where each station sits on the curve. The 404 "void" is the crossing point of the ∞. */
export const STATION_T: Record<StationId, number> = {
  origin: 0,
  galaxy: 0.9,
  closeup: 1.22,
  library: 2.3,
  archive: Math.PI,
  constellation: 3.98,
  void: (3 * Math.PI) / 2 + 0.02,
};

export const STATION_ORDER: StationId[] = ["origin", "galaxy", "library", "archive", "constellation"];

/** Matrix placing a station's local space on the curve: local −Z looks along the path. */
export function stationMatrix(id: StationId) {
  const t = STATION_T[id];
  const pos = pathPoint(t);
  const fwd = pathTangent(t);
  // Matrix4.lookAt points +Z from target to eye, so local −Z ends up along `fwd`.
  const m = new Matrix4().lookAt(new Vector3(), fwd, new Vector3(0, 1, 0));
  const q = new Quaternion().setFromRotationMatrix(m);
  return new Matrix4().compose(pos, q, new Vector3(1, 1, 1));
}

/** Shortest signed parameter distance from a to b around the loop. */
export function loopDelta(a: number, b: number) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
