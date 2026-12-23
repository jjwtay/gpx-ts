/** Reads more than one `<extensions>` in an element as one. */
import {
  createElement,
  getAttributes,
  getChildren,
  getTagName,
  isXmlText,
  type XmlElement,
  type XmlNode,
} from "@xmlez/adapter";

type Attributes = Readonly<Record<string, string>>;

/** The namespace declarations among `attributes`. */
function declarationsIn(attributes: Attributes): Attributes {
  return Object.fromEntries(
    Object.entries(attributes).filter(([name]) => name === "xmlns" || name.startsWith("xmlns:")),
  );
}

/** What is in `element`, each part with the namespace declarations of `element` on it. */
function contentOf(element: XmlElement): readonly XmlNode[] {
  const declarations = declarationsIn(getAttributes(element));
  if (Object.keys(declarations).length === 0) {
    return getChildren(element);
  }
  return getChildren(element).map((node) =>
    isXmlText(node)
      ? node
      : createElement(
          getTagName(node),
          { ...declarations, ...getAttributes(node) },
          getChildren(node),
        ),
  );
}

/**
 * `element` with one `<extensions>` in it and in each GPX element under it.
 * What is in `<extensions>` is of other schemas and stays as it is. Elements
 * without a change are not copied.
 */
export function mergedExtensions(element: XmlElement): XmlElement {
  const tag = getTagName(element);
  // GPX elements have the prefix of the root, with its colon.
  const name = `${tag.slice(0, tag.indexOf(":") + 1)}extensions`;
  const isExtensions = (node: XmlNode): node is XmlElement =>
    !isXmlText(node) && getTagName(node) === name;
  const children = getChildren(element);
  const extensions = children.filter(isExtensions);
  const [first] = extensions;
  const single =
    first === undefined || extensions.length === 1
      ? children
      : children.flatMap((node): readonly XmlNode[] => {
          if (!isExtensions(node)) {
            return [node];
          }
          return node === first ? [createElement(name, {}, extensions.flatMap(contentOf))] : [];
        });
  const merged = single.map((node) =>
    isXmlText(node) || isExtensions(node) ? node : mergedExtensions(node),
  );
  return merged.length === children.length && merged.every((node, at) => node === children[at])
    ? element
    : createElement(tag, getAttributes(element), merged);
}
