/**
 * Entry point `@gpx-ts/extensions/groundspeak-cache`: Groundspeak's cache 1.0.1, in the
 * namespace `http://www.groundspeak.com/cache/1/0/1`. Re-exports only.
 */
export type * from "./generated/groundspeak-cache.js";
export { readCache, withCache } from "./internal/groundspeak-cache.js";
export type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "./types.js";
