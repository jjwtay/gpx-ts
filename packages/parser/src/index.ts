/**
 * Public API entry point for @gpx-ts/parser. Re-exports only.
 */
export { buildGpx } from "./internal/build.js";
export { detectGpxVersion } from "./internal/detect.js";
export { parseGpx } from "./internal/parse.js";
export { parseGpxStream } from "./internal/parse-stream.js";
export { defaultReadOptions, strictReadOptions } from "./internal/read-options.js";
export { toGpx11 } from "./internal/to-gpx11.js";
export type { GpxPiece, ParseGpxStreamOptions } from "./stream-types.js";
export type {
  BuildGpxOptions,
  ConversionReport,
  Gpx10Document,
  Gpx11Document,
  GpxDocument,
  GpxReadOptions,
  GpxReadReport,
  GpxVersion,
  ParseGpxOptions,
  ToGpx11Options,
} from "./types.js";
