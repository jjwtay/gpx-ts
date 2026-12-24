import Gpx from "gpx-parser-builder";

const listOf = (value) => (value === undefined || value === null ? [] : [value].flat());

export function parse(xml) {
  const file = Gpx.parse(xml);
  if (!file) {
    throw new Error("gave null");
  }
  return file;
}
export const write = (file) => file.toString();
export const count = ({ wpt, rte, trk }) =>
  listOf(wpt).length +
  listOf(rte).flatMap(({ rtept }) => listOf(rtept)).length +
  listOf(trk)
    .flatMap(({ trkseg }) => listOf(trkseg))
    .flatMap(({ trkpt }) => listOf(trkpt)).length;
