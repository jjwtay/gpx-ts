import { readTrackPointExtension } from "@gpx-ts/extensions/garmin-trackpoint-v1";
import { sensorsOf } from "@gpx-ts/extensions";
import { buildGpx, parseGpx, strictReadOptions, type Gpx11Document } from "@gpx-ts/parser";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import type { Feature, Geometry } from "geojson";
import { describe, expect, expectTypeOf, it } from "vitest";

import { fromGeoJson, type GeoJsonInput, type GeoJsonReport } from "../src/index.js";

const feature = (geometry: Geometry | null, properties: object = {}): Feature<Geometry | null> => ({
  type: "Feature",
  properties: { ...properties },
  geometry,
});

function convert(input: GeoJsonInput) {
  const reports: GeoJsonReport[] = [];
  const document = fromGeoJson(input, { onReport: (report) => reports.push(report) });
  // Whatever it gives can be written, and read again without a difference.
  const again = parseGpx(buildGpx(document, adapter), adapter, {
    read: strictReadOptions,
    errors: "throw",
  });
  expect(again).toEqual(document);
  return { gpx: document.gpx, paths: reports.map(({ path }) => path) };
}

const LINE = {
  type: "LineString",
  coordinates: [
    [2, 1, 3],
    [4, 3],
  ],
} as const;
const line = (): Geometry => ({
  type: "LineString",
  coordinates: [
    [2, 1, 3],
    [4, 3],
  ],
});

describe("fromGeoJson", () => {
  it("gives a GPX 1.1 document with the creator and metadata of the options", () => {
    const document = fromGeoJson(
      { type: "FeatureCollection", features: [] },
      { creator: "my app", metadata: { name: "Trip" } },
    );
    expectTypeOf(document).toEqualTypeOf<Gpx11Document>();
    expect(document).toEqual({
      version: "1.1",
      gpx: { kind: "gpx", version: "1.1", creator: "my app", metadata: { name: "Trip" } },
    });
    expect(fromGeoJson({ type: "FeatureCollection", features: [] }).gpx.creator).toBe(
      "@gpx-ts/geojson",
    );
  });

  it("converts points to waypoints", () => {
    const properties = {
      name: "Hut",
      time: "2020-01-01T00:00:00Z",
      links: [{ href: "http://a", text: "A" }],
      sym: "Flag",
      hdop: 1.5,
    };
    expect(convert(feature({ type: "Point", coordinates: [2, 1, 3] }, properties)).gpx.wpt).toEqual(
      [
        {
          lat: 1,
          lon: 2,
          ele: 3,
          name: "Hut",
          time: "2020-01-01T00:00:00Z",
          link: [{ href: "http://a", text: "A" }],
          sym: "Flag",
          hdop: 1.5,
        },
      ],
    );
    const several = convert({
      type: "MultiPoint",
      coordinates: [
        [2, 1],
        [4, 3],
      ],
    });
    expect(several.gpx.wpt).toEqual([
      { lat: 1, lon: 2 },
      { lat: 3, lon: 4 },
    ]);
  });

  it("reads the sensor values of a point", () => {
    const { gpx, paths } = convert(
      feature({ type: "Point", coordinates: [2, 1] }, { heart: 171, power: "high" }),
    );
    expect(sensorsOf(gpx.wpt?.[0] ?? {})).toEqual({ heartRate: 171 });
    expect(paths).toEqual(["properties.power"]);
  });

  it("does not guess which point a value is of", () => {
    const { gpx, paths } = convert(
      feature(line(), {
        coordinateProperties: { times: ["a"], heart: [90, "x"], other: [1, 2], cads: 3 },
      }),
    );
    const [first, second] = gpx.trk?.[0]?.trkseg?.[0]?.trkpt ?? [];
    expect(first?.time).toBeUndefined();
    expect(sensorsOf(first ?? {})).toEqual({ heartRate: 90 });
    expect(sensorsOf(second ?? {})).toEqual({});
    expect(paths.toSorted()).toEqual([
      "properties.coordinateProperties.cads",
      "properties.coordinateProperties.heart[1]",
      "properties.coordinateProperties.other",
      "properties.coordinateProperties.times",
    ]);
  });

  it("makes several lines a track, also when they are said to be a route", () => {
    const { gpx, paths } = convert(
      feature(
        {
          type: "MultiLineString",
          coordinates: [
            [
              [1, 2],
              [3, 4],
            ],
            [],
          ],
        },
        { _gpxType: "rte" },
      ),
    );
    expect(gpx.rte).toBeUndefined();
    expect(gpx.trk?.[0]?.trkseg).toHaveLength(1);
    expect(paths.toSorted()).toEqual(["geometry.coordinates[1]", "properties._gpxType"]);
  });

  it("converts a line to a track, or to a route when it was one", () => {
    const points = [
      { lat: 1, lon: 2, ele: 3 },
      { lat: 3, lon: 4 },
    ];
    expect(convert(feature(line(), { name: "Run" })).gpx.trk).toEqual([
      { name: "Run", trkseg: [{ trkpt: points }] },
    ]);
    const route = convert(feature(line(), { _gpxType: "rte", number: 2 })).gpx;
    expect(route.rte).toEqual([{ number: 2, rtept: points }]);
    expect(route.trk).toBeUndefined();
  });

  it("converts several lines to a track of several segments", () => {
    const geometry: Geometry = {
      type: "MultiLineString",
      coordinates: [
        [
          [1, 2],
          [3, 4],
        ],
        [
          [5, 6],
          [7, 8],
        ],
      ],
    };
    const { gpx } = convert(
      feature(geometry, {
        coordinateProperties: {
          times: [
            ["a", "b"],
            ["c", null],
          ],
        },
      }),
    );
    expect(gpx.trk?.[0]?.trkseg?.map(({ trkpt }) => trkpt?.map(({ time }) => time))).toEqual([
      ["a", "b"],
      ["c", undefined],
    ]);
  });

  it("puts the values of the points in Garmin's extensions", () => {
    const { gpx, paths } = convert(
      feature(line(), {
        coordinateProperties: {
          heart: [100.4, null],
          cads: [80, null],
          atemps: [21.5, null],
          powers: [250, null],
          speeds: [null, 3],
        },
      }),
    );
    const [first, second] = gpx.trk?.[0]?.trkseg?.[0]?.trkpt ?? [];
    expect(readTrackPointExtension(first?.extensions)).toEqual({
      kind: "TrackPointExtension",
      hr: 100,
      cad: 80,
      atemp: 21.5,
    });
    expect(sensorsOf(first ?? {})).toMatchObject({ power: 250 });
    // Only version 2 has a speed.
    expect(readTrackPointExtension(second?.extensions)).toBeUndefined();
    expect(sensorsOf(second ?? {})).toEqual({ speed: 3 });
    expect(paths).toEqual([]);
  });

  it("writes the style of a line", () => {
    const { gpx } = convert(
      feature(line(), { stroke: "#FF0000", "stroke-opacity": 0.5, "stroke-width": 96 }),
    );
    expect(buildGpx({ version: "1.1", gpx }, adapter)).toMatch(
      /<gpx_style:color>FF0000<.*<gpx_style:opacity>0.5<.*<gpx_style:width>25.4</,
    );
  });

  it("takes a geometry or a collection of them", () => {
    const { gpx } = convert({
      type: "GeometryCollection",
      geometries: [{ type: "Point", coordinates: [2, 1] }, line()],
    });
    expect(gpx.wpt).toHaveLength(1);
    expect(gpx.trk).toHaveLength(1);
  });

  it("leaves out and reports what GPX has no place for", () => {
    const { gpx, paths } = convert({
      type: "FeatureCollection",
      features: [
        feature({
          type: "Polygon",
          coordinates: [
            [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 0],
            ],
          ],
        }),
        feature(null, { name: "a" }),
        feature(line(), { color: "red", name: 5, stroke: "red", "stroke-width": "1" }),
        feature({ type: "Point", coordinates: [] }),
        feature({
          type: "LineString",
          coordinates: [
            [1, 2],
            [Number.NaN, 1],
          ],
        }),
      ],
    });
    expect(gpx.wpt).toBeUndefined();
    expect(gpx.trk).toEqual([
      {
        trkseg: [
          {
            trkpt: [
              { lat: 1, lon: 2, ele: 3 },
              { lat: 3, lon: 4 },
            ],
          },
        ],
      },
      { trkseg: [{ trkpt: [{ lat: 2, lon: 1 }] }] },
    ]);
    expect(paths.toSorted()).toEqual([
      "features[0].geometry",
      "features[1].geometry",
      "features[2].properties.color",
      "features[2].properties.name",
      "features[2].properties.stroke",
      "features[2].properties.stroke-width",
      "features[3].geometry.coordinates",
      "features[4].geometry.coordinates[1]",
    ]);
  });

  it.each([
    ["MultiPoint", { type: "MultiPoint", coordinates: [] }, "coordinates"],
    ["LineString", { type: "LineString", coordinates: [] }, "coordinates"],
    ["MultiLineString", { type: "MultiLineString", coordinates: [] }, "coordinates"],
    ["GeometryCollection", { type: "GeometryCollection", geometries: [] }, "geometries"],
  ] satisfies [string, Geometry, string][])("reports an empty %s", (_type, geometry, key) => {
    expect(convert(geometry).paths).toEqual([key]);
    const { gpx, paths } = convert(feature(geometry, { name: "a" }));
    expect(gpx).not.toHaveProperty("wpt");
    expect(gpx).not.toHaveProperty("trk");
    expect(paths).toEqual([`geometry.${key}`]);
  });

  it("reports a property of a collection only when no geometry in it has a place for it", () => {
    const { gpx, paths } = convert(
      feature(
        {
          type: "GeometryCollection",
          geometries: [{ type: "Point", coordinates: [2, 1] }, line(), line()],
        },
        { name: 5, sym: "Flag", stroke: "#ff0000", _gpxType: "trk", color: "red" },
      ),
    );
    expect(gpx.wpt?.[0]?.sym).toBe("Flag");
    expect(gpx.trk?.map(({ extensions }) => extensions?.content?.length)).toEqual([1, 1]);
    expect(paths.toSorted()).toEqual(["properties.color", "properties.name"]);
  });

  it("reports the id of a feature, but not a bbox, which the positions give", () => {
    const point = feature({ type: "Point", coordinates: [2, 1] });
    const input = { ...point, id: 0, bbox: [2, 1, 2, 1] } satisfies GeoJsonInput;
    expect(convert(input).paths).toEqual(["id"]);
    expect(convert({ type: "FeatureCollection", features: [point, input] }).paths).toEqual([
      "features[1].id",
    ]);
  });

  it("does not change its input", () => {
    const input = feature(line(), { name: "a" });
    const copy = structuredClone(input);
    fromGeoJson(input);
    expect(input).toEqual(copy);
    expect(input.geometry).toEqual(LINE);
  });
});
