/**
 * Entry point `@gpx-ts/parser/gpx11`: parses and builds GPX 1.1 only, typed
 * by `@gpx-ts/gpx11`. Re-exports only.
 */
export { buildGpx } from "./internal/build-gpx11.js";
export { parseGpx } from "./internal/parse-gpx11.js";
export { defaultReadOptions, strictReadOptions } from "./internal/read-options.js";
export type { BuildGpxOptions, GpxReadOptions, GpxReadReport, ParseGpxOptions } from "./types.js";
