/** Numbers in the text of elements. */
import { getChildren, isXmlText, type XmlElement } from "@xmlez/adapter";

/** The text of an element, without the white space around it. */
export function textOf(element: XmlElement): string {
  return getChildren(element)
    .map((node) => (isXmlText(node) ? node["#text"] : ""))
    .join("")
    .trim();
}

/** The number that `text` is, or `undefined` when it is not a finite one. */
export function finiteNumber(text: string): number | undefined {
  const value = text === "" ? Number.NaN : Number(text);
  return Number.isFinite(value) ? value : undefined;
}
