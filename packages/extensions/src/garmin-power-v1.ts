/**
 * Entry point `@gpx-ts/extensions/garmin-power-v1`: Garmin's PowerExtension
 * v1, in the namespace `http://www.garmin.com/xmlschemas/PowerExtension/v1`.
 * Re-exports only.
 */
export { readPowerInWatts, withPowerInWatts } from "./internal/garmin-power-v1.js";
export type { ExtensionHolder } from "./types.js";
