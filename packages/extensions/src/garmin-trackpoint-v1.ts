/**
 * Entry point `@gpx-ts/extensions/garmin-trackpoint-v1`: Garmin's TrackPointExtension v1, in the
 * namespace `http://www.garmin.com/xmlschemas/TrackPointExtension/v1`. Re-exports only.
 */
export type * from "./generated/garmin-trackpoint-v1.js";
export {
  readTrackPointExtension,
  withTrackPointExtension,
} from "./internal/garmin-trackpoint-v1.js";
export type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "./types.js";
