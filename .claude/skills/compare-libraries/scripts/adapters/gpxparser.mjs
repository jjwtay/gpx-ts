import GpxParser from "gpxparser";

export function parse(xml) {
  const file = new GpxParser();
  file.parse(xml);
  return file;
}
export const geojson = (file) => file.toGeoJSON();
export const count = ({ waypoints, routes, tracks }) =>
  waypoints.length + [...routes, ...tracks].flatMap(({ points }) => points).length;
