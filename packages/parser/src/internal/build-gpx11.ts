import type { Gpx } from "@gpx-ts/gpx11";
import type { XmlAdapter } from "@xmlez/adapter";

import { buildGpx as buildGenerated } from "../generated/gpx11.xml.js";
import type { BuildGpxOptions } from "../types.js";
import { hoistingAdapter } from "./hoist.js";
import { writeOptions } from "./write-options.js";

/**
 * Writes a GPX 1.1 document as XML, without the code for the other version.
 * It is written with `version="1.1"`, whatever `version` it has.
 *
 * @param gpx - The `<gpx>` root element, typed by `@gpx-ts/gpx11`.
 * @param adapter - Serializes the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @param options - How the XML is written; see {@link BuildGpxOptions}.
 * @returns The XML, without an XML declaration.
 * @throws `TypeError` when the `prefix` cannot be used; see {@link BuildGpxOptions.prefix}.
 *
 * @example
 * ```ts
 * import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
 * import { buildGpx } from "@gpx-ts/parser/gpx11";
 *
 * const xml = buildGpx(gpx, fastXmlParserAdapter);
 * ```
 */
export function buildGpx(gpx: Gpx, adapter: XmlAdapter, options?: BuildGpxOptions): string {
  return buildGenerated(
    { ...gpx, version: "1.1" },
    hoistingAdapter(adapter),
    writeOptions("1.1", options),
  );
}
