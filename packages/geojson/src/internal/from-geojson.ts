import type { Gpx, RteType, TrkType, WptType } from "@gpx-ts/gpx11";
import type { Gpx11Document } from "@gpx-ts/parser";
import type { Feature, Geometry, Position } from "geojson";

import type { FromGeoJsonOptions, GeoJsonInput } from "../types.js";
import { defined } from "./defined.js";
import { lineExtensions } from "./line-style.js";
import { pointValues, type PointValues } from "./point-values.js";
import { propertyReader, type PropertyReader } from "./property-reader.js";
import { reportOnce, reportTo, type Report } from "./report.js";
import { sensorExtensions } from "./sensor-extensions.js";
import { SENSOR_NAMES } from "./sensor-names.js";

const FIXES = ["none", "2d", "3d", "dgps", "pps"] as const;

/** What is the same for each geometry of a feature. */
interface Source {
  readonly read: PropertyReader;
  /** Where the properties are. */
  readonly propertiesPath: string;
  readonly report: Report;
}

/** What was converted so far. */
interface Converted {
  readonly wpt: WptType[];
  readonly rte: RteType[];
  readonly trk: TrkType[];
}

/** The path of `key` of what is at `path`, which is empty for the input itself. */
function at(path: string, key: string): string {
  return path === "" ? key : `${path}.${key}`;
}

/** The position and elevation of a point, or nothing when it has no position. */
function placeOf(
  [lon, lat, ele]: Position,
  path: string,
  report: Report,
): Pick<WptType, "lat" | "lon" | "ele"> | undefined {
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || lon === undefined || lat === undefined) {
    report(path, "is not a position of two finite numbers");
    return undefined;
  }
  if (ele !== undefined && !Number.isFinite(ele)) {
    report(`${path}[2]`, "is not a finite number");
    return { lat, lon };
  }
  return { lat, lon, ...defined({ ele }) };
}

function addWaypoints(
  positions: readonly (readonly [Position, string])[],
  { read, report }: Source,
  { wpt }: Converted,
): void {
  const places = positions.flatMap(
    ([position, positionPath]) => placeOf(position, positionPath, report) ?? [],
  );
  if (places.length === 0) {
    return;
  }
  const sensors = Object.fromEntries(
    SENSOR_NAMES.map(({ one, sensor }) => [sensor, read.number(one)]),
  );
  const values = defined({
    time: read.text("time"),
    magvar: read.number("magvar"),
    geoidheight: read.number("geoidheight"),
    name: read.text("name"),
    cmt: read.text("cmt"),
    desc: read.text("desc"),
    src: read.text("src"),
    link: read.links("links"),
    sym: read.text("sym"),
    type: read.text("type"),
    fix: read.oneOf("fix", FIXES),
    sat: read.count("sat"),
    hdop: read.number("hdop"),
    vdop: read.number("vdop"),
    pdop: read.number("pdop"),
    ageofdgpsdata: read.number("ageofdgpsdata"),
    dgpsid: read.count("dgpsid"),
    extensions: sensorExtensions(defined(sensors)),
  });
  wpt.push(...places.map((place) => ({ ...place, ...values })));
}

/** The points of a line, without those that have no position. */
function pointsOf(
  positions: readonly Position[],
  values: readonly PointValues[],
  path: string,
  report: Report,
): readonly WptType[] {
  return positions.flatMap((position, index) => {
    const place = placeOf(position, `${path}[${index}]`, report);
    if (place === undefined) {
      return [];
    }
    const { time, sensors = {} } = values[index] ?? {};
    return [{ ...place, ...defined({ time, extensions: sensorExtensions(sensors) }) }];
  });
}

function addLines(
  { type, coordinates }: Extract<Geometry, { type: "LineString" | "MultiLineString" }>,
  geometryPath: string,
  { read, propertiesPath, report }: Source,
  { rte, trk }: Converted,
): void {
  const isMulti = type === "MultiLineString";
  const lines = isMulti ? coordinates : [coordinates];
  const values = pointValues(
    read.unknown("coordinateProperties"),
    lines,
    isMulti,
    `${propertiesPath}.coordinateProperties`,
    report,
  );
  const coordinatesPath = at(geometryPath, "coordinates");
  if (lines.length === 0) {
    report(coordinatesPath, "there are no lines in this geometry");
  }
  const segments = lines.flatMap((line, index) => {
    const linePath = isMulti ? `${coordinatesPath}[${index}]` : coordinatesPath;
    const points = pointsOf(line, values[index] ?? [], linePath, report);
    if (points.length === 0) {
      report(linePath, "there are no positions in this line");
      return [];
    }
    return [points];
  });
  const [first] = segments;
  if (first === undefined) {
    return;
  }
  const gpxType = read.oneOf("_gpxType", ["trk", "rte"]);
  const common = defined({
    name: read.text("name"),
    cmt: read.text("cmt"),
    desc: read.text("desc"),
    src: read.text("src"),
    link: read.links("links"),
    number: read.count("number"),
    type: read.text("type"),
    extensions: lineExtensions(read),
  });
  if (gpxType === "rte" && !isMulti) {
    rte.push({ ...common, rtept: first });
    return;
  }
  if (gpxType === "rte") {
    report(`${propertiesPath}._gpxType`, "a route has one line, so this is a track");
  }
  trk.push({ ...common, trkseg: segments.map((trkpt) => ({ trkpt })) });
}

/** Adds what `geometry` has, with the properties of `source`. */
function addGeometry(
  geometry: Geometry | null,
  geometryPath: string,
  source: Source,
  converted: Converted,
): void {
  const { report } = source;
  const coordinatesPath = at(geometryPath, "coordinates");
  switch (geometry?.type) {
    case "Point":
      addWaypoints([[geometry.coordinates, coordinatesPath]], source, converted);
      break;
    case "MultiPoint":
      if (geometry.coordinates.length === 0) {
        report(coordinatesPath, "there are no positions in this geometry");
      }
      addWaypoints(
        geometry.coordinates.map((position, index) => [position, `${coordinatesPath}[${index}]`]),
        source,
        converted,
      );
      break;
    case "LineString":
    case "MultiLineString":
      addLines(geometry, geometryPath, source, converted);
      break;
    case "GeometryCollection":
      if (geometry.geometries.length === 0) {
        report(at(geometryPath, "geometries"), "there are no geometries in this collection");
      }
      for (const [index, part] of geometry.geometries.entries()) {
        const partPath = at(geometryPath, `geometries[${index}]`);
        addGeometry(part, partPath, source, converted);
      }
      break;
    default:
      report(
        geometryPath,
        `GPX has no place for ${geometry?.type ?? "a feature without a geometry"}`,
      );
  }
}

/** Adds the feature at `path`, and reports what no geometry of it has a place for. */
function addFeature(
  {
    geometry,
    properties,
    id,
  }: Pick<Feature<Geometry | null, object | null>, "geometry" | "properties" | "id">,
  path: string,
  outerReport: Report,
  converted: Converted,
): void {
  // The geometries of a collection share the properties, and what is wrong with them.
  const report = reportOnce(outerReport);
  const propertiesPath = at(path, "properties");
  const read = propertyReader(properties, propertiesPath, report);
  const count = () => converted.wpt.length + converted.rte.length + converted.trk.length;
  const before = count();
  addGeometry(geometry, at(path, "geometry"), { read, propertiesPath, report }, converted);
  // Of a feature that is left out as a whole, only the geometry is reported.
  if (count() === before) {
    return;
  }
  read.finish();
  if (id !== undefined) {
    report(at(path, "id"), "GPX has no place for the id of a feature");
  }
}

/**
 * Converts GeoJSON to a GPX 1.1 document, which `buildGpx` of
 * `@gpx-ts/parser` writes.
 *
 * - A `Point` becomes a waypoint, and a `MultiPoint` one for each position.
 * - A `LineString` becomes a track, or a route when `_gpxType` is `"rte"`. A
 *   `MultiLineString` becomes a track with a segment for each line.
 * - The properties are those that {@link toGeoJson} gives; see
 *   {@link GpxProperties}. Sensor values go in the extensions of Garmin, with
 *   heart rate, cadence and power rounded to whole numbers, and the style of a
 *   line in that of TopoGrafix.
 *
 * `onReport` is told of what is left out: polygons, geometries with nothing in
 * them, positions that are not finite numbers, the `id` of a feature, other
 * properties, and values of the wrong type. Of a feature that is left out as a
 * whole, only the geometry is reported, and a `bbox` never is, as it follows
 * from the positions. Times and the ranges of numbers are not checked.
 *
 * @param input - A geometry, a feature or a collection of features. It is not changed.
 * @param options - See {@link FromGeoJsonOptions}.
 * @returns The document.
 *
 * @example
 * ```ts
 * import { fromGeoJson } from "@gpx-ts/geojson";
 * import { buildGpx } from "@gpx-ts/parser";
 * import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
 *
 * const document = fromGeoJson(geojson, { creator: "my app" });
 * const xml = buildGpx(document, fastXmlParserAdapter);
 * ```
 */
export function fromGeoJson(
  input: GeoJsonInput,
  { creator = "@gpx-ts/geojson", metadata, onReport }: FromGeoJsonOptions = {},
): Gpx11Document {
  const report = reportTo(onReport);
  const converted: Converted = { wpt: [], rte: [], trk: [] };
  if (input.type === "FeatureCollection") {
    for (const [index, feature] of input.features.entries()) {
      addFeature(feature, `features[${index}]`, report, converted);
    }
  } else if (input.type === "Feature") {
    addFeature(input, "", report, converted);
  } else {
    const propertiesPath = "properties";
    const read = propertyReader(undefined, propertiesPath, report);
    addGeometry(input, "", { read, propertiesPath, report }, converted);
  }
  const { wpt, rte, trk } = converted;
  const gpx: Gpx = {
    kind: "gpx",
    version: "1.1",
    creator,
    ...defined({
      metadata,
      wpt: wpt.length === 0 ? undefined : wpt,
      rte: rte.length === 0 ? undefined : rte,
      trk: trk.length === 0 ? undefined : trk,
    }),
  };
  return { version: "1.1", gpx };
}
