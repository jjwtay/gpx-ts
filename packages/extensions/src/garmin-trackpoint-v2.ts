/**
 * Entry point `@gpx-ts/extensions/garmin-trackpoint-v2`: Garmin's TrackPointExtension v2, in the
 * namespace `http://www.garmin.com/xmlschemas/TrackPointExtension/v2`. Re-exports only.
 */
export type * from "./generated/garmin-trackpoint-v2.js";
export {
  readTrackPointExtension,
  withTrackPointExtension,
} from "./internal/garmin-trackpoint-v2.js";
export type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "./types.js";
