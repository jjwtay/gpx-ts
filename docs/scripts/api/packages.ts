/** Which packages the site documents, and where their source is linked. */
import type { ApiPackageEntry } from "./model.ts";

/** The packages the site documents, in sidebar order: every package that is published. */
export const API_PACKAGES: readonly ApiPackageEntry[] = [
  { name: "@gpx-ts/parser", slug: "parser", dir: "packages/parser" },
  { name: "@gpx-ts/gpx11", slug: "gpx11", dir: "packages/gpx11" },
  { name: "@gpx-ts/gpx10", slug: "gpx10", dir: "packages/gpx10" },
];

/** The repository the site links to. */
export const REPOSITORY = "https://github.com/jjwtay/gpx-ts";
