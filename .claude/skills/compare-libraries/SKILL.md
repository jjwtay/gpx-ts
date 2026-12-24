---
name: compare-libraries
description: Compare the @gpx-ts packages with the other JavaScript and TypeScript GPX libraries on npm (togeojson, gpxjs, format-gpx and others), by measuring accuracy, what survives writing, speed, browser size and downloads, and report what changed since the last run. Use this whenever the user asks how we compare with competitors or alternatives, whether we are still the most accurate, the slowest or the largest, whether there are new GPX libraries, or wants to rerun, refresh or update the library comparison or benchmark, even when they only say "run the comparison again".
argument-hint: "[library ids]"
---

# Compare gpx-ts with other libraries

The scripts measure the latest npm releases, ours included, so the result is what a user who installs today gets. Changes in the working tree are not measured. The aim is an honest picture that shows where to improve, so look as hard at what we do badly as at what we do well.

## 1. Look for new libraries

```bash
node .claude/skills/compare-libraries/scripts/find.mjs
```

This lists packages about GPX with 100 or more downloads a week that are not known yet. Most only use GPX, such as map plugins and applications. Look at the ones that read or write GPX for other programs, and check their README and exports (`npm view <name>`) before deciding.

- **Comparable:** add it to `LIBRARIES` in `scripts/libraries.mjs`, with an adapter in `scripts/adapters/`. `scripts/measure.mjs` says what an adapter exports. Use the library as its README says, and in its most forgiving mode if it has one, because that is what makes the comparison fair.
- **Looked at and not comparable:** add it to `NOT_COMPARED` with the reason, so that it does not come up again.

## 2. Measure

```bash
node .claude/skills/compare-libraries/scripts/compare.mjs
```

This takes about a minute and a half. Keep the computer otherwise idle, since the times depend on it. It installs everything in a temporary folder without install scripts, prints the report, and saves the numbers as `results/<date>.json`. A second run on the same day replaces the first. For a try, `--no-save` saves nothing, and `--only gpx-ts,gpxjs` measures only some and never saves.

## 3. Check what looks wrong

A surprising number is more often a mistake of the comparison than of a library. Before reporting one, find its cause:

- **PROBLEM, "failed" or a sudden drop:** a new release may have changed its API. Read its changelog, and correct the adapter if that is the cause.
- **"Values kept" fell:** "Lost most often" says which values. Compare one written file with its original by hand. The judge (`scripts/judge.mjs`) already ignores differences that mean the same, such as `4.460` and `4.46`; if it finds a new one of these, correct the judge.
- **Speed changed:** run it again. Differences below a quarter are noise, and are not listed as changes.
- **We got worse:** this is the most important finding. Find the release that caused it.

## 4. Report

Start with the verdict in one or two sentences: where we lead, and where we are behind. Then give:

1. **What changed** since the last result, for us and for the others, and new libraries.
2. **The table** of the main numbers, with only the columns that matter for the findings.
3. **Where we are behind**, each with what could be done about it, the most useful first.

Then ask which of these to work on. Do not start on them, and do not post the results anywhere. If the results contradict what `docs/guide/coming-from.md` or a README says, tell the user.

Say these limits when they matter to a conclusion:

- The files are the fixtures of our own parser, which we developed against. This favors us.
- "Files read" and the table of unusual documents only count points. They do not check the values.
- "Values kept" is only measured for libraries that write GPX. It counts every value the same, so files with many points weigh the most.
- Speed is measured in Node.js with one made-up track. Libraries that need a DOM use the one in `scripts/libraries.mjs`, and would be faster or slower with that of a browser.
- Size is that of reading in a browser, and of reading and writing. Ours is with `@xmlez/adapter-domparser`.

## 5. Keep the result

The files in `results/` are the history that the next run is compared with, so they belong in the repository. Offer to commit the new one, together with changes to the scripts. No changeset is needed, since nothing published changes.
