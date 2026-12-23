/**
 * Entry point `@gpx-ts/extensions/topografix-style`: TopoGrafix's gpx_style 0.2, in the
 * namespace `http://www.topografix.com/GPX/gpx_style/0/2`. Re-exports only.
 */
export type * from "./generated/topografix-style.js";
export {
  readLine,
  readFill,
  readText,
  withLine,
  withFill,
  withText,
} from "./internal/topografix-style.js";
export type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "./types.js";
