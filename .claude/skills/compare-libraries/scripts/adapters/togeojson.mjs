import { gpx } from "@tmcw/togeojson";
import { DOMParser } from "@xmldom/xmldom";

const parser = new DOMParser({ onError: () => {} });
const DEPTH = { Point: 0, LineString: 1, MultiLineString: 2 };

export const parse = (xml) => gpx(parser.parseFromString(xml, "text/xml"));
export const count = ({ features }) =>
  features.reduce((sum, { geometry }) => {
    const depth = geometry === null ? undefined : DEPTH[geometry.type];
    return (
      sum +
      (depth === undefined ? 0 : depth === 0 ? 1 : geometry.coordinates.flat(depth - 1).length)
    );
  }, 0);
