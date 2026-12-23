/**
 * Declares the namespaces of extensions once, on the root element. A parsed
 * document has the declarations on every extension, so that each can be used
 * on its own, and a track has thousands of them.
 */
import {
  createElement,
  getAttributes,
  getChildren,
  getTagName,
  isXmlText,
  type XmlAdapter,
  type XmlDocument,
  type XmlElement,
} from "@xmlez/adapter";

const DECLARATION = "xmlns:";

function elementsIn(element: XmlElement): readonly XmlElement[] {
  return getChildren(element).filter((node): node is XmlElement => !isXmlText(node));
}

/** The attributes of `element` that declare a prefix. */
function declarationsOf(element: XmlElement): readonly (readonly [string, string])[] {
  return Object.entries(getAttributes(element)).filter(([name]) => name.startsWith(DECLARATION));
}

/** Adds to `found` each namespace that a prefix is declared for in `element`. */
function collect(element: XmlElement, found: Map<string, Set<string>>): void {
  for (const [name, uri] of declarationsOf(element)) {
    const uris = found.get(name) ?? new Set();
    found.set(name, uris.add(uri));
  }
  for (const child of elementsIn(element)) {
    collect(child, found);
  }
}

/** The namespaces that move to the root, by the attribute that declares each. */
interface Hoistable {
  readonly prefixes: ReadonlySet<string>;
  /** The default namespace of the root: declaring it again changes nothing. */
  readonly defaultNamespace: string | undefined;
}

/** Whether the name of `element`, or one in it, has the prefix that `declaration` declares. */
function isUsed(element: XmlElement, declaration: string): boolean {
  if (declaration === "xmlns") {
    return (
      !getTagName(element).includes(":") ||
      elementsIn(element).some((child) => isUsed(child, declaration))
    );
  }
  const prefix = `${declaration.slice(DECLARATION.length)}:`;
  return (
    getTagName(element).startsWith(prefix) ||
    Object.keys(getAttributes(element)).some((name) => name.startsWith(prefix)) ||
    elementsIn(element).some((child) => isUsed(child, declaration))
  );
}

/**
 * `element` without the declarations in `hoistable`. Only the outermost
 * element with declarations on each path loses them, and only those that names
 * in it use: a parser adds just these again, and gives the same document.
 */
function stripped(
  element: XmlElement,
  hoistable: Hoistable,
  used: Map<string, string>,
): XmlElement {
  const attributes = getAttributes(element);
  const isDeclaring = Object.keys(attributes).some(
    (name) => name === "xmlns" || name.startsWith(DECLARATION),
  );
  if (isDeclaring) {
    const removed = Object.entries(attributes).filter(
      ([name, uri]) =>
        (name === "xmlns" ? uri === hoistable.defaultNamespace : hoistable.prefixes.has(name)) &&
        isUsed(element, name),
    );
    if (removed.length === 0) {
      return element;
    }
    for (const [name, uri] of removed) {
      used.set(name, uri);
    }
    const names = new Set(removed.map(([name]) => name));
    const kept = Object.entries(attributes).filter(([name]) => !names.has(name));
    return createElement(getTagName(element), Object.fromEntries(kept), getChildren(element));
  }
  const children = getChildren(element);
  if (children.every(isXmlText)) {
    return element;
  }
  return createElement(
    getTagName(element),
    attributes,
    children.map((node) => (isXmlText(node) ? node : stripped(node, hoistable, used))),
  );
}

function hoisted([root]: XmlDocument): XmlDocument {
  const found = new Map<string, Set<string>>();
  collect(root, found);
  // A prefix with two meanings stays where it is declared.
  const hoistable: Hoistable = {
    prefixes: new Set([...found].filter(([, uris]) => uris.size === 1).map(([name]) => name)),
    defaultNamespace: getAttributes(root)["xmlns"],
  };
  const used = new Map<string, string>();
  const children = getChildren(root).map((node) =>
    isXmlText(node) ? node : stripped(node, hoistable, used),
  );
  return [
    createElement(
      getTagName(root),
      { ...getAttributes(root), ...Object.fromEntries(used) },
      children,
    ),
  ];
}

/** `adapter`, writing documents with their namespace declarations on the root. */
export function hoistingAdapter(adapter: XmlAdapter): XmlAdapter {
  return {
    parse: (xml) => adapter.parse(xml),
    serialize: (document) => adapter.serialize(hoisted(document)),
  };
}
