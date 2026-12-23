import type { Gpx as Gpx10 } from "@gpx-ts/gpx10";
import type { Gpx as Gpx11 } from "@gpx-ts/gpx11";
import * as gpx10 from "@gpx-ts/parser/gpx10";
import * as gpx11 from "@gpx-ts/parser/gpx11";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import * as main from "../src/index.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

const EXPORTS = ["buildGpx", "defaultReadOptions", "parseGpx", "strictReadOptions"];

describe.each([
  ["gpx10", gpx10, GPX_10, GPX_11, "1.0"],
  ["gpx11", gpx11, GPX_11, GPX_10, "1.1"],
] as const)("@gpx-ts/parser/%s", (_name, entry, own, other, version) => {
  it("parses its version to what the main entry point gives", () => {
    expect(entry.parseGpx(own, adapter)).toEqual(main.parseGpx(own, adapter).gpx);
  });

  it("does not read the other version", () => {
    expect(() => entry.parseGpx(other, adapter)).toThrow(/expected root/);
  });

  it("infers the root as its version, or not when it is strict", () => {
    const xml = `<gpx><wpt lat="1" lon="2"/></gpx>`;
    const onReport = vi.fn();
    expect(entry.parseGpx(xml, adapter, { onReport })).toMatchObject({ version, creator: "" });
    expect(onReport).toHaveBeenCalledTimes(2);
    expect(() => entry.parseGpx(xml, adapter, { read: entry.strictReadOptions })).toThrow(
      /expected root/,
    );
  });

  it("exports the read options of the main entry point, and nothing else", () => {
    expect(entry.defaultReadOptions).toBe(main.defaultReadOptions);
    expect(entry.strictReadOptions).toBe(main.strictReadOptions);
    expect(Object.keys(entry).toSorted()).toEqual(EXPORTS);
  });
});

describe("the builders for one version", () => {
  it("write what they parsed, with the prefix that is given", () => {
    const old = gpx10.parseGpx(GPX_10, adapter);
    expectTypeOf(old).toEqualTypeOf<Gpx10>();
    expect(gpx10.parseGpx(gpx10.buildGpx(old, adapter), adapter)).toEqual(old);
    expect(gpx10.buildGpx(old, adapter, { prefix: "g" })).toContain("<g:trkpt ");
    const current = gpx11.parseGpx(GPX_11, adapter);
    expectTypeOf(current).toEqualTypeOf<Gpx11>();
    expect(gpx11.parseGpx(gpx11.buildGpx(current, adapter), adapter)).toEqual(current);
    expect(gpx11.buildGpx(current, adapter, { prefix: "g" })).toContain("<g:trkpt ");
  });

  it("write their version, whatever the element says", () => {
    const element = { kind: "gpx", version: "2", creator: "a" } as const;
    expect(gpx10.buildGpx(element, adapter)).toContain(`version="1.0"`);
    expect(gpx11.buildGpx(element, adapter)).toContain(`version="1.1"`);
  });
});
