/**
 * Entry point `@gpx-ts/parser/gpx10`: parses and builds GPX 1.0 only, typed
 * by `@gpx-ts/gpx10`. Re-exports only.
 */
export { buildGpx } from "./internal/build-gpx10.js";
export { parseGpx } from "./internal/parse-gpx10.js";
export { defaultReadOptions, strictReadOptions } from "./internal/read-options.js";
export type { BuildGpxOptions, GpxReadOptions, GpxReadReport, ParseGpxOptions } from "./types.js";
