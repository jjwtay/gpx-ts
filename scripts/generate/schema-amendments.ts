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

/**
 * Gives the namespace of a schema a prefix beside being the default one. The
 * generated builder declares the prefix that the schema has for its namespace,
 * and invents "ns1" for one that has none.
 */
function withPrefix(prefix: string, namespace: string): Amendment {
  const find = `xmlns="${namespace}"`;
  return { find, replacement: `xmlns:${prefix}="${namespace}" ${find}` };
}

/** The amendments of each schema, by its URL. The prefixes are those that real files have. */
const AMENDMENTS: Readonly<Record<string, readonly Amendment[]>> = {
  "http://www.topografix.com/GPX/1/1/gpx.xsd": [
    withPrefix("gpx", "http://www.topografix.com/GPX/1/1"),
  ],
  "https://www8.garmin.com/xmlschemas/TrackPointExtensionv1.xsd": [
    withPrefix("gpxtpx", "http://www.garmin.com/xmlschemas/TrackPointExtension/v1"),
  ],
  "https://www8.garmin.com/xmlschemas/TrackPointExtensionv2.xsd": [
    withPrefix("gpxtpx", "http://www.garmin.com/xmlschemas/TrackPointExtension/v2"),
  ],
  "https://www8.garmin.com/xmlschemas/GpxExtensionsv3.xsd": [
    withPrefix("gpxx", "http://www.garmin.com/xmlschemas/GpxExtensions/v3"),
  ],
  "https://www.topografix.com/GPX/gpx_style/0/2/gpx_style.xsd": [
    withPrefix("gpx_style", "http://www.topografix.com/GPX/gpx_style/0/2"),
  ],
  "http://www.groundspeak.com/cache/1/0/1/cache.xsd": [
    { find: "xmlns:app1=", replacement: "xmlns:groundspeak=" },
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
