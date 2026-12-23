import { describe, expect, it } from "vitest";

import { usePackageImport } from "../generate/package-import.ts";

describe("usePackageImport", () => {
  it("replaces the relative import of the types module with the package name", () => {
    const code =
      'import type * as $gpx11 from "../../../gpx11/src/generated/gpx11.js";\nexport {};\n';
    expect(usePackageImport(code, "../../../gpx11/src/generated/gpx11.js", "@gpx-ts/gpx11")).toBe(
      'import type * as $gpx11 from "@gpx-ts/gpx11";\nexport {};\n',
    );
  });

  it("throws when the import is missing", () => {
    expect(() => usePackageImport("export {};\n", "./types.js", "@gpx-ts/gpx11")).toThrow(
      /expected exactly one import of "\.\/types\.js", found 0/,
    );
  });

  it("throws when the import appears more than once", () => {
    const line = 'import type * as $a from "./types.js";\n';
    expect(() => usePackageImport(line + line, "./types.js", "@gpx-ts/gpx11")).toThrow(/found 2/);
  });
});
