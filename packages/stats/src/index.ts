/** Public API of @gpx-ts/stats. Re-exports only. */
export { cumulativeDistances, distanceBetween } from "./internal/distance.js";
export { pointStats, routeStats, trackStats } from "./internal/stats.js";
export type {
  ElevationStats,
  GpxStats,
  StatsOptions,
  StatsPoint,
  StatsPosition,
  StatsRoute,
  StatsTrack,
} from "./types.js";
