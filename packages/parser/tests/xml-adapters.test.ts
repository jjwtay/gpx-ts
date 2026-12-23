import { DOMParser, onErrorStopParsing } from "@xmldom/xmldom";
import { createDomParserAdapter } from "@xmlez/adapter-domparser";
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, it } from "vitest";

import { buildGpx, parseGpx } from "../src/index.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

/** Stops at errors, as the `DOMParser` of a browser does. */
class StrictDOMParser extends DOMParser {
  constructor() {
    super({ onError: onErrorStopParsing });
  }
}

const domAdapter = createDomParserAdapter({ DOMParser: StrictDOMParser });

// The README says that the adapters can be used in place of each other.
describe.each([
  ["1.0", GPX_10],
  ["1.1", GPX_11],
  ["with no namespace", `<gpx><wpt lat="1" lon="2"/></gpx>`],
])("GPX %s with a DOMParser", (_name, xml) => {
  const document = parseGpx(xml, fastXmlParserAdapter);

  it("is parsed to the same document as with fast-xml-parser", () => {
    expect(parseGpx(xml, domAdapter)).toStrictEqual(document);
  });

  it("is built to the same GPX", () => {
    expect(buildGpx(document, domAdapter)).toBe(buildGpx(document, fastXmlParserAdapter));
  });
});
