if (typeof Temporal === "undefined") {
  await import("temporal-polyfill/global");
}
const { gpxToGeometries, parseGpx, printGpx } = await import("@ac-kit/format-gpx");

export const parse = (xml) => parseGpx(xml, { mode: "lenient" }).document;
export const write = (document) => printGpx(document);
export const geojson = (document) => gpxToGeometries(document);
export const count = ({ waypoints, routes, tracks }) =>
  waypoints.length +
  [...routes, ...tracks.flatMap(({ segments }) => segments)].flatMap(({ points }) => points).length;
