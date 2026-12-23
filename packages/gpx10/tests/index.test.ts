import { describe, expectTypeOf, it } from "vitest";

import type { FixType, Gpx, GpxTrkTrksegTrkpt, GpxWpt } from "../src/index.js";

describe("@gpx-ts/gpx10", () => {
  it("types the root element", () => {
    expectTypeOf<Gpx["kind"]>().toEqualTypeOf<"gpx">();
    expectTypeOf<Gpx["wpt"]>().toEqualTypeOf<readonly GpxWpt[] | undefined>();
  });

  it("has the course and speed of a track point, which GPX 1.1 removed", () => {
    expectTypeOf<GpxTrkTrksegTrkpt["course"]>().toEqualTypeOf<number | undefined>();
    expectTypeOf<GpxTrkTrksegTrkpt["speed"]>().toEqualTypeOf<number | undefined>();
    expectTypeOf<GpxWpt>().not.toHaveProperty("speed");
  });

  it("has the values of a fix", () => {
    expectTypeOf<FixType>().toEqualTypeOf<"none" | "2d" | "3d" | "dgps" | "pps">();
  });

  it("accepts a document written as an object", () => {
    const gpx: Gpx = {
      kind: "gpx",
      version: "1.0",
      creator: "test",
      wpt: [{ lat: 47.6, lon: -122.3, url: "http://example.com/" }],
    };
    expectTypeOf(gpx).toEqualTypeOf<Gpx>();
  });
});
