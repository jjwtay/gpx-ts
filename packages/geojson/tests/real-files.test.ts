import { readFileSync } from "node:fs";

import { parseGpx, toGpx11 } from "@gpx-ts/parser";
import { gpx as togeojson } from "@tmcw/togeojson";
import { DOMParser } from "@xmldom/xmldom";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { fromGeoJson, toGeoJson } from "../src/index.js";

const FIXTURES = new URL("../../parser/tests/fixtures/third-party/", import.meta.url);
const file = (path: string) => readFileSync(new URL(path, FIXTURES), "utf8");

const FILES = [
  "gpxpy/Mojstrovka.gpx",
  "gpxpy/around-visnjan-with-car.gpx",
  "gpxpy/brouter_with_link.gpx",
  "gpxpy/gpx1.1_with_all_fields.gpx",
  "gpxpy/track-with-less-sec-time.gpx",
  "togeojson/Friday-Evening-Run.gpx",
  "togeojson/apple_watch_route.gpx",
  "togeojson/missing_hr.gpx",
  "togeojson/multitrackgpx.gpx",
  "togeojson/opencpn.gpx",
  "togeojson/run.gpx",
  "togeojson/strava.gpx",
  "togeojson/style.gpx",
  "togeojson/zero_elevation.gpx",
];

/** The points of the tracks, without the segments of one point, which GeoJSON cannot have. */
const points = ({ gpx }: ReturnType<typeof toGpx11>) =>
  (gpx.trk ?? [])
    .flatMap(({ trkseg }) => trkseg ?? [])
    .filter(({ trkpt }) => (trkpt ?? []).length > 1)
    .flatMap(({ trkpt }) => trkpt ?? [])
    .map(({ lat, lon, ele, time }) => ({ lat, lon, ele, time }));

/**
 * The values of the points of each feature, apart from two known differences
 * with togeojson 7.1.4: it leaves out the times of routes, and where a point
 * of the file of Strava has two temperatures, it takes the last and not the first.
 */
function pointValues(features: readonly { readonly properties: object | null }[], path: string) {
  return features.map(({ properties }) => {
    const { _gpxType, coordinateProperties } = { ...properties } as Record<string, unknown>;
    const { times, heart, cads, atemps } = { ...(coordinateProperties as object) } as Record<
      string,
      unknown
    >;
    return {
      heart,
      cads,
      ...(_gpxType === "rte" ? {} : { times }),
      ...(path === "togeojson/strava.gpx" ? {} : { atemps }),
    };
  });
}

// Programs that use togeojson can change to this package: all that both of them
// know has the same name and value.
describe.each(FILES)("%s", (path) => {
  const xml = file(path);
  const document = parseGpx(xml, adapter);
  const ours = toGeoJson(document);
  const theirs = togeojson(new DOMParser().parseFromString(xml, "text/xml"));

  it("has the geometries of togeojson, in the same order", () => {
    expect(ours.features.map(({ geometry }) => geometry)).toEqual(
      theirs.features.map(({ geometry }) => geometry),
    );
  });

  it.each([
    "_gpxType",
    "name",
    "cmt",
    "desc",
    "type",
    "sym",
    "stroke",
    "stroke-opacity",
    "stroke-width",
  ])("has the %s of togeojson", (name) => {
    const valueIn = (properties: object | null): unknown => Reflect.get(properties ?? {}, name);
    const values = ours.features.map(({ properties }) => valueIn(properties));
    expect(values.map((value) => (value === "" ? undefined : value))).toEqual(
      theirs.features.map(({ properties }) => valueIn(properties)),
    );
  });

  it("has the times, heart rates, cadences and temperatures of togeojson", () => {
    expect(pointValues(ours.features, path)).toEqual(pointValues(theirs.features, path));
  });

  it("is the same GeoJSON again after a conversion to GPX and back", () => {
    expect(toGeoJson(fromGeoJson(ours))).toEqual(ours);
  });

  it("keeps the points of the GPX", () => {
    expect(points(fromGeoJson(ours))).toEqual(points(toGpx11(document)));
  });
});
