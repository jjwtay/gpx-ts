import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));

interface Manifest {
  readonly name: string;
  readonly version: string;
  readonly dependencies?: Readonly<Record<string, string>>;
}

function manifest(file: string): Manifest {
  return JSON.parse(readFileSync(path.join(root, file), "utf8")) as Manifest;
}

/** The range of `@xmlez/adapter` of each package that depends on it. */
const ranges = globSync("packages/*/package.json", { cwd: root }).flatMap((file) => {
  const { name, dependencies } = manifest(file);
  const range = dependencies?.["@xmlez/adapter"];
  return range === undefined ? [] : [[name, range] as const];
});

const byNumber = new Intl.Collator("en", { numeric: true });

// An adapter needs exactly its own version of `@xmlez/adapter`. With a caret range, which stops at
// the next 0.x version, every version of xmlez would need a release of these packages.
describe("the range of @xmlez/adapter", () => {
  it("is declared by the packages that use it", () => {
    expect(ranges.map(([name]) => name).toSorted()).toEqual([
      "@gpx-ts/extensions",
      "@gpx-ts/gpx10",
      "@gpx-ts/gpx11",
      "@gpx-ts/parser",
    ]);
  });

  it.each(ranges)("of %s goes up to the next major version", (_, range) => {
    expect(range).toMatch(/^>=\d+\.\d+\.\d+ <1\.0\.0$/);
  });

  it("is the same in every package", () => {
    expect(new Set(ranges.map(([, range]) => range)).size).toBe(1);
  });

  it("does not start after the version that generates the parsers", () => {
    const generator = manifest("node_modules/@xmlez/xml-docs/package.json").version;
    for (const [, range] of ranges) {
      const lowest = /\d+\.\d+\.\d+/.exec(range)?.[0] ?? "";
      expect(byNumber.compare(lowest, generator)).toBeLessThanOrEqual(0);
    }
  });
});
