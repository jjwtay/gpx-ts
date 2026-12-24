/** What the libraries are given to read. */
import { globSync, readFileSync } from "node:fs";
import path from "node:path";

const FIXTURES = path.join(import.meta.dirname, "../../../../packages/parser/tests/fixtures");
/** Points without a position: files that no library can read as a whole. */
const BROKEN = new Set(["bad.gpx", "gpx_missing_values.gpx"]);

/** The files of the parser's tests, with the number of points that each has. */
export function fixtures() {
  return globSync("**/*.gpx", { cwd: FIXTURES })
    .toSorted()
    .map((file) => {
      const name = path.basename(file);
      // As `File.text()` gives it, without a byte order mark.
      const xml = readFileSync(path.join(FIXTURES, file), "utf8").replace(/^\uFEFF/, "");
      const points = xml.match(/<(?:\w+:)?(?:wpt|rtept|trkpt)[\s>]/g)?.length ?? 0;
      return { name, xml, points, isBroken: BROKEN.has(name) };
    });
}

const point = (lat) =>
  `<trkpt lat="${lat}" lon="1"><ele>1</ele><time>2024-01-01T00:00:0${lat}Z</time></trkpt>`;
const POINTS = point(1) + point(2);
const track = (points, attributes = 'xmlns="http://www.topografix.com/GPX/1/1"') =>
  `<gpx ${attributes} version="1.1" creator="t"><trk><trkseg>${points}</trkseg></trk></gpx>`;

/** Small documents with something unusual, all of them with two good points if any. */
export const UNUSUAL = {
  "no namespace": track(POINTS, ""),
  "https namespace": track(POINTS, 'xmlns="https://www.topografix.com/GPX/1/1"'),
  "elements with a prefix": track(POINTS)
    .replaceAll(/<(\/?)/g, "<$1g:")
    .replace("xmlns=", "xmlns:g="),
  "an elevation that is no number": track(POINTS.replace("1</ele>", "high</ele>")),
  "a third point without lon": track(`${POINTS}<trkpt lat="3"/>`),
  "a file that is cut off": track(POINTS).slice(0, -20),
  KML: "<kml><Document/></kml>",
  "not XML": "hello",
};

/** A track with heart rates, for the speed. */
export function longTrack(length) {
  const points = Array.from(
    { length },
    (_, index) =>
      `<trkpt lat="${(47 + index / 1e5).toFixed(7)}" lon="${(8 + index / 1e5).toFixed(7)}">` +
      `<ele>${(400 + (index % 50)).toFixed(1)}</ele>` +
      `<time>${new Date(1.7e12 + index * 1000).toISOString()}</time>` +
      `<extensions><gpxtpx:TrackPointExtension><gpxtpx:atemp>20</gpxtpx:atemp>` +
      `<gpxtpx:hr>${120 + (index % 40)}</gpxtpx:hr><gpxtpx:cad>80</gpxtpx:cad>` +
      `</gpxtpx:TrackPointExtension></extensions></trkpt>`,
  );
  const extension = "http://www.garmin.com/xmlschemas/TrackPointExtension/v1";
  return track(
    points.join(""),
    `xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="${extension}"`,
  );
}
