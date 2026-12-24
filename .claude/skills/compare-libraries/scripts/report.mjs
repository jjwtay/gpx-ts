/** Writes a result as Markdown, with what changed since an earlier one. */

const cell = (value, unit = "") => (value === undefined ? "–" : `${value}${unit}`);
const sizeCell = (value) => cell(value, typeof value === "number" ? " kB" : "");

function rowOf({ name, version, weeklyDownloads, size, accuracy, speed }) {
  const read =
    accuracy?.filesRead === undefined ? "failed" : `${accuracy.filesRead} of ${accuracy.files}`;
  return [
    `${name} ${version ?? ""}`.trim(),
    cell(weeklyDownloads?.toLocaleString("en-US")),
    read,
    cell(accuracy?.keptPercent, "%"),
    speed?.problem === undefined ? cell(speed?.read, " ms") : "failed",
    cell(speed?.write, " ms"),
    sizeCell(size?.read),
    sizeCell(size?.both),
  ];
}

const table = (head, rows) =>
  [head, head.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

function detailsOf({ name, note, problem, accuracy, speed }) {
  const lines = [
    note && `Note: ${note}`,
    problem && `PROBLEM: ${problem}`,
    accuracy?.problem && `PROBLEM: ${accuracy.problem}`,
    speed?.problem && `PROBLEM with the speed: ${speed.problem}`,
  ];
  const lists = {
    "Read wrongly": accuracy?.misread,
    "Broken files": accuracy?.broken,
    "Could not write": accuracy?.writeProblems,
    "Lost most often": accuracy?.mostLost,
  };
  for (const [title, list] of Object.entries(lists)) {
    const items = Object.entries(list ?? {}).map(([key, value]) => `${key} (${value})`);
    lines.push(items.length > 0 && `${title}: ${items.join("; ")}`);
  }
  const text = lines.filter(Boolean).map((line) => `- ${line}`);
  return `### ${name}\n\n${text.join("\n") || "- Nothing to note"}`;
}

/** What differs from the earlier result. Speed only counts when it differs by a quarter. */
function changesOf(result, previous) {
  const changes = [];
  for (const entry of result.libraries) {
    const before = previous.libraries.find(({ id }) => id === entry.id);
    if (before === undefined) {
      changes.push(`${entry.name}: new in the comparison`);
      continue;
    }
    const differences = [
      ["version", before.version, entry.version],
      ["files read", before.accuracy?.filesRead, entry.accuracy?.filesRead],
      ["kept %", before.accuracy?.keptPercent, entry.accuracy?.keptPercent],
      ["size to read", before.size?.read, entry.size?.read],
      ["size of both", before.size?.both, entry.size?.both],
      ...Object.entries(entry.accuracy?.unusual ?? {}).map(([name, value]) => [
        name,
        before.accuracy?.unusual?.[name],
        value,
      ]),
    ].filter(([, from, to]) => from !== to);
    for (const mode of ["read", "write"]) {
      const from = before.speed?.[mode];
      const to = entry.speed?.[mode];
      if (from !== undefined && to !== undefined && Math.abs(to / from - 1) >= 0.25) {
        differences.push([`ms to ${mode}`, from, to]);
      }
    }
    for (const [what, from, to] of differences) {
      changes.push(`${entry.name}: ${what} ${cell(from)} → ${cell(to)}`);
    }
  }
  return changes;
}

export function reportOf(result, previous) {
  const { libraries } = result;
  const measured = libraries.filter(({ accuracy }) => accuracy?.unusual !== undefined);
  const documents = Object.keys(measured[0]?.accuracy.unusual ?? {});
  const parts = [
    `# Comparison of ${result.date} (Node.js ${result.node})`,
    table(
      [
        "Library",
        "Downloads a week",
        "Files read",
        "Values kept",
        "Read 10,000 points",
        "Write them",
        "Size to read",
        "Size of both",
      ],
      libraries.map(rowOf),
    ),
    "## Unusual documents",
    table(
      ["Document", ...measured.map(({ id }) => id)],
      documents.map((name) => [name, ...measured.map((entry) => entry.accuracy.unusual[name])]),
    ),
    "## Details",
    ...libraries.map(detailsOf),
  ];
  if (previous !== undefined) {
    const changes = changesOf(result, previous);
    parts.push(
      `## Changes since ${previous.date}`,
      changes.map((change) => `- ${change}`).join("\n") || "None.",
    );
    if (previous.node !== result.node) {
      parts.push(`Node.js was ${previous.node}, so the times cannot be compared exactly.`);
    }
  }
  return parts.join("\n\n");
}
