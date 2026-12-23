/**
 * Schemas that do not say under which terms they can be copied, which are
 * those of the extensions. They are downloaded from their publisher when the
 * types are generated, and kept in a cache that is not committed. The SHA-256
 * of each is pinned, so that the generated code cannot change because the
 * publisher changed the file.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { vendoredSchemaPath } from "./vendored-schemas.ts";

/** The SHA-256 of each downloaded schema, by its URL as a target or an import spells it. */
export const DOWNLOADED_SCHEMAS: Readonly<Record<string, string>> = {
  "https://www8.garmin.com/xmlschemas/TrackPointExtensionv1.xsd":
    "c4e7e61d64e9a8aaed47f9c1a1d222825767dfe86fc59ab1839006c9f7962102",
  "https://www8.garmin.com/xmlschemas/TrackPointExtensionv2.xsd":
    "c1f1c04e5ab9fcacf4f47d120e03d8407326a5f1b2c2f1c4db3f33a25d6e6829",
  "https://www8.garmin.com/xmlschemas/GpxExtensionsv3.xsd":
    "fe0be6d8cb41fcfaa4e88dbc032e99fa9e17d9c57807ccc8f472b8de73626a9d",
  "https://www.topografix.com/GPX/gpx_style/0/2/gpx_style.xsd":
    "28da9052df8a7402f165f8ca29b8aee5156f00b912ad4cad622d266f6a51d33d",
  "http://www.groundspeak.com/cache/1/0/1/cache.xsd":
    "a3b079335c33a6096e422a8ef99c833b6946cb224e403ddd56baf3e761131fce",
};

const TIMEOUT_MS = 30_000;

function hashOf(content: Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

async function readIfPresent(file: string): Promise<Buffer | undefined> {
  try {
    return await readFile(file);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

async function get(location: string, download: typeof fetch): Promise<Buffer> {
  try {
    const response = await download(location, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not download ${location}: ${reason}`, { cause: error });
  }
}

/**
 * The schema at the URL `location`, from `cacheDir` when it is there and
 * otherwise downloaded into it. Throws when the file does not have the hash
 * `sha256`.
 */
export async function downloadedSchema(
  location: string,
  sha256: string,
  cacheDir: string,
  download: typeof fetch = fetch,
): Promise<string> {
  const file = vendoredSchemaPath(location, cacheDir);
  const cached = await readIfPresent(file);
  if (cached !== undefined && hashOf(cached) === sha256) {
    return cached.toString("utf8");
  }
  const content = await get(location, download);
  const actual = hashOf(content);
  if (actual !== sha256) {
    throw new Error(`${location} has changed: expected SHA-256 ${sha256}, got ${actual}`);
  }
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
  return content.toString("utf8");
}
