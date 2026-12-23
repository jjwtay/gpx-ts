/**
 * Changes made to a schema before types are generated from it. The committed
 * copies in `schemas/` stay as they were published.
 */

/** One replacement in the text of a schema. */
interface Amendment {
  /** What is replaced. It has to be in the schema exactly once. */
  readonly find: string;
  readonly replacement: string;
}

const GPX_11_DEFAULT_NAMESPACE = `xmlns="http://www.topografix.com/GPX/1/1"`;

/** The amendments of each schema, by its URL. */
const AMENDMENTS: Readonly<Record<string, readonly Amendment[]>> = {
  "http://www.topografix.com/GPX/1/1/gpx.xsd": [
    {
      // The generated builder declares the prefix that the schema has for its
      // namespace, and invents "ns1" for one that has none. The GPX 1.0 schema
      // has "gpx", so 1.1 gets the same.
      find: GPX_11_DEFAULT_NAMESPACE,
      replacement: `xmlns:gpx="http://www.topografix.com/GPX/1/1" ${GPX_11_DEFAULT_NAMESPACE}`,
    },
  ],
};

/** The text `schema` of the schema at the URL `location`, with its amendments. */
export function amendedSchema(location: string, schema: string): string {
  return (AMENDMENTS[location] ?? []).reduce((text, { find, replacement }) => {
    const found = text.split(find).length - 1;
    if (found !== 1) {
      throw new Error(`${location}: expected exactly one of what is amended, found ${found}`);
    }
    return text.replace(find, () => replacement);
  }, schema);
}
