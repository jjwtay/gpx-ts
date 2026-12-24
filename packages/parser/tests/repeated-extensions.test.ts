import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { buildGpx, parseGpx, strictReadOptions } from "../src/index.js";
import { gpx } from "./fixtures/documents.js";

const point = (body: string) => gpx("1.1", `<wpt lat="1" lon="2">${body}</wpt>`);

// Some exports of Apple Watch workouts have an <extensions> for each extension.
describe("more than one <extensions> in an element", () => {
  const repeated = point(
    `<extensions><a xmlns="urn:a"/></extensions><extensions xmlns:b="urn:b"><b:c/><b:d/></extensions><name>x</name>`,
  );
  const single = point(
    `<extensions><a xmlns="urn:a"/><b:c xmlns:b="urn:b"/><b:d xmlns:b="urn:b"/></extensions><name>x</name>`,
  );

  it("are read as one, with all that is in them", () => {
    expect(parseGpx(repeated, adapter)).toEqual(parseGpx(single, adapter));
    const reports: unknown[] = [];
    parseGpx(repeated, adapter, { onReport: (report) => reports.push(report) });
    expect(reports).toEqual([]);
  });

  it("are read as one with a prefix too, and anywhere in the document", () => {
    const xml = `<g:gpx xmlns:g="http://www.topografix.com/GPX/1/1" version="1.1" creator="a"><g:extensions><a/></g:extensions><g:extensions><b/></g:extensions></g:gpx>`;
    const { gpx: root } = parseGpx(xml, adapter);
    expect(root).toMatchObject({ extensions: { content: [{ a: [] }, { b: [] }] } });
  });

  it("throw with the strict options", () => {
    expect(() => parseGpx(repeated, adapter, { read: strictReadOptions, errors: "throw" })).toThrow(
      /expected at most one <extensions>/,
    );
  });

  it("are left alone in the elements of other schemas", () => {
    const xml = point(`<extensions><f xmlns="urn:f"><extensions/><extensions/></f></extensions>`);
    const document = parseGpx(xml, adapter);
    expect(buildGpx(document, adapter)).toContain("<extensions/><extensions/></f>");
  });
});
