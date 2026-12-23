/**
 * Entry point `@gpx-ts/extensions/garmin-gpx-v3`: Garmin's GpxExtensions v3, in the
 * namespace `http://www.garmin.com/xmlschemas/GpxExtensions/v3`. Re-exports only.
 */
export type * from "./generated/garmin-gpx-v3.js";
export {
  readWaypointExtension,
  readRouteExtension,
  readRoutePointExtension,
  readTrackExtension,
  readTrackPointExtension,
  withWaypointExtension,
  withRouteExtension,
  withRoutePointExtension,
  withTrackExtension,
  withTrackPointExtension,
} from "./internal/garmin-gpx-v3.js";
export type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "./types.js";
