import type { StatsPoint } from "../types.js";
import { distanceBetween } from "./distance.js";
import { millisecondsOf } from "./time.js";

/** The length and the times of some lines. */
export interface Motion {
  /** In metres. */
  readonly distance: number;
  /** The metres of `distance` that were in motion. */
  readonly movingDistance: number;
  /** In seconds. */
  readonly movingDuration: number;
  /** The earliest and the latest time in milliseconds, when there is one. */
  readonly times: { readonly start: number; readonly end: number } | undefined;
}

/** The motion in `lines`, whose points all have a position. There is none from one line to the next. */
export function motionOf(lines: readonly (readonly StatsPoint[])[], minSpeed: number): Motion {
  let distance = 0;
  let movingDistance = 0;
  let movingDuration = 0;
  let start = Number.POSITIVE_INFINITY;
  let end = Number.NEGATIVE_INFINITY;
  for (const line of lines) {
    let last: StatsPoint | undefined;
    let lastTime: number | undefined;
    /** The distance since the last point with a time. */
    let since = 0;
    for (const point of line) {
      const step = last === undefined ? 0 : distanceBetween(last, point);
      last = point;
      distance += step;
      since += step;
      const time = millisecondsOf(point.time);
      if (time === undefined) {
        continue;
      }
      const seconds = lastTime === undefined ? 0 : (time - lastTime) / 1000;
      if (seconds > 0 && since / seconds >= minSpeed) {
        movingDistance += since;
        movingDuration += seconds;
      }
      start = Math.min(start, time);
      end = Math.max(end, time);
      lastTime = time;
      since = 0;
    }
  }
  const times = start > end ? undefined : { start, end };
  return { distance, movingDistance, movingDuration, times };
}
