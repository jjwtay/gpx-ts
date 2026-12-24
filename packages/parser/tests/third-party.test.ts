import { sensorsOf } from "@gpx-ts/extensions";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import {
  buildGpx,
  parseGpx,
  strictReadOptions,
  toGpx11,
  type GpxReadReport,
} from "../src/index.js";
import {
  BROKEN_THIRD_PARTY_FILES,
  SLOPPY_THIRD_PARTY_FILES,
  THIRD_PARTY_FILES,
  thirdPartyFile,
} from "./fixtures/third-party-files.js";
import { elementPaths, values } from "./helpers/gpx-content.js";
import { gpxTree } from "./helpers/gpx-tree.js";

const strict = { read: strictReadOptions, errors: "throw" } as const;

/** The tree of a file, without the `xsi:schemaLocation` that is not kept. */
function treeOf(xml: string) {
  const { attributes, ...root } = gpxTree(xml, adapter);
  const kept = Object.entries(attributes).filter(([name]) => !name.endsWith("}schemaLocation"));
  return { ...root, attributes: Object.fromEntries(kept) };
}

/** The sensors of every waypoint and track point of a file. */
const sensorsIn = (path: string) => {
  const { gpx } = toGpx11(parseGpx(thirdPartyFile(path), adapter));
  const segments = (gpx.trk ?? []).flatMap(({ trkseg }) => trkseg ?? []);
  const points = [...(gpx.wpt ?? []), ...segments.flatMap(({ trkpt }) => trkpt ?? [])];
  return points.map(sensorsOf);
};

// Files written by others are not written the way the builder writes GPX, so
// they are compared by what they contain and not by how it is written.
describe.each(THIRD_PARTY_FILES)("a round trip of %s", (path, version) => {
  const xml = thirdPartyFile(path);
  const document = parseGpx(xml, adapter, strict);
  const built = buildGpx(document, adapter);

  it(`reads the file as GPX ${version}`, () => {
    expect(document.version).toBe(version);
  });

  it("keeps every element, attribute and value", () => {
    expect(elementPaths(treeOf(built))).toEqual(elementPaths(treeOf(xml)));
    expect(values(treeOf(built))).toEqual(values(treeOf(xml)));
  });

  it("parses what it built to exactly the same document", () => {
    expect(parseGpx(built, adapter, strict)).toStrictEqual(document);
  });

  it("is not longer than the file was", () => {
    expect(built.length).toBeLessThanOrEqual(xml.length);
  });

  it("is GPX 1.1 that can be read after a conversion", () => {
    const converted = toGpx11(document);
    expect(parseGpx(buildGpx(converted, adapter), adapter, strict)).toStrictEqual(converted);
  });
});

describe.each(SLOPPY_THIRD_PARTY_FILES)("%s, which is not valid GPX", (path, error) => {
  const xml = thirdPartyFile(path);

  it("is rejected with the strict read options", () => {
    expect(() => parseGpx(xml, adapter, strict)).toThrow(error);
  });

  // The documents themselves can differ in the namespace declarations of extensions.
  it("is built as GPX that the strict options read, and build the same again", () => {
    const built = buildGpx(parseGpx(xml, adapter), adapter);
    const again = buildGpx(parseGpx(built, adapter, strict), adapter);
    expect(treeOf(again)).toEqual(treeOf(built));
  });
});

describe.each(BROKEN_THIRD_PARTY_FILES)("%s, with %i points without a position", (path, count) => {
  it("is read without those points, unless errors throw", () => {
    const xml = thirdPartyFile(path);
    expect(() => parseGpx(xml, adapter, { errors: "throw" })).toThrow(/\/@(lat|lon)/);
    const reports: GpxReadReport[] = [];
    parseGpx(xml, adapter, { onReport: (report) => reports.push(report) });
    expect(reports.filter(({ reason }) => reason === "invalid")).toHaveLength(count);
  });
});

describe("the sensors in files of devices", () => {
  it.each([
    ["togeojson/run.gpx", "heartRate"],
    ["togeojson/strava.gpx", "heartRate"],
    ["togeojson/strava.gpx", "cadence"],
    ["togeojson/strava.gpx", "temperature"],
    ["togeojson/strava.gpx", "power"],
    ["togeojson/missing_hr.gpx", "heartRate"],
    ["togeojson/Friday-Evening-Run.gpx", "cadence"],
    ["togeojson/Friday-Evening-Run.gpx", "power"],
    ["togeojson/apple_watch_route.gpx", "speed"],
    ["togeojson/apple_watch_route.gpx", "course"],
    ["gpxpy/gpx_with_garmin_extension.gpx", "heartRate"],
  ] as const)("%s has %s", (path, sensor) => {
    expect(sensorsIn(path).some((sensors) => sensors[sensor] !== undefined)).toBe(true);
  });
});
