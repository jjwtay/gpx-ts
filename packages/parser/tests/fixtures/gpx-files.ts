/** The GPX files of `gpx/`, which have every element of their version, and foreign ones. */
import { readFileSync } from "node:fs";

function gpxFile(name: string): string {
  return readFileSync(new URL(`gpx/${name}`, import.meta.url), "utf8");
}

export const GPX_10: string = gpxFile("gpx10.gpx");
export const GPX_11: string = gpxFile("gpx11.gpx");
