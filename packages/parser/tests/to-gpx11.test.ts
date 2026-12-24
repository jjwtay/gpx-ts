import type { Gpx as Gpx10 } from "@gpx-ts/gpx10";
import * as gpx10 from "@gpx-ts/parser/gpx10";
import { readTrackPointExtension } from "@gpx-ts/extensions/garmin-trackpoint-v2";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, expectTypeOf, it } from "vitest";

import {
  buildGpx,
  parseGpx,
  strictReadOptions,
  toGpx11,
  type ConversionReport,
  type Gpx11Document,
} from "../src/index.js";
import { gpx } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

/** Converts a GPX 1.0 element with `root` in it, and gives what was reported too. */
function convert(root: Partial<Gpx10>) {
  const reports: ConversionReport[] = [];
  const document = toGpx11(
    { version: "1.0", gpx: { kind: "gpx", version: "1.0", creator: "test", ...root } },
    { onReport: (report) => reports.push(report) },
  );
  return { gpx: document.gpx, paths: reports.map(({ path }) => path) };
}

/** A track point with a speed, and `body` in the extension of Garmin that it has. */
const tpx = (body: string) =>
  gpx(
    "1.0",
    `<trk><trkseg><trkpt lat="1" lon="2"><speed>3</speed><t:TrackPointExtension xmlns:t="http://www.garmin.com/xmlschemas/TrackPointExtension/v2">${body}</t:TrackPointExtension></trkpt></trkseg></trk>`,
  );

describe("toGpx11", () => {
  it("gives a GPX 1.1 document as it is", () => {
    const document = parseGpx(GPX_11, adapter);
    expect(toGpx11(document)).toBe(document);
    expectTypeOf(toGpx11).returns.toEqualTypeOf<Gpx11Document>();
  });

  it("converts every element of GPX 1.0, without a loss", () => {
    const reports: ConversionReport[] = [];
    const document = toGpx11(parseGpx(GPX_10, adapter), {
      onReport: (report) => reports.push(report),
    });
    expect(reports).toEqual([]);
    expect(document.gpx).toMatchObject({
      version: "1.1",
      creator: "gpx-ts",
      metadata: {
        name: "File",
        desc: "About",
        author: { name: "Ann", email: { id: "ann", domain: "example.com" } },
        link: [{ href: "http://example.com/", text: "Site" }],
        time: "2009-10-17T22:58:43.512Z",
        keywords: "a, b",
        bounds: { minlat: 47.5 },
      },
      rte: [{ name: "Route", number: 1, link: [{ href: "http://example.com/r", text: "R" }] }],
    });
    const [waypoint] = gpx10.parseGpx(GPX_10, adapter).wpt ?? [];
    const { url: _url, urlname: _name, content, ...point } = waypoint ?? { lat: 0, lon: 0 };
    expect(document.gpx.wpt?.[0]).toEqual({
      ...point,
      link: [{ href: "http://example.com/p", text: "More" }],
      extensions: { content },
    });
    const built = buildGpx(document, adapter);
    expect(parseGpx(built, adapter, { read: strictReadOptions, errors: "throw" })).toEqual(
      document,
    );
    for (const element of ["<urlname>", "<url>", "<email>"]) {
      expect(built).not.toContain(element);
    }
  });

  it("keeps the speed and course of track points in Garmin's extension", () => {
    const trkpt = parseGpx(GPX_10, adapter).gpx.trk?.[0]?.trkseg?.[0]?.trkpt ?? [];
    const { gpx: converted } = convert({ trk: [{ trkseg: [{ trkpt }] }] });
    const point = converted.trk?.[0]?.trkseg?.[0]?.trkpt?.[0];
    expect(point).not.toHaveProperty("speed");
    expect(point).not.toHaveProperty("course");
    expect(point?.extensions?.content).toHaveLength(2);
    expect(readTrackPointExtension(point?.extensions)).toEqual({
      kind: "TrackPointExtension",
      speed: 3.25,
      course: 181.5,
    });
  });

  it("adds them to the extension that a point has already", () => {
    const reports: ConversionReport[] = [];
    const onReport = (report: ConversionReport) => reports.push(report);
    const good = toGpx11(parseGpx(tpx("<t:hr>99</t:hr>"), adapter), { onReport });
    const extensions = good.gpx.trk?.[0]?.trkseg?.[0]?.trkpt?.[0]?.extensions;
    expect(extensions?.content).toHaveLength(1);
    expect(readTrackPointExtension(extensions)).toMatchObject({ hr: 99, speed: 3 });
    expect(reports).toEqual([]);

    // One that cannot be read is not touched, so that nothing in it is lost.
    const bad = gpx10.parseGpx(tpx("<t:hr>high</t:hr>"), adapter);
    const kept = toGpx11({ version: "1.0", gpx: bad }, { onReport }).gpx;
    expect(kept.trk?.[0]?.trkseg?.[0]?.trkpt?.[0]?.extensions?.content).toEqual(
      bad.trk?.[0]?.trkseg?.[0]?.trkpt?.[0]?.content,
    );
    expect(reports.map(({ path }) => path)).toEqual(["/gpx/trk[0]/trkseg[0]/trkpt[0]/speed"]);
  });

  it("reports what GPX 1.1 has no place for", () => {
    const { gpx: converted, paths } = convert({
      email: "ann at example",
      urlname: "Site",
      wpt: [{ lat: 1, lon: 2, urlname: "More" }],
    });
    expect(converted).toEqual({
      kind: "gpx",
      version: "1.1",
      creator: "test",
      wpt: [{ lat: 1, lon: 2 }],
    });
    expect(paths.toSorted()).toEqual(["/gpx/email", "/gpx/urlname", "/gpx/wpt[0]/urlname"]);
  });

  it("does not invent anything for an empty document", () => {
    expect(convert({}).gpx).toEqual({ kind: "gpx", version: "1.1", creator: "test" });
    expect(convert({ trk: [{ trkseg: [{}] }] }).gpx.trk).toEqual([{ trkseg: [{}] }]);
  });
});
