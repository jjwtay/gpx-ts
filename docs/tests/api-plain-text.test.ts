import { describe, expect, it } from "vitest";

import { type ApiExport, type ApiPackage, renderApiPage } from "../scripts/api.ts";
import { plainText } from "../scripts/api/plain-text.ts";
import { REPOSITORY } from "./sample.ts";

function page(entry: ApiExport): string {
  const pkg: ApiPackage = {
    name: "@gpx-ts/gpx11",
    slug: "gpx11",
    description: "",
    exports: [entry],
  };
  return renderApiPage(pkg, [pkg], { repository: REPOSITORY });
}

describe("plainText", () => {
  it("escapes what Markdown and Vue would read as markup", () => {
    expect(plainText("<gpx> is the root element.")).toBe("&lt;gpx> is the root element.");
    expect(plainText("a {{ b }} c")).toBe("a &#123;&#123; b }} c");
    expect(plainText("Tom & Jerry")).toBe("Tom &amp; Jerry");
  });
});

describe("renderApiPage", () => {
  const gpx: ApiExport = {
    name: "Gpx",
    kind: "interface",
    signature: "interface Gpx {}",
    doc: { summary: "<gpx> is the root element.", tags: [] },
    members: [
      {
        name: "hint",
        signature: "readonly hint?: string",
        doc: { summary: "A <hint>.", tags: [] },
      },
    ],
    source: { file: "packages/gpx11/src/generated/gpx11.ts", line: 1 },
  };
  it("writes the documentation of generated exports, which comes from a schema, as text", () => {
    expect(page(gpx)).toContain("\n&lt;gpx> is the root element.\n");
    expect(page(gpx)).toContain("- `readonly hint?: string`: A &lt;hint>.");
  });

  it("writes the documentation of hand-written exports as the Markdown it is", () => {
    const written = { ...gpx, source: { file: "packages/gpx11/src/types.ts", line: 1 } };
    expect(page(written)).toContain("\n<gpx> is the root element.\n");
  });
});
