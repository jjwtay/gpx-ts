/** Which packages the site documents, and where their source is linked. */
import type { ApiPackageEntry } from "./model.ts";

/** The packages the site documents, in sidebar order: every package that is published. */
export const API_PACKAGES: readonly ApiPackageEntry[] = [
  { name: "@gpx-ts/parser", slug: "parser", dir: "packages/parser" },
  { name: "@gpx-ts/extensions", slug: "extensions", dir: "packages/extensions" },
  { name: "@gpx-ts/geojson", slug: "geojson", dir: "packages/geojson" },
  { name: "@gpx-ts/stats", slug: "stats", dir: "packages/stats" },
  { name: "@gpx-ts/gpx11", slug: "gpx11", dir: "packages/gpx11" },
  { name: "@gpx-ts/gpx10", slug: "gpx10", dir: "packages/gpx10" },
];

/** The schemas that `@gpx-ts/extensions` has an entry point for. */
const EXTENSIONS = [
  "garmin-trackpoint-v1",
  "garmin-trackpoint-v2",
  "garmin-power-v1",
  "garmin-gpx-v3",
  "topografix-style",
  "groundspeak-cache",
] as const;

/** Every page of the API reference: the packages, and the entry points that export more than those. */
export const API_PAGES: readonly ApiPackageEntry[] = API_PACKAGES.flatMap((entry) => [
  entry,
  ...(entry.slug === "extensions"
    ? EXTENSIONS.map((name) => ({
        name: `${entry.name}/${name}`,
        slug: `extensions-${name}`,
        dir: entry.dir,
        entry: `src/${name}.ts`,
      }))
    : []),
]);

/** The repository the site links to. */
export const REPOSITORY = "https://github.com/jjwtay/gpx-ts";
