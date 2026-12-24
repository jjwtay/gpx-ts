import { readFileSync } from "node:fs";

import { parseGpx } from "@gpx-ts/parser";
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { trackStats } from "../src/index.js";

const FILES = new URL("../../parser/tests/fixtures/third-party/", import.meta.url);

// Version 1.2.1 of @we-gold/gpxjs gives the same distances and climbs for these tracks.
describe("the statistics of files of devices", () => {
  it.each([
    ["togeojson/run.gpx", 3098.5, 158.4, 135.4],
    ["togeojson/multitrackgpx.gpx", 522.2, 8.2, 13.9],
    ["gpxpy/Mojstrovka.gpx", 2697.6, 482.6, 453.8],
    ["gpxpy/around-visnjan-with-car.gpx", 2733.2, 51.4, 51.9],
  ])("the first track of %s is %d m long", (path, distance, gain, loss) => {
    const { gpx } = parseGpx(readFileSync(new URL(path, FILES), "utf8"), fastXmlParserAdapter);
    const stats = trackStats(gpx.trk?.[0] ?? {});
    expect(stats.distance).toBeCloseTo(distance, 1);
    expect(stats.elevation?.gain).toBeCloseTo(gain, 1);
    expect(stats.elevation?.loss).toBeCloseTo(loss, 1);
  });
});
