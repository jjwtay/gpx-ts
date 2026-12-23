import { getChildren, isXmlText, type XmlNode } from "@xmlez/adapter";

import type { SensorPoint, Sensors } from "../types.js";
import { qualifiedName, scopeOf, type Scope } from "./names.js";
import { finiteNumber, textOf } from "./number.js";

const TRACK_POINT_V1 = "http://www.garmin.com/xmlschemas/TrackPointExtension/v1";
const TRACK_POINT_V2 = "http://www.garmin.com/xmlschemas/TrackPointExtension/v2";
const GPX_EXTENSIONS_V3 = "http://www.garmin.com/xmlschemas/GpxExtensions/v3";
const POWER_V1 = "http://www.garmin.com/xmlschemas/PowerExtension/v1";
const GPX_DATA = "http://www.cluetrust.com/XML/GPXDATA/1/0";
const GPX_10 = "http://www.topografix.com/GPX/1/0";
const GPX_11 = "http://www.topografix.com/GPX/1/1";

/** The elements that have the values in them. */
const CONTAINERS: ReadonlySet<string> = new Set([
  ...[TRACK_POINT_V1, TRACK_POINT_V2, GPX_EXTENSIONS_V3].map(
    (uri) => `{${uri}}TrackPointExtension`,
  ),
  // In no schema, but written by some programs around <PowerInWatts>.
  ...[TRACK_POINT_V1, TRACK_POINT_V2, POWER_V1].map((uri) => `{${uri}}PowerExtension`),
]);

function trackPoint(namespace: string): readonly (readonly [string, keyof Sensors])[] {
  return [
    [`{${namespace}}atemp`, "temperature"],
    [`{${namespace}}wtemp`, "waterTemperature"],
    [`{${namespace}}depth`, "depth"],
    [`{${namespace}}hr`, "heartRate"],
    [`{${namespace}}cad`, "cadence"],
    [`{${namespace}}speed`, "speed"],
    [`{${namespace}}course`, "course"],
    // Not in the schema: see CONTAINERS.
    [`{${namespace}}PowerInWatts`, "power"],
  ];
}

/** Strava has a `<power>` like this, and Apple Health a `<speed>` and `<course>`. */
const BARE_NAMES = ["power", "speed", "course"] as const;

const VALUES: ReadonlyMap<string, keyof Sensors> = new Map([
  ...trackPoint(TRACK_POINT_V1),
  ...trackPoint(TRACK_POINT_V2),
  [`{${GPX_EXTENSIONS_V3}}Temperature`, "temperature"],
  [`{${GPX_EXTENSIONS_V3}}Depth`, "depth"],
  [`{${POWER_V1}}PowerInWatts`, "power"],
  [`{${GPX_DATA}}hr`, "heartRate"],
  [`{${GPX_DATA}}cadence`, "cadence"],
  [`{${GPX_DATA}}temp`, "temperature"],
  // Of no schema: some programs write these without a namespace of their own.
  ...["", `{${GPX_10}}`, `{${GPX_11}}`].flatMap((namespace) =>
    BARE_NAMES.map((name): [string, keyof Sensors] => [`${namespace}${name}`, name]),
  ),
]);

type Found = { -readonly [Key in keyof Sensors]: Sensors[Key] };

/** Adds to `found` the values of `nodes` that it does not have yet. */
function collect(nodes: readonly XmlNode[], outer: Scope, found: Found): void {
  for (const node of nodes) {
    if (isXmlText(node)) {
      continue;
    }
    const scope = scopeOf(node, outer);
    const name = qualifiedName(node, scope);
    if (CONTAINERS.has(name)) {
      collect(getChildren(node), scope, found);
      continue;
    }
    const key = VALUES.get(name);
    if (key !== undefined && found[key] === undefined) {
      const value = finiteNumber(textOf(node));
      if (value !== undefined) {
        found[key] = value;
      }
    }
  }
}

/**
 * Reads what the sensors of a device measured at a point: heart rate,
 * cadence, power, temperature and so on. It looks in all the places that
 * programs commonly put them in:
 *
 * - Garmin's TrackPointExtension v1 and v2, PowerExtension v1, and the
 *   TrackPointExtension of GpxExtensions v3;
 * - Cluetrust's gpxdata: `hr`, `cadence` and `temp`;
 * - `<power>`, `<speed>` and `<course>` elements that are in no schema, as in
 *   files of Strava and Apple Health;
 * - the `<speed>` and `<course>` of a GPX 1.0 track point.
 *
 * Where a point has the same value twice, the first is taken, and the
 * `<speed>` and `<course>` of GPX 1.0 before all others. A value that is not a
 * finite number is skipped, so it never throws. For strict reading, use the
 * entry point of the schema, such as `@gpx-ts/extensions/garmin-trackpoint-v1`.
 *
 * @param point - A track point, route point or waypoint of either GPX version.
 * @returns The values that the point has.
 *
 * @example
 * ```ts
 * import { sensorsOf } from "@gpx-ts/extensions";
 *
 * const { heartRate, power } = sensorsOf(point);
 * ```
 */
export function sensorsOf(point: SensorPoint): Sensors {
  const found: Found = {};
  if (point.speed !== undefined) {
    found.speed = point.speed;
  }
  if (point.course !== undefined) {
    found.course = point.course;
  }
  collect(point.content ?? [], {}, found);
  collect(point.extensions?.content ?? [], {}, found);
  return found;
}
