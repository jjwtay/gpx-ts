import { XmlDataError } from "@xmlez/adapter";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import {
  defaultReadOptions,
  parseGpx,
  strictReadOptions,
  type GpxReadReport,
} from "../src/index.js";
import { gpx, NAMESPACE_10, NAMESPACE_11, NAMESPACES } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

const strict = { read: strictReadOptions, errors: "throw" } as const;
const WPT = `<wpt lat="1" lon="2"/>`;

function reportsOf(xml: string): GpxReadReport[] {
  const reports: GpxReadReport[] = [];
  parseGpx(xml, adapter, { onReport: (report) => reports.push(report) });
  return reports;
}

describe.each(["1.0", "1.1"] as const)("the root of a GPX %s document", (version) => {
  const expected = {
    version,
    gpx: { kind: "gpx", version, creator: "a", wpt: [{ lat: 1, lon: 2 }] },
  };

  it("can have no namespace", () => {
    const xml = `<gpx version="${version}" creator="a">${WPT}</gpx>`;
    expect(parseGpx(xml, adapter)).toEqual(expected);
    expect(() => parseGpx(xml, adapter, strict)).toThrow(/expected root/);
  });

  it("can have its namespace with https", () => {
    const namespace = NAMESPACES[version].replace("http:", "https:");
    const xml = `<gpx xmlns="${namespace}" version="${version}" creator="a">${WPT}</gpx>`;
    expect(parseGpx(xml, adapter)).toEqual(expected);
    expect(() => parseGpx(xml, adapter, strict)).toThrow(/expected root/);
  });

  it.each(["", `version="1.2"`, `version=""`])("can have a wrong version: %j", (attribute) => {
    const xml = `<gpx xmlns="${NAMESPACES[version]}" ${attribute} creator="a">${WPT}</gpx>`;
    expect(parseGpx(xml, adapter)).toEqual(expected);
    expect(() => parseGpx(xml, adapter, strict)).toThrow(XmlDataError);
    expect(() => parseGpx(xml, adapter, strict)).toThrow("/gpx/@version");
    expect(reportsOf(xml)).toEqual([
      expect.objectContaining({ reason: "defaultUsed", path: "/gpx/@version", name: "version" }),
    ]);
  });

  it("can have no creator", () => {
    const xml = `<gpx xmlns="${NAMESPACES[version]}" version="${version}">${WPT}</gpx>`;
    expect(parseGpx(xml, adapter)).toEqual({ version, gpx: { ...expected.gpx, creator: "" } });
    expect(() => parseGpx(xml, adapter, strict)).toThrow("/gpx/@creator");
    expect(reportsOf(xml)).toEqual([
      expect.objectContaining({ reason: "defaultUsed", path: "/gpx/@creator", name: "creator" }),
    ]);
  });
});

describe("the read options", () => {
  it("leave out numbers and fixes that have no value, unless they are strict", () => {
    const xml = gpx("1.1", `<wpt lat="1" lon="2"><ele/><name/><fix> </fix></wpt>`);
    expect(parseGpx(xml, adapter).gpx.wpt).toEqual([{ lat: 1, lon: 2, name: "" }]);
    expect(() => parseGpx(xml, adapter, strict)).toThrow("/gpx/wpt[0]/ele");
  });

  it("read valid GPX the same, strict or not, without a report", () => {
    for (const xml of [GPX_10, GPX_11]) {
      expect(parseGpx(xml, adapter, strict)).toEqual(parseGpx(xml, adapter));
      expect(reportsOf(xml)).toEqual([]);
    }
  });

  it("are used in place of the defaults, and not merged with them", () => {
    const xml = `<gpx xmlns="${NAMESPACE_11}" version="1.1">${WPT}</gpx>`;
    expect(() => parseGpx(xml, adapter, { read: {} })).toThrow("/gpx/@creator");
    expect(parseGpx(xml, adapter, { read: { root: "infer" } }).gpx.creator).toBe("");
  });

  it("take other namespace aliases, which also decide the version", () => {
    const xml = gpx("1.0", WPT).replace(NAMESPACE_10, "urn:my-gpx");
    const namespaceAliases = { "urn:my-gpx": NAMESPACE_10 };
    const read = { ...defaultReadOptions, namespaceAliases };
    expect(parseGpx(xml, adapter, { read }).version).toBe("1.0");
    expect(
      parseGpx(`<gpx version="1.0" creator="a"/>`, adapter, {
        read: { namespaceAliases: { "": NAMESPACE_11 }, root: "infer" },
      }).version,
    ).toBe("1.1");
  });

  it("are frozen", () => {
    expect(Object.isFrozen(defaultReadOptions)).toBe(true);
    expect(Object.isFrozen(defaultReadOptions.namespaceAliases)).toBe(true);
    expect(Object.isFrozen(strictReadOptions)).toBe(true);
  });
});
