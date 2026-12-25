/**
 * Installs the latest release of every library in a temporary folder, measures them, prints a
 * report with the changes since the last saved result, and saves the new one in `results/`:
 *
 *     node compare.mjs [--no-save] [--only id,id]
 */
import { execFile } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { parseArgs, promisify } from "node:util";
import { gzipSync } from "node:zlib";

import { fixtures } from "./documents.mjs";
import { compare } from "./judge.mjs";
import { LIBRARIES } from "./libraries.mjs";
import { reportOf } from "./report.mjs";

const run = promisify(execFile);
const SCRIPTS = import.meta.dirname;
const RESULTS = path.join(SCRIPTS, "../results");
const TIMEOUT = 120_000;
const SPEED_ROUNDS = 4;

const { values: options } = parseArgs({
  options: { "no-save": { type: "boolean" }, only: { type: "string" } },
});
const only = options.only?.split(",");
const unknown = only?.filter((id) => !LIBRARIES.some((library) => library.id === id)) ?? [];
if (unknown.length > 0) {
  throw new Error(`Not in libraries.mjs: ${unknown.join(", ")}`);
}
const libraries = LIBRARIES.filter(({ id }) => only === undefined || only.includes(id));

/** The line that says what went wrong, instead of the stack trace or the advice around it. */
function messageOf(error) {
  const lines = (error.stderr || error.message).trim().split("\n");
  const line = lines.find((text) => /^(?:\w*Error\b|npm error (?!code))/.test(text)) ?? lines[0];
  return line.slice(0, 300);
}

/** Installs packages in a new folder, without running their install scripts. */
async function install(folder, packages) {
  mkdirSync(folder);
  writeFileSync(path.join(folder, "package.json"), '{"private":true,"type":"module"}');
  const flags = ["--ignore-scripts", "--no-audit", "--no-fund", "--prefer-online"];
  await run("npm", ["install", ...flags, ...packages], { cwd: folder, timeout: TIMEOUT });
}

async function measure(mode, id, folder) {
  const adapter = path.join(folder, "adapter.mjs");
  const output = path.join(folder, `${mode}.json`);
  copyFileSync(path.join(SCRIPTS, "adapters", `${id}.mjs`), adapter);
  const command = [path.join(SCRIPTS, "measure.mjs"), mode, adapter, output];
  await run(process.execPath, command, { timeout: TIMEOUT, maxBuffer: 1e9 });
  return JSON.parse(readFileSync(output, "utf8"));
}

/** The minified size with gzip, in kB, or why there is none. */
async function sizeOf(esbuild, folder, name, source) {
  if (source === undefined) {
    return undefined;
  }
  const entry = path.join(folder, `${name}.entry.mjs`);
  const bundle = path.join(folder, `${name}.bundle.js`);
  writeFileSync(entry, source);
  const flags = ["--bundle", "--minify", "--format=esm", "--platform=browser"];
  try {
    await run(esbuild, [entry, ...flags, "--log-level=error", `--outfile=${bundle}`], {
      timeout: TIMEOUT,
    });
    return Math.round(gzipSync(readFileSync(bundle)).length / 100) / 10;
  } catch {
    return "does not bundle";
  }
}

async function downloadsOf(name) {
  const response = await fetch(`https://api.npmjs.org/downloads/point/last-week/${name}`);
  return response.ok ? (await response.json()).downloads : undefined;
}

/** What was read and kept, over all files that a library can be expected to read. */
function summaryOf({ files, canWrite, unusual }) {
  const originals = new Map(fixtures().map((file) => [file.name, file.xml]));
  const whole = files.filter(({ isBroken }) => !isBroken);
  const summary = {
    filesRead: whole.filter(({ points, found }) => found === points).length,
    files: whole.length,
    misread: Object.fromEntries(
      whole
        .filter(({ points, found }) => found !== points)
        .map(({ name, points, found, error }) => [name, error ?? `${found} of ${points} points`]),
    ),
    broken: Object.fromEntries(
      files
        .filter(({ isBroken }) => isBroken)
        .map(({ name, points, found, error }) => [name, error ?? `${found} of ${points} points`]),
    ),
    unusual,
  };
  if (!canWrite) {
    return summary;
  }
  let total = 0;
  let kept = 0;
  const lost = {};
  const writeProblems = {};
  for (const { name, written } of whole) {
    const result = compare(originals.get(name), written?.value);
    total += result.total;
    kept += result.kept;
    const problem = written?.error ?? result.problem;
    if (problem !== undefined) {
      writeProblems[name] = problem;
    }
    for (const [key, count] of Object.entries(result.lost)) {
      lost[key] = (lost[key] ?? 0) + count;
    }
  }
  const mostLost = Object.entries(lost)
    .toSorted(([, a], [, b]) => b - a)
    .slice(0, 12);
  return {
    ...summary,
    keptPercent: Math.floor((1000 * kept) / total) / 10,
    mostLost: Object.fromEntries(mostLost),
    writeProblems,
  };
}

const fastestOf = (before, speed) =>
  Object.fromEntries(
    Object.entries(speed).map(([mode, time]) => [mode, Math.min(time, before?.[mode] ?? time)]),
  );

/** The result of `task`, or the problem in its place, so that one library cannot stop the rest. */
const orProblem = (task) => task.catch((error) => ({ problem: messageOf(error) }));

const temporary = mkdtempSync(path.join(tmpdir(), "compare-gpx-"));
try {
  const tools = path.join(temporary, "tools");
  const toolsReady = install(tools, ["esbuild"]);
  const entries = await Promise.all(
    libraries.map(async ({ id, label, packages, note, read, write }) => {
      const folder = path.join(temporary, id);
      const [name] = packages;
      const base = { id, name: label ?? name, note };
      try {
        await Promise.all([install(folder, packages), toolsReady]);
      } catch (error) {
        return { ...base, problem: `not installed: ${messageOf(error)}` };
      }
      const installed = JSON.parse(
        readFileSync(path.join(folder, "node_modules", name, "package.json"), "utf8"),
      );
      const esbuild = path.join(tools, "node_modules/.bin/esbuild");
      const [accuracy, weeklyDownloads, readSize, writeSize] = await Promise.all([
        orProblem(measure("accuracy", id, folder).then(summaryOf)),
        downloadsOf(name).catch(() => undefined),
        sizeOf(esbuild, folder, "read", read),
        sizeOf(esbuild, folder, "write", write),
      ]);
      const size = { read: readSize, both: writeSize };
      return { ...base, version: installed.version, weeklyDownloads, size, accuracy };
    }),
  );
  // One after another, with nothing else running, or they would slow each other down. The rounds
  // are spread over time, and the fastest counts: other programs only ever make a run slower.
  for (let round = 0; round < SPEED_ROUNDS; round += 1) {
    for (const entry of entries.filter(({ version }) => version !== undefined)) {
      if (entry.speed?.problem === undefined) {
        const speed = await orProblem(measure("speed", entry.id, path.join(temporary, entry.id)));
        entry.speed = speed.problem === undefined ? fastestOf(entry.speed, speed) : speed;
      }
    }
  }
  const date = new Date().toISOString().slice(0, 10);
  const result = { date, node: process.version, libraries: entries };

  const latest = readdirSync(RESULTS)
    // A second run on one day replaces the first, so it is compared with the day before that.
    .filter((file) => file.endsWith(".json") && file !== `${date}.json`)
    .toSorted()
    .at(-1);
  const previous =
    latest === undefined ? undefined : JSON.parse(readFileSync(path.join(RESULTS, latest), "utf8"));
  console.log(reportOf(result, previous));
  if (options["no-save"] !== true && only === undefined) {
    const file = path.join(RESULTS, `${date}.json`);
    writeFileSync(file, `${JSON.stringify(result, undefined, 2)}\n`);
    console.log(`\nSaved as ${path.relative(process.cwd(), file)}`);
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
