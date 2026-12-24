/** Lists the npm packages about GPX that are not compared yet, the most downloaded first. */
import { LIBRARIES, NOT_COMPARED } from "./libraries.mjs";

const QUERIES = [
  "gpx",
  "gpx parser",
  "gpx typescript",
  "gpx geojson",
  "gpx builder",
  "gpx writer",
  "keywords:gpx",
  "garmin trackpoint extension",
];
const MIN_DOWNLOADS = 100;

const known = new Set([
  ...LIBRARIES.flatMap(({ packages }) => packages),
  ...Object.keys(NOT_COMPARED),
]);
const results = await Promise.all(
  QUERIES.map(async (query) => {
    const url = `https://registry.npmjs.org/-/v1/search?size=100&text=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${url}: ${response.status}`);
    }
    return (await response.json()).objects;
  }),
);
const found = new Map(
  results
    .flat()
    .filter(({ package: { name, description = "", keywords = [] } }) =>
      /gpx/i.test([name, description, ...keywords].join(" ")),
    )
    .map((entry) => [entry.package.name, entry]),
);
for (const { package: entry, downloads } of [...found.values()].toSorted(
  (a, b) => (b.downloads?.weekly ?? 0) - (a.downloads?.weekly ?? 0),
)) {
  const weekly = downloads?.weekly ?? 0;
  const isOurs = entry.name.startsWith("@gpx-ts/");
  if (!known.has(entry.name) && !isOurs && weekly >= MIN_DOWNLOADS) {
    const text = (entry.description ?? "").slice(0, 110);
    console.log(`${weekly}\t${entry.name} ${entry.version} (${entry.date.slice(0, 10)}) ${text}`);
  }
}
