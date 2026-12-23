/** Generates a target's TypeScript types from its schema with `@xmlez/xsd-codegen`. */
import path from "node:path";

import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { generateTypesFromXsd } from "@xmlez/xsd-codegen";

import { amendedSchema } from "./schema-amendments.ts";
import type { GenerateTarget } from "./targets.ts";
import { vendoredSchemaLoader } from "./vendored-schemas.ts";

/** Reads a schema from its committed copy and amends it. */
function schemaLoader(root: string): (location: string) => Promise<string> {
  const vendored = vendoredSchemaLoader(path.join(root, "schemas"));
  return async (location) => amendedSchema(location, await vendored(location));
}

/** The types module of `target`. Throws when the schema cannot be represented exactly. */
export async function generateTypesModule(target: GenerateTarget, root: string): Promise<string> {
  const { code, diagnostics } = await generateTypesFromXsd(target.schema, {
    adapter: fastXmlParserAdapter,
    load: schemaLoader(root),
  });
  if (diagnostics.length > 0) {
    const messages = diagnostics.map((diagnostic) => JSON.stringify(diagnostic));
    throw new Error(`${target.schema} has warnings:\n  ${messages.join("\n  ")}`);
  }
  return code;
}
