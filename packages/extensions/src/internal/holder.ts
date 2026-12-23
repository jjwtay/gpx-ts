/** Finding and replacing one element among the extensions. */
import { isXmlText, type XmlElement, type XmlNode } from "@xmlez/adapter";

import type { ExtensionHolder } from "../types.js";
import { qualifiedName, scopeOf } from "./names.js";

function isNamed(node: XmlNode, names: readonly string[]): node is XmlElement {
  return !isXmlText(node) && names.includes(qualifiedName(node, scopeOf(node)));
}

/** The first element of `holder` with one of `names`, each as `{namespace}name`. */
export function findElement(
  holder: ExtensionHolder | undefined,
  names: readonly string[],
): XmlElement | undefined {
  return holder?.content?.find((node) => isNamed(node, names));
}

/**
 * A copy of `holder` with `element` in the place of the first one with one of
 * `names`, or at the end. Any others with those names are left out, and
 * without an `element` all are.
 */
export function replaceElement(
  holder: ExtensionHolder | undefined,
  names: readonly string[],
  element: XmlElement | undefined,
): ExtensionHolder {
  const { content = [], ...rest } = holder ?? {};
  const first = content.findIndex((node) => isNamed(node, names));
  const at = first === -1 ? content.length : first;
  const changed = [
    ...content.slice(0, at),
    ...(element === undefined ? [] : [element]),
    ...content.slice(at).filter((node) => !isNamed(node, names)),
  ];
  return changed.length === 0 ? rest : { ...rest, content: changed };
}
