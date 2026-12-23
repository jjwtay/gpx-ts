import { sensorsOf, type Sensors } from "@gpx-ts/extensions";
import type { RteType, TrkType, WptType } from "@gpx-ts/gpx11";
import { toGpx11, type GpxDocument } from "@gpx-ts/parser";
import type {
  Feature,
  FeatureCollection,
  LineString,
  MultiLineString,
  Point,
  Position,
} from "geojson";

import type { CoordinateProperties, GpxProperties, ToGeoJsonOptions } from "../types.js";
import { defined } from "./defined.js";
import { strokeOf } from "./line-style.js";
import { reportTo, type Report } from "./report.js";
import { SENSOR_NAMES } from "./sensor-names.js";

/** A point of a line that has a position. */
interface LinePoint {
  readonly position: Position;
  readonly time: string | undefined;
  readonly sensors: Sensors;
}

function positionOf(
  { lat, lon, ele }: WptType,
  path: string,
  report: Report,
): Position | undefined {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    report(path, "the position is not a finite number");
    return undefined;
  }
  if (ele !== undefined && !Number.isFinite(ele)) {
    report(`${path}/ele`, "is not a finite number");
    return [lon, lat];
  }
  return ele === undefined ? [lon, lat] : [lon, lat, ele];
}

/** The points of a line, or nothing when there are too few of them for GeoJSON. */
function lineOf(
  points: readonly WptType[] | undefined,
  path: string,
  pointPath: string,
  report: Report,
): readonly LinePoint[] | undefined {
  if (points === undefined || points.length === 0) {
    return undefined;
  }
  const line = points.flatMap((point, at) => {
    const position = positionOf(point, `${path}/${pointPath}[${at}]`, report);
    return position === undefined
      ? []
      : [{ position, time: point.time, sensors: sensorsOf(point) }];
  });
  if (line.length < 2) {
    report(path, "a line of GeoJSON needs two points");
    return undefined;
  }
  return line;
}

/** A value of each point of `lines`, or nothing when no point has it. */
function valuesOf<Value>(
  lines: readonly (readonly LinePoint[])[],
  valueOf: (point: LinePoint) => Value | undefined,
): readonly (Value | null)[] | readonly (readonly (Value | null)[])[] | undefined {
  if (!lines.some((line) => line.some((point) => valueOf(point) !== undefined))) {
    return undefined;
  }
  const values = lines.map((line) => line.map((point) => valueOf(point) ?? null));
  return values.length === 1 ? values[0] : values;
}

function coordinatePropertiesOf(
  lines: readonly (readonly LinePoint[])[],
): CoordinateProperties | undefined {
  const properties: CoordinateProperties = defined({
    times: valuesOf(lines, ({ time }) => time),
    ...Object.fromEntries(
      SENSOR_NAMES.map(({ many, sensor }) => [
        many,
        valuesOf(lines, ({ sensors }) => sensors[sensor]),
      ]),
    ),
  });
  return Object.keys(properties).length === 0 ? undefined : properties;
}

/** The feature of a track or route, or nothing when it has no lines. */
function lineFeature(
  type: "trk" | "rte",
  source: TrkType | RteType,
  lines: readonly (readonly LinePoint[])[],
  path: string,
  report: Report,
): Feature<LineString | MultiLineString, GpxProperties> | undefined {
  const [first] = lines;
  if (first === undefined) {
    return undefined;
  }
  const { name, cmt, desc, src, link, number, extensions } = source;
  const coordinates = lines.map((line) => line.map(({ position }) => position));
  return {
    type: "Feature",
    properties: {
      _gpxType: type,
      ...defined({ name, cmt, desc, src, type: source.type, links: link, number }),
      ...strokeOf(extensions, path, report),
      ...defined({ coordinateProperties: coordinatePropertiesOf(lines) }),
    },
    geometry:
      lines.length === 1
        ? { type: "LineString", coordinates: first.map(({ position }) => position) }
        : { type: "MultiLineString", coordinates },
  };
}

function waypointFeature(
  waypoint: WptType,
  path: string,
  report: Report,
): Feature<Point, GpxProperties> | undefined {
  const coordinates = positionOf(waypoint, path, report);
  if (coordinates === undefined) {
    return undefined;
  }
  const { lat: _lat, lon: _lon, ele: _ele, link, extensions: _extensions, ...same } = waypoint;
  const sensors = sensorsOf(waypoint);
  return {
    type: "Feature",
    properties: {
      ...same,
      ...defined({
        links: link,
        ...Object.fromEntries(SENSOR_NAMES.map(({ one, sensor }) => [one, sensors[sensor]])),
      }),
    },
    geometry: { type: "Point", coordinates },
  };
}

/**
 * Converts a GPX document of either version to GeoJSON.
 *
 * There is a feature for each track, then for each route, and then for each
 * waypoint. A track of one segment is a `LineString`, and one of several a
 * `MultiLineString`. The times and sensor values of the points are in
 * `coordinateProperties`; see {@link GpxProperties}. The order, the geometries
 * and the names of the properties are those of `@tmcw/togeojson`.
 *
 * `onReport` is told of what GeoJSON cannot have: a point whose position is not
 * a finite number, and a segment or route with one point. GeoJSON has no place
 * for some parts of GPX, which are left out without a report: the metadata of
 * the file, what a point of a line has apart from its position, elevation,
 * time and sensor values, and extensions other than sensor values and line
 * styles.
 *
 * @param document - The document, as `parseGpx` of `@gpx-ts/parser` returns it.
 * @param options - See {@link ToGeoJsonOptions}.
 * @returns The features, with typed properties.
 *
 * @example
 * ```ts
 * import { toGeoJson } from "@gpx-ts/geojson";
 * import { parseGpx } from "@gpx-ts/parser";
 * import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
 *
 * const geojson = toGeoJson(parseGpx(xml, fastXmlParserAdapter));
 * geojson.features[0]?.properties.coordinateProperties?.heart; // [98, 101, null, …]
 * ```
 */
export function toGeoJson(
  document: GpxDocument,
  { onReport }: ToGeoJsonOptions = {},
): FeatureCollection<Point | LineString | MultiLineString, GpxProperties> {
  const report = reportTo(onReport);
  const { gpx } = toGpx11(document, onReport === undefined ? {} : { onReport });
  const tracks = (gpx.trk ?? []).map((track, at) => {
    const path = `/gpx/trk[${at}]`;
    const lines = (track.trkseg ?? []).flatMap(({ trkpt }, segment) => {
      const line = lineOf(trkpt, `${path}/trkseg[${segment}]`, "trkpt", report);
      return line === undefined ? [] : [line];
    });
    return lineFeature("trk", track, lines, path, report);
  });
  const routes = (gpx.rte ?? []).map((route, at) => {
    const path = `/gpx/rte[${at}]`;
    const line = lineOf(route.rtept, path, "rtept", report);
    return lineFeature("rte", route, line === undefined ? [] : [line], path, report);
  });
  const waypoints = (gpx.wpt ?? []).map((waypoint, at) =>
    waypointFeature(waypoint, `/gpx/wpt[${at}]`, report),
  );
  return {
    type: "FeatureCollection",
    features: [...tracks, ...routes, ...waypoints].filter((feature) => feature !== undefined),
  };
}
