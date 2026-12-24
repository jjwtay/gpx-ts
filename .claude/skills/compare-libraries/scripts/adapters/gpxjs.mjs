import { parseGPXWithCustomParser, stringifyGPX } from "@we-gold/gpxjs";
import xmldom from "xmldom-qsa";

const ignore = () => {};
const errorHandler = { warning: ignore, error: ignore, fatalError: ignore };
const parseXml = (text) => new xmldom.DOMParser({ errorHandler }).parseFromString(text, "text/xml");

function resultOf([result, error]) {
  if (error) {
    throw error;
  }
  return result;
}

export const parse = (xml) => resultOf(parseGPXWithCustomParser(xml, parseXml));
export const write = (file) => resultOf(stringifyGPX(file, new xmldom.XMLSerializer()));
export const geojson = (file) => file.toGeoJSON();
export const count = ({ waypoints, routes, tracks }) =>
  waypoints.length + [...routes, ...tracks].flatMap(({ points }) => points).length;
