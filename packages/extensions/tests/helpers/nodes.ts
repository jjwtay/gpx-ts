/** XML in place of the extensions of a point. */
import type { XmlNode } from "@xmlez/adapter";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";

import type { ExtensionHolder } from "../../src/index.js";

export const GPX_11 = "http://www.topografix.com/GPX/1/1";
export const TPX_1 = "http://www.garmin.com/xmlschemas/TrackPointExtension/v1";
export const TPX_2 = "http://www.garmin.com/xmlschemas/TrackPointExtension/v2";
export const GPXX = "http://www.garmin.com/xmlschemas/GpxExtensions/v3";
export const POWER = "http://www.garmin.com/xmlschemas/PowerExtension/v1";

/** The elements of `xml`, each of which declares its own namespaces, as the parser gives them. */
export function holder(...xml: readonly string[]): ExtensionHolder {
  return { content: xml.map((element): XmlNode => adapter.parse(element)[0]) };
}

/** The XML of each of the nodes. */
export function xmlOf(extensions: ExtensionHolder | undefined): string[] {
  return (extensions?.content ?? []).map((node) => {
    if ("#text" in node) {
      return String(node["#text"]);
    }
    return adapter.serialize([node]);
  });
}
