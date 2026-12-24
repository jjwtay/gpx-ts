/** Shared public types of @gpx-ts/parser. */
import type { Gpx as Gpx10 } from "@gpx-ts/gpx10";
import type { Gpx as Gpx11 } from "@gpx-ts/gpx11";
import type { XmlDataError } from "@xmlez/adapter";

/**
 * The GPX versions a document is read as: `"1.0"` is typed by
 * `@gpx-ts/gpx10`, and `"1.1"` by `@gpx-ts/gpx11`.
 */
export type GpxVersion = "1.0" | "1.1";

/** A GPX 1.0 document. */
export interface Gpx10Document {
  readonly version: "1.0";
  /** The `<gpx>` root element. */
  readonly gpx: Gpx10;
}

/** A GPX 1.1 document. */
export interface Gpx11Document {
  readonly version: "1.1";
  /** The `<gpx>` root element. */
  readonly gpx: Gpx11;
}

/**
 * A parsed GPX document with the version it was read as. Compare
 * `version` to narrow `gpx` to the types of that version.
 *
 * @example
 * ```ts
 * function nameOf(document: GpxDocument): string | undefined {
 *   return document.version === "1.1"
 *     ? document.gpx.metadata?.name // typed by @gpx-ts/gpx11
 *     : document.gpx.name; // typed by @gpx-ts/gpx10
 * }
 * ```
 */
export type GpxDocument = Gpx10Document | Gpx11Document;

/**
 * How a document that is not valid GPX is read. Real files often differ from
 * the schema in a few small ways, and without these options one such
 * difference makes the whole document unreadable.
 *
 * {@link parseGpx} reads with {@link defaultReadOptions} unless it is given
 * others in {@link ParseGpxOptions.read}; {@link strictReadOptions} forgives
 * nothing. What is not forgiven is left out, or throws: see
 * {@link ParseGpxOptions.errors}. Where an option here says that something is
 * an error, that decides what happens. The options change what is read, not what is written.
 *
 * @example
 * The defaults with one of them changed:
 * ```ts
 * import { defaultReadOptions, parseGpx } from "@gpx-ts/parser";
 *
 * const document = parseGpx(xml, adapter, {
 *   read: { ...defaultReadOptions, emptyScalars: "error" },
 * });
 * ```
 */
export interface GpxReadOptions {
  /**
   * What happens with a `<gpx>` root element that does not have all that it
   * needs. With `"exact"` it is an error. `"infer"` fills it in:
   *
   * - In a document without a namespace, elements are read as those of the
   *   version that the `version` attribute says, or else of GPX 1.1.
   * - A `version` that is missing, or is not that of the namespace, is read as
   *   the version of the namespace.
   * - A missing `creator` is read as `""`.
   *
   * {@link ParseGpxOptions.onReport} is told about the attributes, with the
   * reason `"defaultUsed"`.
   *
   * @defaultValue `"exact"`
   */
  readonly root?: "exact" | "infer";
  /**
   * Namespaces read as another one: a name in a namespace that is a key is
   * read as the same name in the namespace that is its value.
   *
   * The key `""` is a name in no namespace. A value of `""` is not allowed:
   * parsing then throws a `TypeError`. Aliases are not chained. What is in
   * extensions keeps the namespaces the document declared.
   *
   * @defaultValue `{}`: no namespace is read as another one.
   */
  readonly namespaceAliases?: Readonly<Record<string, string>>;
  /**
   * What an element or attribute that takes a number or one of a list of
   * words is read as when it has no value, such as `<ele/>`. With
   * `"error"` it is an error. `"absent"` reads it as if it were not in the document. Elements
   * that take text, such as `<name/>`, are read as `""` with either.
   *
   * @defaultValue `"error"`
   */
  readonly emptyScalars?: "error" | "absent";
  /**
   * What happens with an element that has more than one `<extensions>`, where
   * GPX allows one. With `"error"` it is an error. `"merge"` reads them as one that has the
   * content of all. Exports of Apple Watch workouts have an `<extensions>` for
   * each extension.
   *
   * @defaultValue `"error"`
   */
  readonly repeatedExtensions?: "error" | "merge";
}

/**
 * Something that a GPX document has and the parsed document does not, or that
 * is wrong with it, as {@link ParseGpxOptions.onReport} gets it.
 */
export interface GpxReadReport {
  /**
   * Why there is a report:
   *
   * - `"unknownElement"`, `"unknownAttribute"`, `"unknownText"`: GPX does not
   *   have it, or not in this place. There is one report for an element, and
   *   none for what is in it.
   * - `"emptyValue"`: it has no value, and `emptyScalars` is `"absent"`.
   * - `"defaultUsed"`: the root element misses it, or has it wrong, and `root`
   *   is `"infer"`.
   *
   * With `errors: "report"` also:
   *
   * - `"invalid"`: it cannot be read, or misses something that it needs.
   * - `"tooMany"`: GPX allows one, and one before it was read.
   *
   * Later versions can add reasons, so handle one that you do not know as well.
   */
  readonly reason:
    | "unknownElement"
    | "unknownAttribute"
    | "unknownText"
    | "emptyValue"
    | "notPreferred"
    | "invalid"
    | "tooMany"
    | "defaultUsed"
    | (string & {});
  /**
   * Where it is: `/gpx/metadata/time` for an element and `/gpx/@creator` for
   * an attribute, with an index such as `/gpx/wpt[1]` for those that repeat.
   */
  readonly path: string;
  /**
   * The name of the element or attribute, as `{namespace}name`, or as it is
   * written when the document does not declare its prefix. Text has none.
   */
  readonly name?: string;
  /** What happened, for people: `expected a number, got "high"`. */
  readonly message: string;
  /** The error that was not thrown, with `errors: "report"`. */
  readonly error?: XmlDataError;
}

/** The options of {@link parseGpx}. */
export interface ParseGpxOptions {
  /**
   * How a document that is not valid GPX is read. Options given here are used
   * in place of the defaults and not merged with them: spread
   * {@link defaultReadOptions} to change one of them.
   *
   * @defaultValue {@link defaultReadOptions}
   */
  readonly read?: GpxReadOptions;
  /**
   * What happens with content that does not fit the types and that `read` does
   * not forgive. `"report"` leaves it out, tells `onReport` and reads on.
   * Without `onReport` nothing tells that something was left out. `"throw"`
   * throws an `XmlDataError` at the first error, and the whole document is lost.
   *
   * With `"report"`:
   *
   * - A value that cannot be read is left out, and so is an object without
   *   something that it needs, such as a `<trkpt>` without a `lon`.
   * - Where GPX allows one element and there are more, the first that can be
   *   read is kept.
   *
   * A document that is not XML, or not a `<gpx>` element, throws with either.
   *
   * @defaultValue `"report"`
   */
  readonly errors?: "throw" | "report";
  /**
   * Is called for all that the document has and the result does not, such as
   * an element that GPX does not have, or a value that cannot be read. It does
   * not change what is read, and an error that it throws stops the parsing. The
   * reports are not in the order of the document.
   *
   * @defaultValue None: such content is left out without a sign.
   */
  readonly onReport?: (report: GpxReadReport) => void;
}

/** Options of {@link buildGpx}: how the XML is written. The GPX it contains is the same with each. */
export interface BuildGpxOptions {
  /**
   * The prefix of the GPX elements. With `""` they have none, as in
   * `<trkpt>`; with `"gpx"` they are written as `<gpx:trkpt>`. Both are the
   * same GPX, but some programs only find elements without a prefix.
   *
   * Building throws a `TypeError` when the prefix is not a valid name, or is
   * reserved, such as `"xsi"`.
   *
   * @defaultValue `""`
   */
  readonly prefix?: string;
}

/** Something of a GPX 1.0 document that GPX 1.1 has no place for, as {@link ToGpx11Options.onReport} gets it. */
export interface ConversionReport {
  /** Where it is in the GPX 1.0 document, such as `/gpx/wpt[0]/urlname`. */
  readonly path: string;
  /** Why it was left out, for people. */
  readonly message: string;
}

/** Options of {@link toGpx11}. */
export interface ToGpx11Options {
  /**
   * Is called for each value that is left out. An error that it throws stops
   * the conversion.
   *
   * @defaultValue None: such values are left out without a sign.
   */
  readonly onReport?: (report: ConversionReport) => void;
}
