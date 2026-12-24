import type { XmlAdapter } from "@xmlez/adapter";

import { parseGpx as parseGpx10 } from "../generated/gpx10.xml.js";
import { parseGpx as parseGpx11 } from "../generated/gpx11.xml.js";
import type { GpxDocument, ParseGpxOptions } from "../types.js";
import { parsedAdapter } from "./parsed-adapter.js";
import { prepare } from "./prepare.js";
import { defaultReadOptions } from "./read-options.js";
import { versionOf } from "./version.js";

/**
 * Parses a GPX document as the version it is, GPX 1.0 or GPX 1.1. See
 * {@link detectGpxVersion} for the rule. The XML is parsed once.
 *
 * A document that is not quite valid GPX is read all the same, as far as
 * {@link defaultReadOptions} go: one without a namespace or a `creator`, or
 * with an element that has no value. Pass other {@link GpxReadOptions} as
 * `read` in `options`, such as {@link strictReadOptions} to forgive nothing.
 *
 * Any other value that does not fit is left out and reported to `onReport`, so
 * pass that to know what is missing. With `errors: "throw"` the first one
 * throws instead, and the whole document is lost.
 *
 * When the version is known beforehand, `parseGpx` of `@gpx-ts/parser/gpx10`
 * or `@gpx-ts/parser/gpx11` reads that version only, without the code for
 * the other one.
 *
 * @param xml - The GPX document.
 * @param adapter - Parses the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @param options - How a document that is not valid GPX is read; see {@link ParseGpxOptions}.
 * @returns The document with its version; see {@link GpxDocument}.
 * @throws `XmlDataError` from `@xmlez/adapter` when the root element is not
 * `<gpx>`, and with `errors: "throw"` also when the content does not fit the
 * types in a way that the read options do not forgive; a `TypeError` when the
 * options make no sense, such as a namespace alias of `""`; and what the
 * adapter throws when `xml` is not well-formed.
 *
 * @example
 * ```ts
 * import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
 * import { parseGpx } from "@gpx-ts/parser";
 *
 * const document = parseGpx(xml, fastXmlParserAdapter);
 * if (document.version === "1.1") {
 *   document.gpx.metadata?.name; // Gpx of @gpx-ts/gpx11
 * } else {
 *   document.gpx.name; // Gpx of @gpx-ts/gpx10
 * }
 * ```
 *
 * @example
 * Being told what is left out, or throwing instead:
 * ```ts
 * parseGpx(xml, fastXmlParserAdapter, {
 *   onReport: ({ path, message }) => console.warn(`${path}: ${message}`),
 * });
 * parseGpx(xml, fastXmlParserAdapter, { errors: "throw" });
 * ```
 */
export function parseGpx(xml: string, adapter: XmlAdapter, options?: ParseGpxOptions): GpxDocument {
  const parsed = adapter.parse(xml);
  const { namespaceAliases } = options?.read ?? defaultReadOptions;
  const version = versionOf(parsed, namespaceAliases);
  const { document, options: read } = prepare(parsed, version, options);
  const prepared = parsedAdapter(adapter, document);
  return version === "1.0"
    ? { version, gpx: parseGpx10(xml, prepared, read) }
    : { version, gpx: parseGpx11(xml, prepared, read) };
}
