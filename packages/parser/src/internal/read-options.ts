import type { GpxReadOptions } from "../types.js";
import { GPX_NAMESPACES } from "./namespace.js";

/**
 * How {@link parseGpx} reads a document unless told otherwise: forgiving the
 * ways real files differ from the schema.
 *
 * - **The root element.** A `<gpx>` element without a namespace, without a
 *   `version` or with a wrong one, or without a `creator` is read all the
 *   same; see {@link GpxReadOptions.root}.
 * - **Namespaces with `https`.** `https://www.topografix.com/GPX/1/1` is read
 *   as `http://www.topografix.com/GPX/1/1`, and that of GPX 1.0 likewise.
 * - **Empty values.** An element that takes a number or one of a list of
 *   words and has no value, such as `<ele/>`, is left out.
 * - **Repeated extensions.** More than one `<extensions>` in an element, where
 *   GPX 1.1 allows one, are read as one.
 *
 * Elements that GPX does not have are left out, and so is a value such as
 * `<ele>high</ele>`, unless {@link ParseGpxOptions.errors} is `"throw"`.
 *
 * The object is frozen. Spread it to read with one of the options changed.
 *
 * @example
 * ```ts
 * import { defaultReadOptions, parseGpx } from "@gpx-ts/parser";
 *
 * parseGpx(xml, adapter); // reads with defaultReadOptions
 * parseGpx(xml, adapter, { read: { ...defaultReadOptions, emptyScalars: "error" } });
 * ```
 */
export const defaultReadOptions: Readonly<Required<GpxReadOptions>> = Object.freeze({
  root: "infer",
  namespaceAliases: Object.freeze({
    "https://www.topografix.com/GPX/1/0": GPX_NAMESPACES["1.0"],
    "https://www.topografix.com/GPX/1/1": GPX_NAMESPACES["1.1"],
  }),
  emptyScalars: "absent",
  repeatedExtensions: "merge",
});

/**
 * Reads GPX without forgiving anything: the root element has to be in the
 * namespace of a GPX version and have the `version` of that namespace and a
 * `creator`, and an element that takes a number or one of a list of words has
 * to have a value, and an element has one `<extensions>` at most.
 *
 * Use it with `errors: "throw"`, so that anything else throws an `XmlDataError`
 * that says where in the document it is. Without that, only a root element
 * that does not fit throws, and what else is wrong is left out.
 *
 * It is not a full schema validation. The order of elements and the range of
 * numbers are not checked, and elements that GPX does not have are still left
 * out without an error; {@link ParseGpxOptions.onReport} tells which.
 *
 * The object is frozen.
 *
 * @example
 * ```ts
 * import { parseGpx, strictReadOptions } from "@gpx-ts/parser";
 *
 * const document = parseGpx(xml, adapter, { read: strictReadOptions, errors: "throw" });
 * ```
 */
export const strictReadOptions: Readonly<Required<GpxReadOptions>> = Object.freeze({
  root: "exact",
  namespaceAliases: Object.freeze({}),
  emptyScalars: "error",
  repeatedExtensions: "error",
});
