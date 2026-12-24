import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { buildGpx, parseGpx, strictReadOptions, type GpxDocument } from "../src/index.js";
import { NAMESPACES } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";
import { gpxTree } from "./helpers/gpx-tree.js";

const FILES = [
  ["1.0", GPX_10],
  ["1.1", GPX_11],
] as const;

describe.each(FILES)("buildGpx of GPX %s", (version, xml) => {
  const document = parseGpx(xml, adapter);

  it("gives the same GPX as was parsed", () => {
    const built = buildGpx(document, adapter);
    expect(gpxTree(built, adapter)).toEqual(gpxTree(xml, adapter));
    expect(parseGpx(built, adapter, { read: strictReadOptions, errors: "throw" })).toEqual(
      document,
    );
  });

  it("writes elements without a prefix by default", () => {
    const built = buildGpx(document, adapter);
    expect(built).toMatch(/^<gpx /);
    expect(built).toContain(`xmlns="${NAMESPACES[version]}"`);
    expect(built).not.toContain("ns1");
    expect(buildGpx(document, adapter, { prefix: "" })).toBe(built);
  });

  it.each(["gpx", "g"])("writes the prefix %s when it is given", (prefix) => {
    const built = buildGpx(document, adapter, { prefix });
    expect(built).toContain(`<${prefix}:trkpt lat="47.6" lon="-122.3">`);
    expect(gpxTree(built, adapter)).toEqual(gpxTree(xml, adapter));
  });

  it.each(["xsi", "not valid"])("cannot write the prefix %s", (prefix) => {
    expect(() => buildGpx(document, adapter, { prefix })).toThrow(TypeError);
  });
});

describe("buildGpx", () => {
  it("writes the version of the document, whatever the element says", () => {
    const document: GpxDocument = {
      version: "1.1",
      gpx: { kind: "gpx", version: "1.0", creator: "test" },
    };
    expect(
      parseGpx(buildGpx(document, adapter), adapter, { read: strictReadOptions, errors: "throw" }),
    ).toEqual({
      version: "1.1",
      gpx: { kind: "gpx", version: "1.1", creator: "test" },
    });
  });

  it("writes elements in the order of the schema, and escapes text", () => {
    const built = buildGpx(
      {
        version: "1.1",
        gpx: {
          kind: "gpx",
          version: "1.1",
          creator: "a & b",
          wpt: [{ name: "<x>", ele: 1, lon: 0.0000001, lat: 2 }],
        },
      },
      adapter,
    );
    expect(built).toContain(
      `<wpt lat="2" lon="0.0000001"><ele>1</ele><name>&lt;x&gt;</name></wpt>`,
    );
    expect(built).toContain(`creator="a &amp; b"`);
  });
});
