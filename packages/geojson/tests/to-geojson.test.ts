import { parseGpx, type GpxDocument } from "@gpx-ts/parser";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import type { FeatureCollection, LineString, MultiLineString, Point } from "geojson";
import { describe, expect, expectTypeOf, it } from "vitest";

import { toGeoJson, type GeoJsonReport, type GpxProperties } from "../src/index.js";

const TPX = "http://www.garmin.com/xmlschemas/TrackPointExtension/v1";

function gpx(body: string, version = "1.1"): GpxDocument {
  const namespace = `http://www.topografix.com/GPX/${version.replace(".", "/")}`;
  return parseGpx(
    `<gpx xmlns="${namespace}" xmlns:t="${TPX}" version="${version}" creator="test">${body}</gpx>`,
    adapter,
  );
}

const hr = (value: number) =>
  `<extensions><t:TrackPointExtension><t:hr>${value}</t:hr></t:TrackPointExtension></extensions>`;

/** Converts `body`, and gives the features and the paths that were reported. */
function convert(body: string) {
  const reports: GeoJsonReport[] = [];
  const { features } = toGeoJson(gpx(body), { onReport: (report) => reports.push(report) });
  return { features, paths: reports.map(({ path }) => path) };
}

describe("toGeoJson", () => {
  it("gives a feature collection with typed properties", () => {
    const geojson = toGeoJson(gpx(""));
    expect(geojson).toEqual({ type: "FeatureCollection", features: [] });
    expectTypeOf(geojson).toEqualTypeOf<
      FeatureCollection<Point | LineString | MultiLineString, GpxProperties>
    >();
  });

  it("converts a waypoint to a point", () => {
    const { features, paths } = convert(
      `<wpt lat="1" lon="2"><ele>3</ele><time>2020-01-01T00:00:00Z</time><name>Hut</name><link href="http://a"><text>A</text></link><sym>Flag</sym><hdop>1.5</hdop></wpt>`,
    );
    expect(features).toEqual([
      {
        type: "Feature",
        properties: {
          name: "Hut",
          time: "2020-01-01T00:00:00Z",
          links: [{ href: "http://a", text: "A" }],
          sym: "Flag",
          hdop: 1.5,
        },
        geometry: { type: "Point", coordinates: [2, 1, 3] },
      },
    ]);
    expect(paths).toEqual([]);
  });

  it("gives the sensor values of a waypoint as single properties", () => {
    const { features } = convert(`<wpt lat="1" lon="2">${hr(171)}</wpt>`);
    expect(features[0]?.properties).toEqual({ heart: 171 });
  });

  it("converts a track of one segment to a line, with the values of each point", () => {
    const { features } = convert(
      `<trk><name>Run</name><number>4</number><trkseg><trkpt lat="1" lon="2"><time>T1</time>${hr(100)}</trkpt><trkpt lat="3" lon="4"/><trkpt lat="5" lon="6">${hr(102)}</trkpt></trkseg></trk>`,
    );
    expect(features).toEqual([
      {
        type: "Feature",
        properties: {
          _gpxType: "trk",
          name: "Run",
          number: 4,
          coordinateProperties: { times: ["T1", null, null], heart: [100, null, 102] },
        },
        geometry: {
          type: "LineString",
          coordinates: [
            [2, 1],
            [4, 3],
            [6, 5],
          ],
        },
      },
    ]);
  });

  it("converts a track of several segments to lines, with a list of values for each", () => {
    const { features } = convert(
      `<trk><trkseg><trkpt lat="1" lon="2">${hr(100)}</trkpt><trkpt lat="3" lon="4"/></trkseg><trkseg><trkpt lat="5" lon="6"/><trkpt lat="7" lon="8"/></trkseg></trk>`,
    );
    expect(features).toMatchObject([
      {
        properties: {
          coordinateProperties: {
            heart: [
              [100, null],
              [null, null],
            ],
          },
        },
        geometry: {
          type: "MultiLineString",
          coordinates: [
            [
              [2, 1],
              [4, 3],
            ],
            [
              [6, 5],
              [8, 7],
            ],
          ],
        },
      },
    ]);
  });

  it("converts a route, with the style that TopoGrafix has for lines", () => {
    const { features } = convert(
      `<rte><name>Way</name><extensions><line xmlns="http://www.topografix.com/GPX/gpx_style/0/2"><color>ff0000</color><opacity>0.5</opacity><width>25.4</width></line></extensions><rtept lat="1" lon="2"/><rtept lat="3" lon="4"/></rte>`,
    );
    expect(features[0]?.properties).toEqual({
      _gpxType: "rte",
      name: "Way",
      stroke: "#ff0000",
      "stroke-opacity": 0.5,
      // From millimeters, with the arithmetic of togeojson.
      "stroke-width": expect.closeTo(96, 9) as number,
    });
  });

  it("reads GPX 1.0, with the speed and course of its track points", () => {
    const point = `<trkpt lat="1" lon="2"><course>90</course><speed>3</speed></trkpt>`;
    const { features } = toGeoJson(
      gpx(`<trk><url>http://a</url><trkseg>${point}${point}</trkseg></trk>`, "1.0"),
    );
    expect(features[0]?.properties).toMatchObject({
      links: [{ href: "http://a" }],
      coordinateProperties: { speeds: [3, 3], courses: [90, 90] },
    });
  });

  it("leaves out and reports what GeoJSON cannot have", () => {
    const { features, paths } = convert(
      `<wpt lat="NaN" lon="2"/><wpt lat="1" lon="2"><ele>NaN</ele></wpt><rte><rtept lat="1" lon="2"/></rte><trk><trkseg><trkpt lat="1" lon="2"/></trkseg><trkseg/><trkseg><trkpt lat="1" lon="2"/><trkpt lat="1" lon="INF"/><trkpt lat="3" lon="4"/></trkseg></trk>`,
    );
    expect(features.map(({ geometry }) => geometry)).toEqual([
      {
        type: "LineString",
        coordinates: [
          [2, 1],
          [4, 3],
        ],
      },
      { type: "Point", coordinates: [2, 1] },
    ]);
    expect(paths.toSorted()).toEqual([
      "/gpx/rte[0]",
      "/gpx/trk[0]/trkseg[0]",
      "/gpx/trk[0]/trkseg[2]/trkpt[1]",
      "/gpx/wpt[0]",
      "/gpx/wpt[1]/ele",
    ]);
  });
});
