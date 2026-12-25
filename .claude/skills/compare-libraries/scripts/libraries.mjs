/**
 * The libraries that are compared. Each has an adapter in `adapters/<id>.mjs`, which is what
 * runs it. The first package is the library, and the others are what it needs in Node.js.
 * `label` is its name in the report, when that is not the name of the package.
 * `read` and `write` are entry points for the size in a browser: reading, and both.
 */
const OURS = [
  'import { parseGpx, buildGpx } from "@gpx-ts/parser";',
  'import { domParserAdapter as a } from "@xmlez/adapter-domparser";',
].join("\n");

export const LIBRARIES = [
  {
    id: "gpx-ts",
    packages: [
      "@gpx-ts/parser",
      "@gpx-ts/geojson",
      "@xmlez/adapter-fast-xml-parser",
      "@xmlez/adapter-domparser",
    ],
    read: `${OURS} globalThis.x = (xml) => parseGpx(xml, a);`,
    write: `${OURS} globalThis.x = [(xml) => parseGpx(xml, a), (d) => buildGpx(d, a)];`,
  },
  {
    id: "gpx-ts-sax",
    label: "@gpx-ts/parser with sax",
    packages: ["@gpx-ts/parser", "@gpx-ts/geojson", "@xmlez/adapter-sax"],
    note: "gpx-ts with saxAdapter, which its README suggests for large files in Node.js",
  },
  {
    id: "togeojson",
    packages: ["@tmcw/togeojson", "@xmldom/xmldom"],
    note: "gives GeoJSON, which has no line of one point",
    read: 'import { gpx } from "@tmcw/togeojson"; globalThis.x = gpx;',
  },
  {
    id: "gpxjs",
    packages: ["@we-gold/gpxjs", "xmldom-qsa"],
    read: 'import { parseGPX } from "@we-gold/gpxjs"; globalThis.x = parseGPX;',
    write:
      'import { parseGPX, stringifyGPX } from "@we-gold/gpxjs"; globalThis.x = [parseGPX, stringifyGPX];',
  },
  {
    id: "format-gpx",
    packages: ["@ac-kit/format-gpx", "temporal-polyfill"],
    note: "read in its lenient mode",
    read: 'import { parseGpx } from "@ac-kit/format-gpx"; globalThis.x = parseGpx;',
    write:
      'import { parseGpx, printGpx } from "@ac-kit/format-gpx"; globalThis.x = [parseGpx, printGpx];',
  },
  {
    id: "gpx-parser-builder",
    packages: ["gpx-parser-builder"],
    write: 'import G from "gpx-parser-builder"; globalThis.x = G;',
  },
  {
    id: "gpxparser",
    packages: ["gpxparser"],
    read: 'import P from "gpxparser"; globalThis.x = P;',
  },
  {
    id: "trackswap",
    packages: ["trackswap"],
    note: "a model of activities, not of GPX",
    write: 'import T from "trackswap"; globalThis.x = T;',
  },
  {
    id: "sports-lib",
    packages: ["@sports-alliance/sports-lib", "@xmldom/xmldom"],
    note: "activities only: no files with just routes or waypoints. AGPL",
    read: 'import { SportsLib } from "@sports-alliance/sports-lib"; globalThis.x = SportsLib;',
  },
  {
    id: "loaders-gl",
    packages: ["@loaders.gl/geospatial", "@loaders.gl/core"],
    note: "gives GeoJSON, which has no line of one point",
    read: [
      'import { parse } from "@loaders.gl/core";',
      'import { GPXLoader } from "@loaders.gl/geospatial/gpx/bundled";',
      'globalThis.x = (xml) => parse(xml, GPXLoader, { gpx: { shape: "geojson-table" } });',
    ].join("\n"),
  },
  {
    id: "topokit",
    packages: ["topokit"],
    note: "writes one track, without routes, waypoints or extensions",
    read: 'import { parseGpx } from "topokit/formats"; globalThis.x = parseGpx;',
    write: 'import { parseGpx, toGpx } from "topokit/formats"; globalThis.x = [parseGpx, toGpx];',
  },
  {
    id: "stride",
    packages: ["@alosha/stride"],
    note: "activities only: reads the points of tracks, not routes or waypoints",
    read: 'import { parse } from "@alosha/stride"; globalThis.x = parse;',
  },
  {
    id: "brain-geo",
    packages: ["@schlessera/brain-geo"],
    note: "coordinates, elevation and time only: writes routes as tracks, without waypoints",
    read: 'import { parseImportedTrack } from "@schlessera/brain-geo"; globalThis.x = parseImportedTrack;',
    write:
      'import { parseImportedTrack, writeGpx } from "@schlessera/brain-geo"; globalThis.x = [parseImportedTrack, writeGpx];',
  },
];

/** Found before and left out on purpose, so that `find.mjs` does not bring them up again. */
export const NOT_COMPARED = {
  "gpx-builder": "writes only",
  togpx: "GeoJSON to GPX only",
  "@tripheroics/togpx": "a fork of togpx",
  "@dwayneparton/geojson-to-gpx": "GeoJSON to GPX only",
  "@mapbox/togeojson": "replaced by @tmcw/togeojson",
  "@mapbox/leaflet-omnivore": "a map plugin",
  "leaflet-gpx": "a map plugin",
  "@types/leaflet-gpx": "types of a map plugin",
  "leaflet-plugins": "a map plugin",
  "@raruto/leaflet-elevation": "a map plugin",
  "leaflet-better-filelayer": "a map plugin",
  "leaflet-filelayer": "a map plugin",
  "gps-to-gpx": "writes only, last released in 2020",
  "gpx-parse": "last released in 2016",
  "quantified-self-lib": "an old name of sports-lib",
  "@thomaschampagne/sports-lib": "a fork of sports-lib",
  "gpx-parser-ts": "last released in 2023",
  "@tripheroics/gpx-parse": "a fork of gpx-parse",
  "extract-gpx-data-delf01": "a command-line tool that reads a folder of files",
  "gps-util": "last released in 2016",
  stoplight: "finds stops in a track, last released in 2016",
  "gpx-stabilizer": "removes noise from recordings",
  "@rousen/gpxparser": "a wrapper of @tmcw/togeojson",
  "gis-read": "a converter of many formats, reads GPX with @tmcw/togeojson",
  "@file-viewer/renderer-geo": "a viewer, reads GPX with @tmcw/togeojson",
  "@geoleaf-plugins/file-import": "a map plugin, reads GPX with @tmcw/togeojson",
  fastgeotoolkit: "makes heatmaps of tracks",
  geopbf: "a container format that can import GPX",
  "guitarpro-parser": "another format that is called .gpx",
};
