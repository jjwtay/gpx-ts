/** GPX files written by others, under `fixtures/third-party/`. */
import { readFileSync } from "node:fs";

import type { GpxVersion } from "../../src/index.js";

/** Paths under `fixtures/third-party/`, with their version; see the README beside each source's files. */
export const THIRD_PARTY_FILES: readonly (readonly [string, GpxVersion])[] = [
  ["gpxpy/Mojstrovka.gpx", "1.0"],
  ["gpxpy/around-visnjan-with-car.gpx", "1.1"],
  ["gpxpy/brouter_with_link.gpx", "1.1"],
  ["gpxpy/gpx1.0_with_all_fields.gpx", "1.0"],
  ["gpxpy/gpx1.1_with_all_fields.gpx", "1.1"],
  ["gpxpy/gpx_with_garmin_extension.gpx", "1.1"],
  ["gpxpy/track-with-less-sec-time.gpx", "1.1"],
  ["gpxpy/unicode2.gpx", "1.1"],
  ["togeojson/apple_watch_route.gpx", "1.1"],
  ["togeojson/missing_hr.gpx", "1.1"],
  ["togeojson/multitrackgpx.gpx", "1.1"],
  ["togeojson/opencpn.gpx", "1.1"],
  ["togeojson/run.gpx", "1.1"],
  ["togeojson/strava.gpx", "1.1"],
  ["togeojson/style.gpx", "1.1"],
  ["togeojson/zero_elevation.gpx", "1.0"],
];

/**
 * Files that are not valid GPX, with the error of reading each with the
 * strict read options. The default read options read them.
 */
export const SLOPPY_THIRD_PARTY_FILES: readonly (readonly [string, RegExp])[] = [
  ["gpxpy/cerknicko-jezero-no-creator.gpx", /creator: missing required value/],
  ["gpxpy/unicode_with_bom.gpx", /expected root/],
  ["togeojson/Friday-Evening-Run.gpx", /expected at most one <extensions>, found 2/],
  ["togeojson/empty_ele.gpx", /ele: expected a number, got ""/],
  ["togeojson/wpt.gpx", /expected root/],
];

/** Files with points that have no position, with how many. Only `errors: "report"` reads them. */
export const BROKEN_THIRD_PARTY_FILES: readonly (readonly [string, number])[] = [
  ["togeojson/bad.gpx", 5],
  ["togeojson/gpx_missing_values.gpx", 1],
];

/** The text of a third-party file. */
export function thirdPartyFile(path: string): string {
  return readFileSync(new URL(`./third-party/${path}`, import.meta.url), "utf8");
}
