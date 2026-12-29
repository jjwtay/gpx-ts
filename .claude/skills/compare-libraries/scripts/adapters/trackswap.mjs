import * as module from "trackswap";

const TrackSwap = module.default?.default ?? module.default;
const trackSwap = new TrackSwap();
const LISTS = new Set(["records", "points"]);

/** The lengths of every list of points in the activity, wherever it is. */
function pointsIn(value) {
  if (typeof value !== "object" || value === null) {
    return 0;
  }
  return Object.entries(value).reduce(
    (sum, [name, entry]) =>
      sum + (LISTS.has(name) && Array.isArray(entry) ? entry.length : pointsIn(entry)),
    0,
  );
}

/** Without `sanitizeTimestamps: false` it leaves out the points that have no time. */
const OPTIONS = { format: "gpx", sanitizeTimestamps: false };

export const parse = (xml) => trackSwap.decodeActivity(Buffer.from(xml), OPTIONS);
export async function write(activity) {
  const written = await trackSwap.encodeActivity(activity, { format: "gpx" });
  return typeof written === "string" ? written : Buffer.from(written).toString();
}
export const count = pointsIn;
