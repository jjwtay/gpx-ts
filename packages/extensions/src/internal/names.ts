/** The names of XML nodes, by namespace whatever the prefix. */
import { getAttributes, getTagName, type XmlElement } from "@xmlez/adapter";

/** Prefixes in scope, with `""` for the default namespace. */
export type Scope = Readonly<Record<string, string>>;

/** The scope in `element`: what it declares, over what is declared around it. */
export function scopeOf(element: XmlElement, outer: Scope = {}): Scope {
  const declared = Object.entries(getAttributes(element)).flatMap(([name, uri]) =>
    name === "xmlns" ? [["", uri]] : name.startsWith("xmlns:") ? [[name.slice(6), uri]] : [],
  );
  return declared.length === 0 ? outer : { ...outer, ...Object.fromEntries(declared) };
}

/** `{namespace}name` of an element, given the scope in it, or `name` without a namespace. */
export function qualifiedName(element: XmlElement, scope: Scope): string {
  const tag = getTagName(element);
  const colon = tag.indexOf(":");
  const namespace = scope[colon === -1 ? "" : tag.slice(0, colon)] ?? "";
  const name = tag.slice(colon + 1);
  return namespace === "" ? name : `{${namespace}}${name}`;
}
