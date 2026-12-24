import { toGeoJson } from "@gpx-ts/geojson";
import { buildGpx, parseGpx } from "@gpx-ts/parser";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";

export const parse = (xml) => parseGpx(xml, adapter);
export const write = (document) => buildGpx(document, adapter);
export const geojson = (document) => toGeoJson(document);
export const count = ({ gpx }) =>
  (gpx.wpt ?? []).length +
  (gpx.rte ?? []).flatMap(({ rtept }) => rtept ?? []).length +
  (gpx.trk ?? []).flatMap(({ trkseg }) => trkseg ?? []).flatMap(({ trkpt }) => trkpt ?? []).length;
