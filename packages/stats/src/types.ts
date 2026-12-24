/** Shared public types of @gpx-ts/stats. */

/** A place on the Earth, in degrees. */
export interface StatsPosition {
  readonly lat: number;
  readonly lon: number;
}

/**
 * What the statistics need of a point. The waypoints, route points and track
 * points of `@gpx-ts/gpx10` and `@gpx-ts/gpx11` all fit.
 */
export interface StatsPoint extends StatsPosition {
  /** The elevation in metres. */
  readonly ele?: number | undefined;
  /** The time as GPX writes it, such as `2024-05-01T10:00:00Z`. Without a time zone it is read as UTC. */
  readonly time?: string | undefined;
}

/** What {@link trackStats} needs of a track: the `<trk>` of either GPX version fits. */
export interface StatsTrack {
  readonly trkseg?: readonly { readonly trkpt?: readonly StatsPoint[] | undefined }[] | undefined;
}

/** What {@link routeStats} needs of a route: the `<rte>` of either GPX version fits. */
export interface StatsRoute {
  readonly rtept?: readonly StatsPoint[] | undefined;
}

/** How the statistics are made. */
export interface StatsOptions {
  /**
   * The speed in metres per second from which there is motion, for
   * {@link GpxStats.movingDuration}. A device that lies still seems to move a
   * little.
   *
   * @defaultValue `1 / 3.6`, which is 1 km/h
   */
  readonly minMovingSpeed?: number;
  /**
   * The change in metres from which the elevation goes up or down, for `gain`
   * and `loss` of {@link ElevationStats}. Smaller changes count once they add up
   * to it. Elevations of GPS vary by some metres when nothing moves, which adds
   * up to a climb that nobody made: about `3` to `5` leaves most of that out.
   *
   * @defaultValue `0`: every change counts.
   */
  readonly minElevationChange?: number;
}

/** The elevations of a line, in metres. */
export interface ElevationStats {
  readonly min: number;
  readonly max: number;
  /** All that goes up, added together. */
  readonly gain: number;
  /** All that goes down, added together, as a positive number. */
  readonly loss: number;
}

/** The statistics of a track, a route or a list of points. What the points do not have is left out. */
export interface GpxStats {
  /** How many points have a position that is a finite number. The others are not used. */
  readonly points: number;
  /** The length over the ground in metres, without the climb. */
  readonly distance: number;
  /** The earliest time of a point. */
  readonly start?: Date;
  /** The latest time of a point. */
  readonly end?: Date;
  /** The seconds from `start` to `end`, breaks included. */
  readonly duration?: number;
  /** The seconds in motion; see {@link StatsOptions.minMovingSpeed}. */
  readonly movingDuration?: number;
  /** `distance` by `duration`, in metres per second. Not there when the duration is 0. */
  readonly averageSpeed?: number;
  /** The speed while in motion, in metres per second. Not there when nothing moved. */
  readonly averageMovingSpeed?: number;
  /** Not there when no point has an elevation. */
  readonly elevation?: ElevationStats;
}
