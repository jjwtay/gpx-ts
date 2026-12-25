import { DOMParser, onErrorStopParsing } from "@xmldom/xmldom";
import { createDomParserAdapter } from "@xmlez/adapter-domparser";
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { saxAdapter } from "@xmlez/adapter-sax";
import { describe, expect, it } from "vitest";

import { buildGpx, parseGpx } from "../src/index.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";
import {
  BROKEN_THIRD_PARTY_FILES,
  SLOPPY_THIRD_PARTY_FILES,
  THIRD_PARTY_FILES,
  thirdPartyFile,
} from "./fixtures/third-party-files.js";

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

const files = [
  ["the GPX 1.0 fixture", GPX_10],
  ["the GPX 1.1 fixture", GPX_11],
  ...[...THIRD_PARTY_FILES, ...SLOPPY_THIRD_PARTY_FILES, ...BROKEN_THIRD_PARTY_FILES].map(
    ([path]) => [path, thirdPartyFile(path)] as const,
  ),
] as const;

describe.each(files)("%s with sax", (_name, xml) => {
  const document = parseGpx(xml, fastXmlParserAdapter);

  it("is parsed to the same document as with fast-xml-parser", () => {
    expect(parseGpx(xml, saxAdapter)).toStrictEqual(document);
  });

  it("is built as GPX that is read as the same document", () => {
    const built = buildGpx(document, saxAdapter);
    expect(parseGpx(built, saxAdapter)).toStrictEqual(
      parseGpx(buildGpx(document, fastXmlParserAdapter), fastXmlParserAdapter),
    );
  });
});

// The README says that a file can start with one.
describe("GPX that starts with a processing instruction", () => {
  const xml = `<?xml-stylesheet type="text/xsl" href="gpx.xsl"?>${GPX_11.replace(/^<\?xml[^>]*\?>/, "")}`;

  it.each([
    ["fast-xml-parser", fastXmlParserAdapter],
    ["sax", saxAdapter],
    ["a DOMParser", domAdapter],
  ])("is parsed the same as without it, with %s", (_name, adapter) => {
    expect(parseGpx(xml, adapter)).toStrictEqual(parseGpx(GPX_11, adapter));
  });
});
