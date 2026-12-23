/** Reads and writes the elements of Garmin's TrackPointExtension v1. */
import type { TrackPointExtension } from "../generated/garmin-trackpoint-v1.js";
import {
  buildTrackPointExtension,
  parseTrackPointExtension,
} from "../generated/garmin-trackpoint-v1.xml.js";
import type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "../types.js";
import { codec, type Codec } from "./codec.js";

const NAMESPACE = "http://www.garmin.com/xmlschemas/TrackPointExtension/v1";

const trackPointExtensionCodec: Codec<TrackPointExtension> = codec({
  namespace: NAMESPACE,
  name: "TrackPointExtension",
  parse: parseTrackPointExtension,
  build: (value, adapter) =>
    buildTrackPointExtension({ ...value, kind: "TrackPointExtension" }, adapter),
});

/**
 * Reads the `<TrackPointExtension>` element of Garmin's TrackPointExtension v1: the
 * heart rate, cadence, temperature and depth of a track point.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readTrackPointExtension(point.extensions);
 * ```
 */
export function readTrackPointExtension(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): TrackPointExtension | undefined {
  return trackPointExtensionCodec.read(holder, options);
}

/**
 * Writes the `<TrackPointExtension>` element of Garmin's TrackPointExtension v1: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withTrackPointExtension(point.extensions, { hr: 171, cad: 85 });
 * const changed = { ...point, extensions };
 * ```
 */
export function withTrackPointExtension<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<TrackPointExtension> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withTrackPointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<TrackPointExtension> | undefined,
): ExtensionHolder;
export function withTrackPointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<TrackPointExtension> | undefined,
): ExtensionHolder {
  return trackPointExtensionCodec.write(holder, value);
}
