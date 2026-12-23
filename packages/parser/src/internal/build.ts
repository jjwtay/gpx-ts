import type { XmlAdapter } from "@xmlez/adapter";

import type { BuildGpxOptions, GpxDocument } from "../types.js";
import { buildGpx as buildGpx10 } from "./build-gpx10.js";
import { buildGpx as buildGpx11 } from "./build-gpx11.js";

/**
 * Writes a GPX document as XML, as the version it says it is. The `version`
 * of the document is written, also when that of its `gpx` is another one.
 *
 * It does not convert between versions, and does not check the values: a
 * latitude of 91 is written as it is.
 *
 * @param document - The document and its version, as {@link parseGpx} returns it.
 * @param adapter - Serializes the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @param options - How the XML is written; see {@link BuildGpxOptions}.
 * @returns The XML, without an XML declaration.
 * @throws `TypeError` when the `prefix` cannot be used; see {@link BuildGpxOptions.prefix}.
 *
 * @example
 * ```ts
 * const xml = buildGpx(
 *   {
 *     version: "1.1",
 *     gpx: { kind: "gpx", version: "1.1", creator: "my app", wpt: [{ lat: 47.6, lon: -122.3 }] },
 *   },
 *   fastXmlParserAdapter,
 * );
 * ```
 */
export function buildGpx(
  document: GpxDocument,
  adapter: XmlAdapter,
  options?: BuildGpxOptions,
): string {
  return document.version === "1.0"
    ? buildGpx10(document.gpx, adapter, options)
    : buildGpx11(document.gpx, adapter, options);
}
