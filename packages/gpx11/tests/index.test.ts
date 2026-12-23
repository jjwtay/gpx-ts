import { describe, expectTypeOf, it } from "vitest";

import type { ExtensionsType, Gpx, LinkType, MetadataType, WptType } from "../src/index.js";

describe("@gpx-ts/gpx11", () => {
  it("types the root element", () => {
    expectTypeOf<Gpx["kind"]>().toEqualTypeOf<"gpx">();
    expectTypeOf<Gpx["metadata"]>().toEqualTypeOf<MetadataType | undefined>();
  });

  it("has one type for waypoints, route points and track points", () => {
    type Track = NonNullable<Gpx["trk"]>[number];
    type Segment = NonNullable<Track["trkseg"]>[number];
    type Route = NonNullable<Gpx["rte"]>[number];
    expectTypeOf<Gpx["wpt"]>().toEqualTypeOf<readonly WptType[] | undefined>();
    expectTypeOf<Segment["trkpt"]>().toEqualTypeOf<readonly WptType[] | undefined>();
    expectTypeOf<Route["rtept"]>().toEqualTypeOf<readonly WptType[] | undefined>();
  });

  it("has the links and extensions that GPX 1.1 added", () => {
    expectTypeOf<WptType["link"]>().toEqualTypeOf<readonly LinkType[] | undefined>();
    expectTypeOf<WptType["extensions"]>().toEqualTypeOf<ExtensionsType | undefined>();
  });

  it("accepts a document written as an object", () => {
    const gpx: Gpx = {
      kind: "gpx",
      version: "1.1",
      creator: "test",
      trk: [{ name: "Ride", trkseg: [{ trkpt: [{ lat: 47.6, lon: -122.3, ele: 4.5 }] }] }],
    };
    expectTypeOf(gpx).toEqualTypeOf<Gpx>();
  });
});
