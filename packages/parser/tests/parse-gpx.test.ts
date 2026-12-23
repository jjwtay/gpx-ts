import type { Gpx as Gpx10 } from "@gpx-ts/gpx10";
import type { Gpx as Gpx11 } from "@gpx-ts/gpx11";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { parseGpx, type GpxDocument } from "../src/index.js";
import { gpx } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

describe("parseGpx", () => {
  it("narrows the document by its version", () => {
    const document = parseGpx(GPX_11, adapter);
    expectTypeOf(document).toEqualTypeOf<GpxDocument>();
    if (document.version === "1.1") {
      expectTypeOf(document.gpx).toEqualTypeOf<Gpx11>();
    } else {
      expectTypeOf(document.gpx).toEqualTypeOf<Gpx10>();
    }
  });

  it("reads GPX 1.1", () => {
    const document = parseGpx(GPX_11, adapter);
    expect(document).toMatchObject({
      version: "1.1",
      gpx: {
        kind: "gpx",
        version: "1.1",
        creator: "gpx-ts",
        metadata: {
          author: { name: "Ann", email: { id: "ann", domain: "example.com" } },
          copyright: { author: "Ann", year: "2009" },
          bounds: { minlat: 47.5, minlon: -122.5, maxlat: 47.75, maxlon: -122.25 },
        },
        rte: [{ name: "Route", number: 1, type: "cycling" }],
      },
    });
    expect(document.gpx.wpt?.[0]).toMatchObject({
      lat: 47.644548,
      lon: -122.326897,
      ele: 12.5,
      time: "2009-10-17T18:37:26Z",
      fix: "3d",
      sat: 7,
      dgpsid: 1023,
      link: [
        { href: "http://example.com/p", text: "More", type: "text/html" },
        { href: "http://example.com/q" },
      ],
    });
  });

  it("reads GPX 1.0, with its course, speed and url", () => {
    const document = parseGpx(GPX_10, adapter);
    expect(document).toMatchObject({
      version: "1.0",
      gpx: { version: "1.0", author: "Ann", email: "ann@example.com", urlname: "Site" },
    });
    expect(document.gpx.trk?.[0]?.trkseg?.[0]?.trkpt?.[0]).toMatchObject({
      course: 181.5,
      speed: 3.25,
      url: "http://example.com/p",
    });
  });

  it("keeps the extensions as XML nodes", () => {
    const xml = gpx(
      "1.1",
      `<wpt lat="1" lon="2"><extensions><a xmlns="urn:a">1</a></extensions></wpt>`,
    );
    expect(parseGpx(xml, adapter).gpx.wpt).toEqual([
      {
        lat: 1,
        lon: 2,
        extensions: { content: [{ a: [{ "#text": "1" }], ":@": { "@_xmlns": "urn:a" } }] },
      },
    ]);
  });

  it("reads elements that are not in the order of the schema", () => {
    const xml = gpx("1.1", `<wpt lat="1" lon="2"><name>a</name><ele>3</ele></wpt><metadata/>`);
    expect(parseGpx(xml, adapter).gpx).toMatchObject({
      metadata: {},
      wpt: [{ ele: 3, name: "a" }],
    });
  });

  it("parses the XML once", () => {
    const parse = vi.fn(adapter.parse);
    parseGpx(GPX_11, { ...adapter, parse });
    expect(parse).toHaveBeenCalledTimes(1);
  });

  it("reads a file with a byte order mark", () => {
    expect(parseGpx(`\uFEFF${GPX_11}`, adapter)).toEqual(parseGpx(GPX_11, adapter));
  });

  it("rejects what is not GPX", () => {
    expect(() => parseGpx("<kml/>", adapter)).toThrow(/expected root/);
    expect(() => parseGpx("<gpx><wpt></gpx>", adapter)).toThrow("wpt");
    const next = gpx("1.1").replace("GPX/1/1", "GPX/2/0");
    expect(() => parseGpx(next, adapter)).toThrow(/expected root/);
  });
});
