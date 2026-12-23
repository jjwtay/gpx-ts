/** Telling GPX 1.0 from GPX 1.1, which have a namespace each. */
import type { XmlDocument } from "@xmlez/adapter";

import type { GpxReadOptions, GpxVersion } from "../types.js";
import { GPX_NAMESPACES } from "./namespace.js";
import { aliased, rootOf } from "./root.js";

/**
 * The version of a parsed document: the one whose namespace the root element
 * is in. Without a GPX namespace the `version` attribute decides, and
 * anything but `1.0` is 1.1, the current version.
 */
export function versionOf(
  document: XmlDocument,
  aliases: GpxReadOptions["namespaceAliases"],
): GpxVersion {
  const { namespace, attributes } = rootOf(document);
  const read = aliased(namespace, aliases);
  if (read === GPX_NAMESPACES["1.0"]) {
    return "1.0";
  }
  if (read === GPX_NAMESPACES["1.1"]) {
    return "1.1";
  }
  return attributes["version"]?.trim() === "1.0" ? "1.0" : "1.1";
}
