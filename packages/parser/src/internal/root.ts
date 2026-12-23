/** What the root element of a document says: its name, namespace and attributes. */
import { getAttributes, getTagName, type XmlDocument } from "@xmlez/adapter";

/** The root element of a parsed document. */
export interface Root {
  /** The name without its prefix. */
  readonly name: string;
  /** The namespace that the document declares for it, or `""` when there is none. */
  readonly namespace: string;
  readonly attributes: Readonly<Record<string, string>>;
}

export function rootOf(document: XmlDocument): Root {
  const attributes = getAttributes(document[0]);
  const tag = getTagName(document[0]);
  const colon = tag.indexOf(":");
  const declaration = colon === -1 ? "xmlns" : `xmlns:${tag.slice(0, colon)}`;
  return {
    name: tag.slice(colon + 1),
    namespace: attributes[declaration] ?? "",
    attributes,
  };
}

/** The namespace that `namespace` is read as. */
export function aliased(
  namespace: string,
  aliases: Readonly<Record<string, string>> | undefined,
): string {
  return aliases !== undefined && Object.hasOwn(aliases, namespace)
    ? (aliases[namespace] ?? namespace)
    : namespace;
}
