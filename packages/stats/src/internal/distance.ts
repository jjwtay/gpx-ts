import type { StatsPosition } from "../types.js";

/** The mean radius of the Earth in metres. */
const EARTH_RADIUS = 6_371_008.8;
const RADIANS = Math.PI / 180;

/** Whether the position of a point can be used. */
export function hasPosition({ lat, lon }: StatsPosition): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon);
}

/**
 * The distance between two points over the ground, along a great circle of a
 * round Earth. That differs by up to about 0.5% from the real shape of the
 * Earth. Elevations are not used.
 *
 * @param from - The one point.
 * @param to - The other point.
 * @returns The distance in metres.
 *
 * @example
 * ```ts
 * distanceBetween({ lat: 47, lon: 8 }, { lat: 47.001, lon: 8 }); // 111.195…
 * ```
 */
export function distanceBetween(from: StatsPosition, to: StatsPosition): number {
  const sinLat = Math.sin(((to.lat - from.lat) * RADIANS) / 2);
  const sinLon = Math.sin(((to.lon - from.lon) * RADIANS) / 2);
  const haversine =
    sinLat ** 2 + Math.cos(from.lat * RADIANS) * Math.cos(to.lat * RADIANS) * sinLon ** 2;
  // Rounding can make it a little more than 1.
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

/**
 * How far each point is from the first one along the line, such as for the
 * horizontal axis of an elevation profile.
 *
 * @param points - The points of one line, such as `trkpt` of a track segment.
 * @returns The distance in metres for each point. A point whose position is not
 * a finite number has that of the point before it.
 *
 * @example
 * ```ts
 * const distances = cumulativeDistances(points);
 * const profile = points.map(({ ele }, index) => [distances[index], ele]);
 * ```
 */
export function cumulativeDistances(points: readonly StatsPosition[]): number[] {
  let total = 0;
  let last: StatsPosition | undefined;
  return points.map((point) => {
    if (hasPosition(point)) {
      total += last === undefined ? 0 : distanceBetween(last, point);
      last = point;
    }
    return total;
  });
}
