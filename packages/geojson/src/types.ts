/** Public types of @gpx-ts/geojson. */
import type { FixType, MetadataType } from "@gpx-ts/gpx11";
import type { Feature, FeatureCollection, Geometry } from "geojson";

/** A link of a feature. */
export interface GpxLink {
  readonly href: string;
  readonly text?: string;
  /** The media type of what it links to, such as `image/jpeg`. */
  readonly type?: string;
}

/**
 * A value for each position of a line, with `null` where a point has none. For
 * a `MultiLineString`, there is such a list for each of its lines.
 */
export type CoordinateValues<Value> =
  | readonly (Value | null)[]
  | readonly (readonly (Value | null)[])[];

/** The values of the points of a line. Only those that some point has are there. */
export interface CoordinateProperties {
  /** The time of each point, as in the GPX. */
  readonly times?: CoordinateValues<string>;
  /** Heart rates, in beats per minute. */
  readonly heart?: CoordinateValues<number>;
  /** Cadences, in revolutions per minute. */
  readonly cads?: CoordinateValues<number>;
  /** Temperatures of the air, in degrees Celsius. */
  readonly atemps?: CoordinateValues<number>;
  /** Temperatures of the water, in degrees Celsius. */
  readonly wtemps?: CoordinateValues<number>;
  /** Depths below the surface of the water, in meters. */
  readonly depths?: CoordinateValues<number>;
  /** Speeds, in meters per second. */
  readonly speeds?: CoordinateValues<number>;
  /** Directions of travel, in degrees clockwise from true north. */
  readonly courses?: CoordinateValues<number>;
  /** Power, in watts. */
  readonly powers?: CoordinateValues<number>;
}

/**
 * The properties of a GeoJSON feature that was made from GPX. Only those that
 * the GPX has are there. Those that `@tmcw/togeojson` has too have the same
 * names.
 */
export interface GpxProperties {
  /** Whether a line was a track or a route. A point has none. */
  readonly _gpxType?: "trk" | "rte";
  readonly name?: string;
  readonly cmt?: string;
  readonly desc?: string;
  readonly src?: string;
  readonly type?: string;
  readonly links?: readonly GpxLink[];
  /** The number of a track or route. */
  readonly number?: number;

  /** The color of a line, as `#rrggbb`. */
  readonly stroke?: string;
  /** The opacity of a line, from 0 to 1. */
  readonly "stroke-opacity"?: number;
  /** The width of a line in pixels, of which there are 96 in an inch. */
  readonly "stroke-width"?: number;
  /** The values of the points of a line. */
  readonly coordinateProperties?: CoordinateProperties;

  /** The time of a waypoint. */
  readonly time?: string;
  /** The name of the symbol of a waypoint. */
  readonly sym?: string;
  readonly magvar?: number;
  readonly geoidheight?: number;
  readonly fix?: FixType;
  readonly sat?: number;
  readonly hdop?: number;
  readonly vdop?: number;
  readonly pdop?: number;
  readonly ageofdgpsdata?: number;
  readonly dgpsid?: number;
  /** The heart rate at a waypoint; this and the next are as in {@link CoordinateProperties}. */
  readonly heart?: number;
  readonly cad?: number;
  readonly atemp?: number;
  readonly wtemp?: number;
  readonly depth?: number;
  readonly speed?: number;
  readonly course?: number;
  readonly power?: number;
}

/** Something that has no place in the result and is left out, as `onReport` gets it. */
export interface GeoJsonReport {
  /**
   * Where it is in the input: `/gpx/trk[0]/trkseg[1]` in GPX, and
   * `features[0].properties.color` in GeoJSON.
   */
  readonly path: string;
  /** Why it was left out, for people. */
  readonly message: string;
}

/** Options of {@link toGeoJson}. */
export interface ToGeoJsonOptions {
  /**
   * Is called for each thing that is left out because GeoJSON cannot have it.
   * An error that it throws stops the conversion.
   *
   * @defaultValue None: such things are left out without a sign.
   */
  readonly onReport?: (report: GeoJsonReport) => void;
}

/** The GeoJSON that {@link fromGeoJson} converts: a geometry, a feature or a collection of features. */
export type GeoJsonInput =
  | Geometry
  | Feature<Geometry | null, object | null>
  | FeatureCollection<Geometry | null, object | null>;

/** Options of {@link fromGeoJson}. */
export interface FromGeoJsonOptions {
  /**
   * The program that makes the GPX.
   *
   * @defaultValue `"@gpx-ts/geojson"`
   */
  readonly creator?: string;
  /**
   * The name, author, time and so on of the file, for which GeoJSON has no place.
   *
   * @defaultValue None.
   */
  readonly metadata?: MetadataType;
  /**
   * Is called for each geometry, position, property or `id` that is left out. An
   * error that it throws stops the conversion.
   *
   * @defaultValue None: such things are left out without a sign.
   */
  readonly onReport?: (report: GeoJsonReport) => void;
}
