/** The names of elements as `splitXml` gives them: `{namespace}name`. */

export interface ElementName {
  /** `""` when there is none. */
  readonly namespace: string;
  readonly name: string;
}

export function elementName(qualified: string): ElementName {
  const end = qualified.startsWith("{") ? qualified.indexOf("}") : -1;
  return { namespace: qualified.slice(1, Math.max(end, 1)), name: qualified.slice(end + 1) };
}
