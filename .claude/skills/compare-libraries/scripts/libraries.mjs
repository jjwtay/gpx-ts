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
    note: "with fastXmlParserAdapter, for Node.js 20 and files that are not well-formed",
    read: `${OURS} globalThis.x = (xml) => parseGpx(xml, a);`,
    write: `${OURS} globalThis.x = [(xml) => parseGpx(xml, a), (d) => buildGpx(d, a)];`,
  },
  {
    id: "gpx-ts-sax",
    label: "@gpx-ts/parser with sax",
    packages: ["@gpx-ts/parser", "@gpx-ts/geojson", "@xmlez/adapter-sax"],
    note: "gpx-ts with saxAdapter, which its README suggests for Node.js",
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
  {
    id: "tileflow",
    packages: ["@tileflow/elevation"],
    note: "coordinates and elevation of tracks and routes only, no line of one point",
    read: 'import { readGpx } from "@tileflow/elevation/profile"; globalThis.x = readGpx;',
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
  ggencoder: "encodes and decodes AIS and NMEA",
  gpsdtracking: "a tracking server",
  ggserver: "a tracking server",
  "drone-path-core": "writes only, from drone recordings",
  "drone-path": "an application for drone recordings",
  "drone-path-engine": "draws maps of drone recordings",
  "drone-path-archive": "scans drone recordings",
  routewasm: "a route planner, writes only its own routes",
  "garminconnect-js": "a client of Garmin Connect, which reads the GPX itself",
  "ts-health": "health data, writes GPX only",
  "tcx-builder": "writes TCX",
  "flight-exchange": "another format, which can include GPX files as they are",
  verrazzano: "converts files with GDAL, last released in 2022",
  "neat-poi-export": "exports places from MongoDB, last released in 2017",
  carthorse: "builds trail databases",
  "zwift-tracks-dl": "a downloader of Zwift routes",
  "document-svg": "a viewer of documents",
  terrastamp: "stamps photos with a position",
  "piste-poster": "an application that draws posters",
  "@trailstash/ultra": "a map application, reads GPX with @tmcw/togeojson",
  "maplibre-gl-vector-text-protocol": "a map plugin, reads GPX with @tmcw/togeojson",
  "@geoleaf/core": "a map application",
  "@superrouteca/smap-react": "map components",
  "react-route-profile": "a map component",
  "react-mapy": "map components",
  "@tomvondracek/route-map": "a map component, reads GPX for its own maps",
  "leaflet.elevation": "a map plugin",
  "signalk-github-pages": "a plugin of Signal K",
  "signalk-daily-gpx-plugin": "a plugin of Signal K",
};
