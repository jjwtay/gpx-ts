/** Shared public types of @gpx-ts/extensions. */
import type { XmlNode, XmlReadReport } from "@xmlez/adapter";

/**
 * What has the extensions of an element as XML nodes: the `extensions` of a
 * GPX 1.1 element, such as `point.extensions`, or a GPX 1.0 element itself.
 */
export interface ExtensionHolder {
  readonly content?: readonly XmlNode[];
}

/** An extension element to write: `kind` can be left out. */
export type ExtensionValue<Extension extends { readonly kind: string }> = Omit<Extension, "kind"> &
  Partial<Pick<Extension, "kind">>;

/**
 * How an extension with errors is read. An element without a value that
 * needs one, such as `<hr/>`, is always read as if it were not there.
 */
export interface ReadExtensionOptions {
  /**
   * What happens with a value that does not fit, such as `<hr>high</hr>`.
   * `"throw"` throws an `XmlDataError` of `@xmlez/adapter`. `"report"` leaves it out, calls
   * `onReport` and reads on.
   *
   * @defaultValue `"throw"`
   */
  readonly errors?: "throw" | "report";
  /**
   * Is called for all that the extension has and the result does not, such as
   * an element that its schema does not have. `errors: "report"` needs it.
   *
   * @defaultValue None: such content is left out without a sign.
   */
  readonly onReport?: (report: XmlReadReport) => void;
}

/** The point that {@link sensorsOf} reads: a track point, route point or waypoint of either GPX version. */
export interface SensorPoint extends ExtensionHolder {
  /** The extensions of a GPX 1.1 point. */
  readonly extensions?: ExtensionHolder;
  /** The speed of a GPX 1.0 track point. */
  readonly speed?: number;
  /** The course of a GPX 1.0 track point. */
  readonly course?: number;
}

/** What the sensors of a device measured at a point. Only what the point has is there. */
export interface Sensors {
  /** In beats per minute. */
  readonly heartRate?: number;
  /** In revolutions per minute, of a crank or of a leg. */
  readonly cadence?: number;
  /** In watts. */
  readonly power?: number;
  /** Of the air, in degrees Celsius. */
  readonly temperature?: number;
  /** Of the water, in degrees Celsius. */
  readonly waterTemperature?: number;
  /** Below the surface of the water, in meters. */
  readonly depth?: number;
  /** In meters per second. */
  readonly speed?: number;
  /** The direction of travel, in degrees clockwise from true north. */
  readonly course?: number;
}
