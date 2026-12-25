import { parse as parseActivity } from "@alosha/stride";

export const parse = (xml) => parseActivity(xml, { format: "gpx" });
export const count = ({ points }) => points.length;
