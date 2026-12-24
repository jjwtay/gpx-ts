/**
 * Runs one library, in a process of its own so that none can disturb another:
 *
 *     node measure.mjs accuracy|speed <adapter.mjs> <result.json>
 *
 * An adapter exports `parse(xml)`, which gives the document in the library's own form, and
 * `count(document)`, the number of points in it. When the library can, it also exports
 * `write(document)`, which gives XML, and `geojson(document)`. All can give a promise.
 */
import { writeFileSync } from "node:fs";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { fixtures, longTrack, UNUSUAL } from "./documents.mjs";

const SPEED_POINTS = 10_000;
const SPEED_MS = 700;

const messageOf = (error) =>
  String(error?.message ?? error)
    .split("\n")[0]
    .slice(0, 160);

async function attempt(run) {
  try {
    return { value: await run() };
  } catch (error) {
    return { error: messageOf(error) };
  }
}

async function accuracy(library) {
  const files = [];
  for (const { name, xml, points, isBroken } of fixtures()) {
    const document = await attempt(() => library.parse(xml));
    const found =
      document.error === undefined ? await attempt(() => library.count(document.value)) : document;
    const written =
      document.error === undefined && library.write !== undefined
        ? await attempt(() => library.write(document.value))
        : undefined;
    files.push({ name, points, isBroken, found: found.value, error: found.error, written });
  }
  const unusual = {};
  for (const [name, xml] of Object.entries(UNUSUAL)) {
    const found = await attempt(async () => library.count(await library.parse(xml)));
    unusual[name] = found.error === undefined ? `${found.value} points` : "error";
  }
  return { files, canWrite: library.write !== undefined, unusual };
}

/** The median time in milliseconds. */
async function timeOf(run) {
  const times = [];
  const end = performance.now() + SPEED_MS;
  while (performance.now() < end || times.length < 3) {
    const start = performance.now();
    await run();
    times.push(performance.now() - start);
  }
  return Math.round(times.toSorted((a, b) => a - b)[times.length >> 1]);
}

async function speed(library) {
  const xml = longTrack(SPEED_POINTS);
  const document = await library.parse(xml);
  const result = { read: await timeOf(() => library.parse(xml)) };
  if (library.write !== undefined) {
    result.write = await timeOf(() => library.write(document));
  }
  return result;
}

const [mode, adapter, output] = process.argv.slice(2);
const library = await import(pathToFileURL(adapter).href);
const result = mode === "speed" ? await speed(library) : await accuracy(library);
writeFileSync(output, JSON.stringify(result));
// Some libraries keep the process alive.
process.exit(0);
