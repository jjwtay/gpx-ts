import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { describe, expect, expectTypeOf, it } from "vitest";

import { detectGpxVersion, type GpxVersion } from "../src/index.js";
import { NAMESPACE_10, NAMESPACE_11 } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";

describe("detectGpxVersion", () => {
  it("returns a GpxVersion", () => {
    expectTypeOf(detectGpxVersion).returns.toEqualTypeOf<GpxVersion>();
    expectTypeOf<GpxVersion>().toEqualTypeOf<"1.0" | "1.1">();
  });

  it("reads the version from the namespace", () => {
    expect(detectGpxVersion(GPX_10, adapter)).toBe("1.0");
    expect(detectGpxVersion(GPX_11, adapter)).toBe("1.1");
    expect(detectGpxVersion(`<g:gpx xmlns:g="${NAMESPACE_10}"/>`, adapter)).toBe("1.0");
  });

  it("goes by the namespace when the version attribute says otherwise", () => {
    expect(detectGpxVersion(`<gpx xmlns="${NAMESPACE_10}" version="1.1"/>`, adapter)).toBe("1.0");
    expect(detectGpxVersion(`<gpx xmlns="${NAMESPACE_11}" version="1.0"/>`, adapter)).toBe("1.1");
  });

  it("knows the namespaces written with https", () => {
    const https = NAMESPACE_10.replace("http:", "https:");
    expect(detectGpxVersion(`<gpx xmlns="${https}"/>`, adapter)).toBe("1.0");
  });

  it("goes by the version attribute without a GPX namespace, and else says 1.1", () => {
    expect(detectGpxVersion(`<gpx version="1.0"/>`, adapter)).toBe("1.0");
    expect(detectGpxVersion(`<gpx version=" 1.0 "/>`, adapter)).toBe("1.0");
    expect(detectGpxVersion(`<gpx version="1.1"/>`, adapter)).toBe("1.1");
    expect(detectGpxVersion(`<gpx/>`, adapter)).toBe("1.1");
  });
});
