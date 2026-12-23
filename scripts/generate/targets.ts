/** What is generated: one types package and one parser module per GPX version. */

/** A GPX version to generate types and a parser for. */
export interface GenerateTarget {
  /** The directory under `packages/`, and the name of the generated modules. */
  readonly name: string;
  /** The npm name of the types package. */
  readonly packageName: string;
  /** The URL of the schema to generate from; it and its imports are read from `schemas/`. */
  readonly schema: string;
}

/** The generated modules of a target, relative to the repository root. */
export interface TargetFiles {
  readonly types: string;
  readonly parser: string;
}

export const TARGETS: readonly GenerateTarget[] = [
  {
    name: "gpx10",
    packageName: "@gpx-ts/gpx10",
    schema: "http://www.topografix.com/GPX/1/0/gpx.xsd",
  },
  {
    name: "gpx11",
    packageName: "@gpx-ts/gpx11",
    schema: "http://www.topografix.com/GPX/1/1/gpx.xsd",
  },
];

/** Where the modules of `target` are written. */
export function targetFiles(target: GenerateTarget): TargetFiles {
  return {
    types: `packages/${target.name}/src/generated/${target.name}.ts`,
    parser: `packages/parser/src/generated/${target.name}.xml.ts`,
  };
}
