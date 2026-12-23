import type { XmlAdapter } from "@xmlez/adapter";

import type { GpxVersion } from "../types.js";
import { defaultReadOptions } from "./read-options.js";
import { versionOf } from "./version.js";

/**
 * Tells which GPX version a document is, without reading the rest of it.
 *
 * Each version has an XML namespace of its own, and that of the `<gpx>` root
 * element decides, whatever its `version` attribute says. In a document
 * without a GPX namespace the `version` attribute decides: `1.0` is GPX 1.0,
 * and anything else is GPX 1.1.
 *
 * It does not check that the document is GPX.
 *
 * @param xml - The GPX document.
 * @param adapter - Parses the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @returns The version {@link parseGpx} reads the document as.
 * @throws What the adapter throws when `xml` is not well-formed.
 *
 * @example
 * ```ts
 * detectGpxVersion('<gpx xmlns="http://www.topografix.com/GPX/1/0"/>', adapter); // "1.0"
 * detectGpxVersion('<gpx xmlns="http://www.topografix.com/GPX/1/1"/>', adapter); // "1.1"
 * ```
 */
export function detectGpxVersion(xml: string, adapter: XmlAdapter): GpxVersion {
  return versionOf(adapter.parse(xml), defaultReadOptions.namespaceAliases);
}
