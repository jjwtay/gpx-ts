/** The style of a line: TopoGrafix's gpx_style in GPX, and `stroke` and so on in GeoJSON. */
import { readLine, withLine } from "@gpx-ts/extensions/topografix-style";
import type { ExtensionsType } from "@gpx-ts/gpx11";

import type { GpxProperties } from "../types.js";
import { defined } from "./defined.js";
import type { PropertyReader } from "./property-reader.js";
import type { Report } from "./report.js";

const PIXELS_PER_INCH = 96;
const MILLIMETERS_PER_INCH = 25.4;

type StyleProperties = Pick<GpxProperties, "stroke" | "stroke-opacity" | "stroke-width">;

/** The style in the extensions of the track or route at `path`. */
export function strokeOf(
  extensions: ExtensionsType | undefined,
  path: string,
  report: Report,
): StyleProperties {
  const line = readLine(extensions, {
    errors: "report",
    onReport: ({ message }) => report(`${path}/extensions`, message),
  });
  if (line === undefined) {
    return {};
  }
  const { color, opacity, width } = line;
  return defined({
    stroke: color === undefined ? undefined : `#${color}`,
    "stroke-opacity": opacity,
    "stroke-width":
      width === undefined ? undefined : (width * PIXELS_PER_INCH) / MILLIMETERS_PER_INCH,
  });
}

/** The extensions that have the style among the properties that `read` reads. */
export function lineExtensions(read: PropertyReader): ExtensionsType | undefined {
  const color = read.matching("stroke", /^#([\da-f]{6})$/i, "a color as #rrggbb");
  const pixels = read.number("stroke-width");
  const line = defined({
    color,
    opacity: read.number("stroke-opacity"),
    // Rounded, so that a width of 0.1 mm is that again after a conversion and back.
    width:
      pixels === undefined
        ? undefined
        : Number(((pixels * MILLIMETERS_PER_INCH) / PIXELS_PER_INCH).toFixed(6)),
  });
  return Object.keys(line).length === 0 ? undefined : withLine(undefined, line);
}
