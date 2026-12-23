/** Reads and writes the elements of Groundspeak's cache 1.0.1. */
import type { Cache } from "../generated/groundspeak-cache.js";
import { buildCache, parseCache } from "../generated/groundspeak-cache.xml.js";
import type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "../types.js";
import { codec, type Codec } from "./codec.js";

const NAMESPACE = "http://www.groundspeak.com/cache/1/0/1";

/** The namespace of the version before, whose elements this one has too. */
const OLDER_NAMESPACES = ["http://www.groundspeak.com/cache/1/0"];

const cacheCodec: Codec<Cache> = codec({
  namespace: NAMESPACE,
  aliases: OLDER_NAMESPACES,
  name: "cache",
  parse: parseCache,
  build: (value, adapter) => buildCache({ ...value, kind: "cache" }, adapter),
});

/**
 * Reads the `<cache>` element of Groundspeak's cache 1.0.1: the
 * description, difficulty, logs and so on of a geocache.
 * It is read in the namespace of cache 1.0 too.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readCache(waypoint.extensions);
 * ```
 */
export function readCache(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): Cache | undefined {
  return cacheCodec.read(holder, options);
}

/**
 * Writes the `<cache>` element of Groundspeak's cache 1.0.1: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withCache(waypoint.extensions, { name: "Old oak", difficulty: "2.5" });
 * const changed = { ...waypoint, extensions };
 * ```
 */
export function withCache<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<Cache> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withCache(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Cache> | undefined,
): ExtensionHolder;
export function withCache(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Cache> | undefined,
): ExtensionHolder {
  return cacheCodec.write(holder, value);
}
