/**
 * Public API entry point for @gpx-ts/parser. Re-exports only.
 */
export { buildGpx } from "./internal/build.js";
export { detectGpxVersion } from "./internal/detect.js";
export { parseGpx } from "./internal/parse.js";
export { defaultReadOptions, strictReadOptions } from "./internal/read-options.js";
export type {
  BuildGpxOptions,
  Gpx10Document,
  Gpx11Document,
  GpxDocument,
  GpxReadOptions,
  GpxReadReport,
  GpxVersion,
  ParseGpxOptions,
} from "./types.js";
