import path from "node:path";

import { describe, expect, it } from "vitest";

import { vendoredSchemaPath } from "../generate/vendored-schemas.ts";

describe("vendoredSchemaPath", () => {
  it("maps a schema URL to the file of the same host and path", () => {
    expect(vendoredSchemaPath("http://www.topografix.com/GPX/1/1/gpx.xsd", "/repo/schemas")).toBe(
      path.join("/repo/schemas", "www.topografix.com/GPX/1/1/gpx.xsd"),
    );
  });

  it("treats http and https alike", () => {
    expect(vendoredSchemaPath("https://www.topografix.com/GPX/1/0/gpx.xsd", "/s")).toBe(
      vendoredSchemaPath("http://www.topografix.com/GPX/1/0/gpx.xsd", "/s"),
    );
  });

  it("rejects a location that is not an http(s) URL", () => {
    expect(() => vendoredSchemaPath("schemas/local.xsd", "/s")).toThrow(/not an http\(s\) URL/);
  });
});
