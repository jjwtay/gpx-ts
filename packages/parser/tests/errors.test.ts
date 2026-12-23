import { XmlDataError, type XmlReadReport } from "@xmlez/adapter";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import {
  buildGpx,
  parseGpx,
  strictReadOptions,
  type GpxReadReport,
  type ParseGpxOptions,
} from "../src/index.js";
import { gpx } from "./fixtures/documents.js";

const track = (points: string) => gpx("1.1", `<trk><trkseg>${points}</trkseg></trk>`);

/** Parses `xml`, and gives its document and the reports, each as its reason and path. */
function reporting(xml: string, options: Omit<ParseGpxOptions, "onReport"> = {}) {
  const reports: GpxReadReport[] = [];
  const document = parseGpx(xml, adapter, {
    ...options,
    onReport: (report) => reports.push(report),
  });
  return { document, reports: reports.map(({ reason, path }) => `${reason} ${path}`) };
}

describe("onReport", () => {
  it("tells what is left out, and does not change what is read", () => {
    const xml = track(`<trkpt lat="1" lon="2" foo="3"><ele/><speed>3</speed></trkpt>`);
    const { document, reports } = reporting(xml);
    expect(document).toEqual(parseGpx(xml, adapter));
    expect(reports.toSorted()).toEqual([
      "emptyValue /gpx/trk[0]/trkseg[0]/trkpt[0]/ele",
      "unknownAttribute /gpx/trk[0]/trkseg[0]/trkpt[0]/@foo",
      "unknownElement /gpx/trk[0]/trkseg[0]/trkpt[0]/speed",
    ]);
  });

  it("does not make errors go away on its own", () => {
    expect(() => reporting(track(`<trkpt lat="1" lon="2"><ele>high</ele></trkpt>`))).toThrow(
      XmlDataError,
    );
  });
});

describe('errors: "report"', () => {
  const options = { errors: "report" } as const;

  it("leaves out points and values that cannot be read, and reads the rest", () => {
    const xml = track(
      `<trkpt lat="1" lon="2"><ele>high</ele><fix>3D</fix></trkpt><trkpt lat="3"/><trkpt lat="5" lon="6"/>`,
    );
    const { document, reports } = reporting(xml, options);
    expect(document.gpx.trk?.[0]?.trkseg?.[0]?.trkpt).toEqual([
      { lat: 1, lon: 2 },
      { lat: 5, lon: 6 },
    ]);
    expect(reports).toHaveLength(3);
    expect(reports.every((report) => report.startsWith("invalid "))).toBe(true);
    const strict = { read: strictReadOptions };
    expect(parseGpx(buildGpx(document, adapter), adapter, strict)).toEqual(document);
  });

  it("still infers the root", () => {
    const { document, reports } = reporting(`<gpx><wpt lat="1" lon="2"/></gpx>`, options);
    expect(document).toEqual({
      version: "1.1",
      gpx: { kind: "gpx", version: "1.1", creator: "", wpt: [{ lat: 1, lon: 2 }] },
    });
    expect(reports).toEqual(["defaultUsed /gpx/@version", "defaultUsed /gpx/@creator"]);
  });

  it("rejects what is not a <gpx> element, or not XML", () => {
    expect(() => reporting("<kml/>", options)).toThrow(XmlDataError);
    expect(() => reporting("<gpx><wpt></gpx>", options)).toThrow("wpt");
  });

  it("is a TypeError without onReport", () => {
    expect(() => parseGpx(gpx("1.1"), adapter, options)).toThrow(TypeError);
  });

  it("throws when it is set to throw", () => {
    const onReport = vi.fn();
    const xml = gpx("1.1", `<wpt lat="x" lon="2"/>`);
    expect(() => parseGpx(xml, adapter, { errors: "throw", onReport })).toThrow("/gpx/wpt");
  });
});

describe("the types", () => {
  it("are those of the generated parsers", () => {
    expectTypeOf<GpxReadReport>().toEqualTypeOf<XmlReadReport>();
  });
});
