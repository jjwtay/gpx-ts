/** Reads and writes the elements of Garmin's GpxExtensions v3. */
import type {
  WaypointExtension,
  RouteExtension,
  RoutePointExtension,
  TrackExtension,
  TrackPointExtension,
} from "../generated/garmin-gpx-v3.js";
import {
  buildRouteExtension,
  buildRoutePointExtension,
  buildTrackExtension,
  buildTrackPointExtension,
  buildWaypointExtension,
  parseRouteExtension,
  parseRoutePointExtension,
  parseTrackExtension,
  parseTrackPointExtension,
  parseWaypointExtension,
} from "../generated/garmin-gpx-v3.xml.js";
import type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "../types.js";
import { codec, type Codec } from "./codec.js";

const NAMESPACE = "http://www.garmin.com/xmlschemas/GpxExtensions/v3";

const waypointExtensionCodec: Codec<WaypointExtension> = codec({
  namespace: NAMESPACE,
  name: "WaypointExtension",
  parse: parseWaypointExtension,
  build: (value, adapter) =>
    buildWaypointExtension({ ...value, kind: "WaypointExtension" }, adapter),
});

/**
 * Reads the `<WaypointExtension>` element of Garmin's GpxExtensions v3: the
 * proximity, categories, address and phone numbers of a waypoint.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readWaypointExtension(waypoint.extensions);
 * ```
 */
export function readWaypointExtension(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): WaypointExtension | undefined {
  return waypointExtensionCodec.read(holder, options);
}

/**
 * Writes the `<WaypointExtension>` element of Garmin's GpxExtensions v3: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withWaypointExtension(waypoint.extensions, { Proximity: 50 });
 * const changed = { ...waypoint, extensions };
 * ```
 */
export function withWaypointExtension<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<WaypointExtension> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withWaypointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<WaypointExtension> | undefined,
): ExtensionHolder;
export function withWaypointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<WaypointExtension> | undefined,
): ExtensionHolder {
  return waypointExtensionCodec.write(holder, value);
}

const routeExtensionCodec: Codec<RouteExtension> = codec({
  namespace: NAMESPACE,
  name: "RouteExtension",
  parse: parseRouteExtension,
  build: (value, adapter) => buildRouteExtension({ ...value, kind: "RouteExtension" }, adapter),
});

/**
 * Reads the `<RouteExtension>` element of Garmin's GpxExtensions v3: the
 * color of a route, and whether it was named automatically.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readRouteExtension(route.extensions);
 * ```
 */
export function readRouteExtension(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): RouteExtension | undefined {
  return routeExtensionCodec.read(holder, options);
}

/**
 * Writes the `<RouteExtension>` element of Garmin's GpxExtensions v3: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withRouteExtension(route.extensions, { IsAutoNamed: false, DisplayColor: "Red" });
 * const changed = { ...route, extensions };
 * ```
 */
export function withRouteExtension<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<RouteExtension> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withRouteExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<RouteExtension> | undefined,
): ExtensionHolder;
export function withRouteExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<RouteExtension> | undefined,
): ExtensionHolder {
  return routeExtensionCodec.write(holder, value);
}

const routePointExtensionCodec: Codec<RoutePointExtension> = codec({
  namespace: NAMESPACE,
  name: "RoutePointExtension",
  parse: parseRoutePointExtension,
  build: (value, adapter) =>
    buildRoutePointExtension({ ...value, kind: "RoutePointExtension" }, adapter),
});

/**
 * Reads the `<RoutePointExtension>` element of Garmin's GpxExtensions v3: the
 * way that was calculated from a route point to the next.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readRoutePointExtension(routePoint.extensions);
 * ```
 */
export function readRoutePointExtension(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): RoutePointExtension | undefined {
  return routePointExtensionCodec.read(holder, options);
}

/**
 * Writes the `<RoutePointExtension>` element of Garmin's GpxExtensions v3: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withRoutePointExtension(routePoint.extensions, { rpt: [{ lat: 47.6, lon: -122.3 }] });
 * const changed = { ...routePoint, extensions };
 * ```
 */
export function withRoutePointExtension<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<RoutePointExtension> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withRoutePointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<RoutePointExtension> | undefined,
): ExtensionHolder;
export function withRoutePointExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<RoutePointExtension> | undefined,
): ExtensionHolder {
  return routePointExtensionCodec.write(holder, value);
}

const trackExtensionCodec: Codec<TrackExtension> = codec({
  namespace: NAMESPACE,
  name: "TrackExtension",
  parse: parseTrackExtension,
  build: (value, adapter) => buildTrackExtension({ ...value, kind: "TrackExtension" }, adapter),
});

/**
 * Reads the `<TrackExtension>` element of Garmin's GpxExtensions v3: the
 * color of a track.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readTrackExtension(track.extensions);
 * ```
 */
export function readTrackExtension(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): TrackExtension | undefined {
  return trackExtensionCodec.read(holder, options);
}

/**
 * Writes the `<TrackExtension>` element of Garmin's GpxExtensions v3: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withTrackExtension(track.extensions, { DisplayColor: "Red" });
 * const changed = { ...track, extensions };
 * ```
 */
export function withTrackExtension<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<TrackExtension> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withTrackExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<TrackExtension> | undefined,
): ExtensionHolder;
export function withTrackExtension(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<TrackExtension> | undefined,
): ExtensionHolder {
  return trackExtensionCodec.write(holder, value);
}

const trackPointExtensionCodec: Codec<TrackPointExtension> = codec({
  namespace: NAMESPACE,
  name: "TrackPointExtension",
  parse: parseTrackPointExtension,
  build: (value, adapter) =>
    buildTrackPointExtension({ ...value, kind: "TrackPointExtension" }, adapter),
});

/**
 * Reads the `<TrackPointExtension>` element of Garmin's GpxExtensions v3: the
 * temperature and depth of a track point.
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
 * Writes the `<TrackPointExtension>` element of Garmin's GpxExtensions v3: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withTrackPointExtension(point.extensions, { Temperature: 21 });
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
