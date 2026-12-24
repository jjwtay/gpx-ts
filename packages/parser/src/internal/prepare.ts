/** Makes a parsed document ready for the generated parser of one version. */
import {
  createElement,
  getAttributes,
  getChildren,
  getTagName,
  XmlDataError,
  type XmlDocument,
  type XmlReadOptions,
} from "@xmlez/adapter";

import type { GpxReadReport, GpxVersion, ParseGpxOptions } from "../types.js";
import { mergedExtensions } from "./merge-extensions.js";
import { GPX_NAMESPACES } from "./namespace.js";
import { defaultReadOptions } from "./read-options.js";
import { aliased, rootOf } from "./root.js";

/** What a generated parser is given. */
export interface Prepared {
  readonly document: XmlDocument;
  readonly options: XmlReadOptions;
}

/** The generated parsers want an `onReport` with `errors: "report"`. */
const reportNothing = (): void => {};

/** The attributes that the root needs and does not have, or has wrong, with what they are read as. */
function inferred(
  attributes: Readonly<Record<string, string>>,
  version: GpxVersion,
): Readonly<Record<string, string>> {
  return {
    ...(attributes["version"] === version ? {} : { version }),
    ...(attributes["creator"] === undefined ? { creator: "" } : {}),
  };
}

function reportOf(name: string, found: string | undefined, value: string): GpxReadReport {
  const problem =
    found === undefined ? "missing required value" : `expected "${value}", got "${found}"`;
  return {
    reason: "defaultUsed",
    path: `/gpx/@${name}`,
    name,
    message: `${problem}; read as "${value}"`,
  };
}

function withAttributes(
  document: XmlDocument,
  attributes: Readonly<Record<string, string>>,
): XmlDocument {
  const [root] = document;
  return [
    createElement(getTagName(root), { ...getAttributes(root), ...attributes }, getChildren(root)),
  ];
}

/**
 * `document` and the options of the generated parser for `version`. With
 * `root: "infer"` what the root element misses is filled in and reported.
 * Otherwise a `version` that is not that of the namespace throws, which the
 * generated parsers do not check. A root element that is not `<gpx>` of
 * `version` is left to the generated parser, which throws.
 */
export function prepare(
  document: XmlDocument,
  version: GpxVersion,
  { read = defaultReadOptions, errors = "report", onReport }: ParseGpxOptions = {},
): Prepared {
  const { root: mode = "exact", namespaceAliases = {}, emptyScalars, repeatedExtensions } = read;
  const { name, namespace, attributes } = rootOf(document);
  const aliases =
    mode === "infer" ? { "": GPX_NAMESPACES[version], ...namespaceAliases } : namespaceAliases;
  const options: XmlReadOptions = {
    // Only for a root without a namespace: elsewhere `xmlns=""` is meant.
    namespaceAliases: namespace === "" ? aliases : namespaceAliases,
    ...(emptyScalars === undefined ? {} : { emptyScalars }),
    errors,
    onReport: onReport ?? reportNothing,
  };
  if (name !== "gpx" || aliased(namespace, aliases) !== GPX_NAMESPACES[version]) {
    return { document, options };
  }
  // GPX 1.0 has no <extensions>: there it is a foreign element, which is kept as it is.
  const merged: XmlDocument =
    repeatedExtensions === "merge" && version === "1.1"
      ? [mergedExtensions(document[0])]
      : document;
  if (mode === "infer") {
    const missing = inferred(attributes, version);
    for (const [attribute, value] of Object.entries(missing)) {
      onReport?.(reportOf(attribute, attributes[attribute], value));
    }
    return { document: withAttributes(merged, missing), options };
  }
  const found = attributes["version"];
  if (found !== undefined && found !== version) {
    throw new XmlDataError("/gpx/@version", `expected "${version}", got "${found}"`);
  }
  return { document: merged, options };
}
