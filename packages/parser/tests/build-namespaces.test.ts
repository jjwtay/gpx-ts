import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { buildGpx, parseGpx } from "../src/index.js";
import { gpx } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

const build = (xml: string) => buildGpx(parseGpx(xml, adapter), adapter);
const count = (text: string, part: string) => text.split(part).length - 1;

describe("the namespace declarations that buildGpx writes", () => {
  it("are on the root, once for each prefix", () => {
    const built = build(GPX_11);
    expect(count(built, "xmlns:gpxtpx=")).toBe(1);
    expect(count(built, "xmlns:my=")).toBe(1);
    expect(built.slice(0, built.indexOf(">"))).toContain("xmlns:gpxtpx=");
    expect(count(build(GPX_10), "xmlns:my=")).toBe(1);
  });

  it("give the same document when they are parsed again", () => {
    for (const xml of [GPX_10, GPX_11]) {
      expect(parseGpx(build(xml), adapter)).toEqual(parseGpx(xml, adapter));
    }
  });

  it("are not repeated on extensions in the namespace of GPX itself", () => {
    const xml = gpx("1.1", `<extensions><speed>3</speed><a xmlns="urn:a"/></extensions>`);
    const built = build(xml);
    expect(built).toContain(`<extensions><speed>3</speed><a xmlns="urn:a"/></extensions>`);
    expect(parseGpx(built, adapter)).toEqual(parseGpx(xml, adapter));
    const prefixed = buildGpx(parseGpx(xml, adapter), adapter, { prefix: "gpx" });
    expect(parseGpx(prefixed, adapter)).toEqual(parseGpx(xml, adapter));
  });

  it("stay where they are when a prefix means two namespaces", () => {
    const xml = gpx(
      "1.1",
      `<extensions><p:a xmlns:p="urn:1"/><p:a xmlns:p="urn:2"/><q:a xmlns:q="urn:3"/></extensions>`,
    );
    const built = build(xml);
    expect(built).toContain(`<p:a xmlns:p="urn:1"/><p:a xmlns:p="urn:2"/><q:a/>`);
    expect(parseGpx(built, adapter)).toEqual(parseGpx(xml, adapter));
  });

  it("stay where they are when it is the prefix of GPX itself, or none", () => {
    const xml = gpx("1.1", `<extensions><gpx:a xmlns:gpx="urn:1"/><b xmlns="urn:2"/></extensions>`);
    const document = parseGpx(xml, adapter);
    const built = buildGpx(document, adapter, { prefix: "gpx" });
    expect(built).toContain(`xmlns="urn:2"`);
    expect(parseGpx(built, adapter)).toEqual(document);
  });

  it("keep one that is only used in a value", () => {
    const xml = gpx(
      "1.1",
      `<extensions><a xmlns="urn:1" xmlns:t="urn:t" type="t:x"/></extensions>`,
    );
    expect(build(xml)).toContain(`xmlns:t="urn:t"`);
  });
});
