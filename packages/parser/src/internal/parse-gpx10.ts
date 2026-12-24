import type { Gpx } from "@gpx-ts/gpx10";
import type { XmlAdapter } from "@xmlez/adapter";

import { parseGpx as parseGenerated } from "../generated/gpx10.xml.js";
import type { ParseGpxOptions } from "../types.js";
import { parsedAdapter } from "./parsed-adapter.js";
import { prepare } from "./prepare.js";

/**
 * Parses a GPX 1.0 document, without the code for the other version. A
 * document in the namespace of GPX 1.1 throws.
 *
 * @param xml - The GPX document.
 * @param adapter - Parses the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @param options - How a document that is not valid GPX is read; see {@link ParseGpxOptions}.
 * @returns The `<gpx>` root element, typed by `@gpx-ts/gpx10`.
 * @throws `XmlDataError` from `@xmlez/adapter` when the root element is not
 * `<gpx>` of GPX 1.0, and with `errors: "throw"` also when the content does not
 * fit the types; a `TypeError` when the options make no sense; and what the
 * adapter throws when `xml` is not well-formed.
 *
 * @example
 * ```ts
 * import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
 * import { parseGpx } from "@gpx-ts/parser/gpx10";
 *
 * const gpx = parseGpx(xml, fastXmlParserAdapter);
 * ```
 */
export function parseGpx(xml: string, adapter: XmlAdapter, options?: ParseGpxOptions): Gpx {
  const { document, options: read } = prepare(adapter.parse(xml), "1.0", options);
  return parseGenerated(xml, parsedAdapter(adapter, document), read);
}
