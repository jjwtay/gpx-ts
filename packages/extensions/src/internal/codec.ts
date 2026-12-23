/** Lets the generated parsers and builders, which work on documents, work on single nodes. */
import type { XmlAdapter, XmlDocument, XmlElement, XmlReadOptions } from "@xmlez/adapter";

import type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "../types.js";
import { findElement, replaceElement } from "./holder.js";

/** An extension element, with its generated parser and builder. */
export interface CodecSource<Extension extends { readonly kind: string }> {
  readonly namespace: string;
  /** Other namespaces that the element is read in. */
  readonly aliases?: readonly string[];
  readonly name: string;
  readonly parse: (xml: string, adapter: XmlAdapter, options: XmlReadOptions) => Extension;
  readonly build: (value: ExtensionValue<Extension>, adapter: XmlAdapter) => string;
}

/** Reads and writes one extension element. */
export interface Codec<Extension extends { readonly kind: string }> {
  readonly read: (
    holder: ExtensionHolder | undefined,
    options?: ReadExtensionOptions,
  ) => Extension | undefined;
  readonly write: (
    holder: ExtensionHolder | undefined,
    value: ExtensionValue<Extension> | undefined,
  ) => ExtensionHolder;
}

/** An adapter that "parses" to `element`, for a node that is parsed already. */
function nodeAdapter(element: XmlElement): XmlAdapter {
  return { parse: () => [element], serialize: () => "" };
}

/** The element that `build` makes, before it is written as text. */
function builtElement(build: (adapter: XmlAdapter) => string): XmlElement {
  const built: XmlDocument[] = [];
  build({
    parse: () => {
      throw new Error("a builder does not parse");
    },
    serialize: (document) => {
      built.push(document);
      return "";
    },
  });
  const [document] = built;
  if (document === undefined) {
    throw new Error("the builder did not serialize a document");
  }
  return document[0];
}

export function codec<Extension extends { readonly kind: string }>({
  namespace,
  aliases = [],
  name,
  parse,
  build,
}: CodecSource<Extension>): Codec<Extension> {
  const names = [namespace, ...aliases].map((uri) => `{${uri}}${name}`);
  const options: XmlReadOptions = {
    emptyScalars: "absent",
    booleans: "ignoreCase",
    namespaceAliases: Object.fromEntries(aliases.map((alias) => [alias, namespace])),
  };
  return {
    read: (holder, { errors, onReport } = {}) => {
      const element = findElement(holder, names);
      return element === undefined
        ? undefined
        : parse("", nodeAdapter(element), {
            ...options,
            ...(errors === undefined ? {} : { errors }),
            ...(onReport === undefined ? {} : { onReport }),
          });
    },
    write: (holder, value) =>
      replaceElement(
        holder,
        names,
        value === undefined ? undefined : builtElement((adapter) => build(value, adapter)),
      ),
  };
}
