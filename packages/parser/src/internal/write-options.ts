import type { XmlWriteOptions } from "@xmlez/adapter";

import type { BuildGpxOptions, GpxVersion } from "../types.js";
import { GPX_NAMESPACES } from "./namespace.js";

/** The options of the generated builder for `version`, from those of `buildGpx`. */
export function writeOptions(
  version: GpxVersion,
  options: BuildGpxOptions | undefined,
): XmlWriteOptions {
  return { prefixes: { [GPX_NAMESPACES[version]]: options?.prefix ?? "" } };
}
