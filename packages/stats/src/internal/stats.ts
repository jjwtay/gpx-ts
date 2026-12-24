import type { GpxStats, StatsOptions, StatsPoint, StatsRoute, StatsTrack } from "../types.js";
import { hasPosition } from "./distance.js";
import { elevationOf } from "./elevation.js";
import { motionOf, type Motion } from "./motion.js";

const KILOMETRE_PER_HOUR = 1 / 3.6;

function timeStats({ distance, movingDistance, movingDuration, times }: Motion): Partial<GpxStats> {
  if (times === undefined) {
    return {};
  }
  const duration = (times.end - times.start) / 1000;
  return {
    start: new Date(times.start),
    end: new Date(times.end),
    duration,
    movingDuration,
    ...(duration > 0 ? { averageSpeed: distance / duration } : {}),
    ...(movingDuration > 0 ? { averageMovingSpeed: movingDistance / movingDuration } : {}),
  };
}

function lineStats(
  lines: readonly (readonly StatsPoint[])[],
  { minMovingSpeed = KILOMETRE_PER_HOUR, minElevationChange = 0 }: StatsOptions = {},
): GpxStats {
  const usable = lines.map((line) => line.filter(hasPosition));
  const motion = motionOf(usable, minMovingSpeed);
  const elevation = elevationOf(usable, minElevationChange);
  return {
    points: usable.reduce((sum, line) => sum + line.length, 0),
    distance: motion.distance,
    ...timeStats(motion),
    ...(elevation === undefined ? {} : { elevation }),
  };
}

/**
 * The statistics of one line of points, such as a segment of a track.
 *
 * @param points - The points in their order.
 * @param options - How the statistics are made; see {@link StatsOptions}.
 * @returns The distance, times and elevations; see {@link GpxStats}.
 *
 * @example
 * ```ts
 * const { distance, duration } = pointStats(segment.trkpt ?? []);
 * ```
 */
export function pointStats(points: readonly StatsPoint[], options?: StatsOptions): GpxStats {
  return lineStats([points], options);
}

/**
 * The statistics of a track, over all of its segments. Where one segment ends
 * and the next begins nothing was recorded: that adds to `duration`, and not to
 * the distance, the climb or the time in motion.
 *
 * @param track - A `<trk>` of either GPX version.
 * @param options - How the statistics are made; see {@link StatsOptions}.
 * @returns The distance, times and elevations; see {@link GpxStats}.
 *
 * @example
 * ```ts
 * for (const track of document.gpx.trk ?? []) {
 *   const { distance, movingDuration, elevation } = trackStats(track);
 *   console.log(`${distance / 1000} km, ${elevation?.gain ?? 0} m up`);
 * }
 * ```
 */
export function trackStats(track: StatsTrack, options?: StatsOptions): GpxStats {
  return lineStats(
    (track.trkseg ?? []).map(({ trkpt }) => trkpt ?? []),
    options,
  );
}

/**
 * The statistics of a route, in straight lines from each point to the next.
 *
 * @param route - A `<rte>` of either GPX version.
 * @param options - How the statistics are made; see {@link StatsOptions}.
 * @returns The distance, times and elevations; see {@link GpxStats}.
 *
 * @example
 * ```ts
 * const [route] = document.gpx.rte ?? [];
 * const metres = route === undefined ? 0 : routeStats(route).distance;
 * ```
 */
export function routeStats(route: StatsRoute, options?: StatsOptions): GpxStats {
  return pointStats(route.rtept ?? [], options);
}
