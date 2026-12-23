/** What is generated: a types module and a parser module for each schema. */

/** A schema to generate types and a parser from. */
export interface GenerateTarget {
  /** The URL of the schema; it and its imports are read from `schemas/`, or downloaded. */
  readonly schema: string;
  /** Where the types are written, relative to the repository root. */
  readonly types: string;
  /** Where the parser is written, relative to the repository root. */
  readonly parser: string;
  /** The npm name of the types package, when the parser is in another package than the types. */
  readonly packageName?: string;
}

/** A GPX version: a types package of its own, and a parser in `@gpx-ts/parser`. */
function versionTarget(name: string, schema: string): GenerateTarget {
  return {
    schema,
    types: `packages/${name}/src/generated/${name}.ts`,
    parser: `packages/parser/src/generated/${name}.xml.ts`,
    packageName: `@gpx-ts/${name}`,
  };
}

/** A schema of extension elements: types and parser are both in `@gpx-ts/extensions`. */
function extensionTarget(name: string, schema: string): GenerateTarget {
  const generated = `packages/extensions/src/generated/${name}`;
  return { schema, types: `${generated}.ts`, parser: `${generated}.xml.ts` };
}

export const TARGETS: readonly GenerateTarget[] = [
  versionTarget("gpx10", "http://www.topografix.com/GPX/1/0/gpx.xsd"),
  versionTarget("gpx11", "http://www.topografix.com/GPX/1/1/gpx.xsd"),
  extensionTarget(
    "garmin-trackpoint-v1",
    "https://www8.garmin.com/xmlschemas/TrackPointExtensionv1.xsd",
  ),
  extensionTarget(
    "garmin-trackpoint-v2",
    "https://www8.garmin.com/xmlschemas/TrackPointExtensionv2.xsd",
  ),
  extensionTarget("garmin-gpx-v3", "https://www8.garmin.com/xmlschemas/GpxExtensionsv3.xsd"),
  extensionTarget("topografix-style", "https://www.topografix.com/GPX/gpx_style/0/2/gpx_style.xsd"),
  extensionTarget("groundspeak-cache", "http://www.groundspeak.com/cache/1/0/1/cache.xsd"),
];
