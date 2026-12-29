/** Says where a GPX document can be cut. */
import type { SplitXmlOptions } from "@xmlez/adapter";

import type { GpxReadOptions } from "../../types.js";
import { GPX_NAMESPACES } from "../namespace.js";
import { aliased } from "../root.js";
import { elementName } from "./names.js";

/** What can go on in the next piece, by the element that it is in. */
const CONTAINERS: Readonly<Record<string, readonly string[]>> = {
  gpx: ["rte", "trk"],
  trk: ["trkseg"],
};

/**
 * A document that is not GPX is not cut, so that the parser says what is wrong
 * with it. Nothing is repeated by `splitXml`, since it would be read, and
 * reported, again for each piece: `carry.ts` adds it.
 */
export function rolesFor({
  root = "exact",
  namespaceAliases,
}: GpxReadOptions): SplitXmlOptions["roleOf"] {
  const namespaceOf = (qualified: string): string =>
    aliased(elementName(qualified).namespace, namespaceAliases);
  const isGpx = (namespace: string): boolean =>
    Object.values(GPX_NAMESPACES).includes(namespace) || (namespace === "" && root === "infer");
  return ({ name }, parents) => {
    const own = elementName(name).name;
    const parent = parents.at(-1);
    if (parent === undefined) {
      return own === "gpx" && isGpx(namespaceOf(name)) ? "enter" : "part";
    }
    const inside = CONTAINERS[elementName(parent.name).name] ?? [];
    return inside.includes(own) && namespaceOf(name) === namespaceOf(parent.name)
      ? "enter"
      : "part";
  };
}
