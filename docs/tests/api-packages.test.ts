import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, expectTypeOf, it } from "vitest";

import { API_PACKAGES, API_PAGES } from "../scripts/api.ts";
import { ROOT } from "./sample.ts";

/** Whether the package in `packages/<name>` is published: its `package.json` does not say `private`. */
function isPublished(name: string): boolean {
  const manifest: unknown = JSON.parse(
    readFileSync(path.join(ROOT, "packages", name, "package.json"), "utf8"),
  );
  return !(typeof manifest === "object" && manifest !== null && "private" in manifest);
}

describe("API_PACKAGES", () => {
  it("covers every package that is published", () => {
    const directories = readdirSync(path.join(ROOT, "packages")).filter(isPublished);
    expect(API_PACKAGES.map((entry) => entry.dir).toSorted()).toEqual(
      directories.map((name) => `packages/${name}`).toSorted(),
    );
    expect(API_PACKAGES.map((entry) => entry.name)).toEqual([
      "@gpx-ts/parser",
      "@gpx-ts/extensions",
      "@gpx-ts/geojson",
      "@gpx-ts/stats",
      "@gpx-ts/gpx11",
      "@gpx-ts/gpx10",
    ]);
    expectTypeOf(API_PACKAGES).toEqualTypeOf<
      readonly {
        readonly name: string;
        readonly slug: string;
        readonly dir: string;
        readonly entry?: string;
        readonly categories?: Readonly<Record<string, string>>;
      }[]
    >();
  });
});

describe("API_PAGES", () => {
  it("has a page for every entry point of @gpx-ts/extensions", () => {
    const manifest = readFileSync(path.join(ROOT, "packages/extensions/package.json"), "utf8");
    const { exports } = JSON.parse(manifest) as { readonly exports: object };
    const names = Object.keys(exports).map((entry) => `@gpx-ts/extensions${entry.slice(1)}`);
    const pages = API_PAGES.map((entry) => entry.name);
    expect(pages.filter((name) => name.startsWith("@gpx-ts/extensions")).toSorted()).toEqual(
      names.toSorted(),
    );
  });
});
