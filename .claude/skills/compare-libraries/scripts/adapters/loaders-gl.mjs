import { parse as load } from "@loaders.gl/core";
import { GPXLoader } from "@loaders.gl/geospatial/gpx/bundled";

const DEPTH = { Point: 0, LineString: 1, MultiLineString: 2 };

export const parse = (xml) => load(xml, GPXLoader, { gpx: { shape: "geojson-table" } });
export const count = ({ features }) =>
  features.reduce((sum, { geometry }) => {
    const depth = DEPTH[geometry.type];
    return sum + (depth === 0 ? 1 : geometry.coordinates.flat(depth - 1).length);
  }, 0);
