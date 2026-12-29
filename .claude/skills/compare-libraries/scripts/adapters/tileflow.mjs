import { readGpx } from "@tileflow/elevation/profile";

export const parse = readGpx;
/** The tracks and routes together, as one GeoJSON MultiLineString. */
export const count = ({ line }) => line.coordinates.flat().length;
