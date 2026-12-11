/**
 * Camera poses inside each station, in the station's local space (−Z = along the ∞).
 * `p` is the page's scroll progress (0 = top, 1 = bottom); `aspect` is width / height.
 */

import { Vector3 } from "three";
import type { StationId } from "./store";

export type Pose = (p: number, pos: Vector3, look: Vector3, aspect: number) => void;

const narrow = (aspect: number) => aspect < 0.9;

export const ARCHIVE_RINGS_START = -26;
export const ARCHIVE_RING_GAP = 7;

export const POSES: Record<StationId, Pose> = {
  // Home: start facing the particle core, then dolly forward past the monoliths and through the photo helix.
  origin(p, pos, look, aspect) {
    const z = 16 - p * 150;
    pos.set(Math.sin(p * Math.PI * 3) * 2.5, 1.2 - p * 0.8, z);
    look.set(pos.x * 0.4, 0, z - 18);
    if (narrow(aspect)) {
      pos.z += 6;
      // phones: lift the scene into the top half, above the hero text
      look.y -= 6 * Math.max(0, 1 - p * 10);
    }
  },
  // Event galaxy: a tilted look down at the disc, sinking lower as the visitor reads the list.
  galaxy(p, pos, look, aspect) {
    const k = Math.min(1, p * 1.6);
    pos.set(0, 22 - k * 14, 6 - k * 10);
    look.set(0, -3 + k * 2, -34);
    if (narrow(aspect)) pos.set(pos.x, pos.y + 10, pos.z + 16);
  },
  // Event close-up: hold the poster; scrolling lifts the camera a little.
  closeup(p, pos, look) {
    pos.set(0, 0.4 - p * 3, 0);
    look.set(0, -p * 3, -14);
  },
  // Anveshan: the book sits ahead; the camera eases in and down as the reader section arrives.
  library(p, pos, look, aspect) {
    const k = Math.min(1, p * 1.4);
    pos.set(0, 2.6 - k * 2.4, 4 - k * 5.5);
    look.set(0, 0.2 - k * 0.2, -14);
    if (narrow(aspect)) pos.z += 7;
  },
  // About: fly down the tunnel of year rings.
  archive(p, pos, look) {
    const end = ARCHIVE_RINGS_START - ARCHIVE_RING_GAP * (new Date().getFullYear() - 2004 + 1);
    const z = 12 + (end - 12) * p;
    pos.set(Math.sin(p * 9) * 1.2, Math.cos(p * 7) * 0.8, z);
    look.set(0, 0, z - 20);
  },
  // Team: face the constellation, drifting closer as the visitor scrolls the member list.
  constellation(p, pos, look, aspect) {
    pos.set(0, 1.5 - p * 3, 8 - p * 10);
    look.set(0, -p * 2, -28);
    if (narrow(aspect)) pos.z += 14;
  },
  // 404: drift towards the black hole.
  void(p, pos, look) {
    pos.set(0, 4, 10 - p * 5);
    look.set(0, 0, -34);
  },
};
