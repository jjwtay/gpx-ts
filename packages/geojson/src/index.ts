/** Public API of @gpx-ts/geojson. Re-exports only. */
export { fromGeoJson } from "./internal/from-geojson.js";
export { toGeoJson } from "./internal/to-geojson.js";
export type {
  CoordinateProperties,
  CoordinateValues,
  FromGeoJsonOptions,
  GeoJsonInput,
  GeoJsonReport,
  GpxLink,
  GpxProperties,
  ToGeoJsonOptions,
} from "./types.js";
