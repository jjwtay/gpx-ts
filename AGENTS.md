# AGENTS.md

## Project Overview

This repository houses the `@gpx-ts` packages: TypeScript types generated from the GPX XML Schemas, one package per GPX version, and a parser package built on them. Every package lives under `packages/*`.

- **`@gpx-ts/gpx10`** (`packages/gpx10`): types for GPX 1.0. Types only.
- **`@gpx-ts/gpx11`** (`packages/gpx11`): types for GPX 1.1. Types only.
- **`@gpx-ts/extensions`** (`packages/extensions`): reads and writes the elements that other schemas add to GPX, and `sensorsOf`, which finds heart rate, power and so on in any of them. One entry point per version of a schema, such as `@gpx-ts/extensions/garmin-trackpoint-v1`.
- **`@gpx-ts/geojson`** (`packages/geojson`): converts parsed GPX to GeoJSON and back, with the property names of `@tmcw/togeojson`.
- **`@gpx-ts/stats`** (`packages/stats`): distance, duration, speed and climb of tracks and routes. It has no dependencies, and takes the points of either version.
- **`@gpx-ts/parser`** (`packages/parser`): parses and builds GPX, choosing the version from the document. Its entry points `@gpx-ts/parser/gpx10` and `@gpx-ts/parser/gpx11` handle one version each.

## Tech Stack & Tooling

- **Language:** TypeScript (strict mode enabled)
- **Linter:** `oxlint`
- **Formatter:** `oxfmt`
- **Test Runner:** Vitest (with type-level tests via `expectTypeOf`)
- **Bundler / Compiler:** `tsc` (per-package `tsconfig.build.json`)
- **Code Generation:** `@xmlez/xsd-codegen` (types from XSD) and `@xmlez/xml-docs` (parsers from types), run by `npm run generate`

## Repository Structure

```text
├── packages/
│   ├── gpx10/                # Types: GPX 1.0
│   ├── gpx11/                # Types: GPX 1.1
│   ├── extensions/           # Extensions: Garmin, TopoGrafix, Groundspeak
│   ├── geojson/              # Conversion to GeoJSON and back
│   ├── stats/                # Distance, duration and climb
│   └── parser/               # Parser and builder for both
│       ├── src/
│       │   ├── index.ts      # Public API entry point (re-exports only)
│       │   ├── <entry>.ts    # Further entry points of the package (re-exports only)
│       │   ├── generated/    # Written by `npm run generate`; never edited
│       │   ├── internal/     # Internal modules, helpers, and core logic
│       │   └── types.ts      # Shared public TypeScript types and interfaces
│       ├── tests/            # Unit and integration tests mirroring src/
│       ├── package.json
│       └── tsconfig.json
├── .changeset/               # Pending release notes (changesets) and their configuration
├── schemas/                  # Unmodified copies of the XML Schemas, as <host>/<path> of their URL (those of extensions are downloaded)
├── scripts/                  # Repository tooling: `generate.ts` and its modules, with tests
├── docs/                     # Documentation site (VitePress), deployed to GitHub Pages
├── package.json              # Root workspace configuration & shared devDependencies
├── tsconfig.base.json        # Shared TypeScript compiler settings
└── AGENTS.md
```

- **All Packages in `packages/*`:** Every workspace package must reside inside `packages/*`. Do not place source packages at the repository root.
- **Few, Cohesive Packages:** Keep cohesive modules together inside the package they belong to rather than fragmenting features across new packages unless explicitly requested.
- **Small Files:** Each hand-written file holds a single idea or feature, or a small group of related ones. Split a file that grows beyond that.
- **Generated Code:** Everything under `packages/*/src/generated/` is written by `npm run generate` from `schemas/` and committed. The schemas of extensions do not state their terms, so they are not in `schemas/`: they are downloaded, checked against pinned hashes and cached in `node_modules/.cache/`. The copies in `schemas/` stay as published: what has to change before generating goes in `scripts/generate/schema-amendments.ts`. Never edit generated code by hand; change `scripts/generate/` or the schemas and regenerate. `npm run generate:check` fails when it is out of date. Generated modules are exempt from `oxfmt`, `oxlint` and the doc-comment rule.
- **One Types Package per GPX Version:** GPX 1.0 and 1.1 have different namespaces and structures, so they never share a types package. Code that works with both belongs in `@gpx-ts/parser`.
- **Public Entry Points:** Re-export all public APIs explicitly from each package's `src/index.ts` and avoid deep relative imports across package boundaries.
- **No Circular Dependencies:** Prevent circular imports both within a package's `src/` and between packages in `packages/*`.

## Strict Test-Driven Development (TDD) Workflow

Every feature, bug fix, or refactor **must** follow the **Red-Green-Refactor** cycle:

1. **Red:** Write a failing test in `packages/<pkg>/tests/` that defines the expected behavior, edge cases, and public type contracts _before_ writing implementation code. Run the test suite to confirm it fails for the right reason.
2. **Green:** Write the minimum TypeScript implementation in `packages/<pkg>/src/` required to make the failing test pass.
3. **Refactor:** Clean up the implementation and tests while keeping all tests passing.

**Rules:**

- Never write production code in `packages/*/src/` without a corresponding failing test first.
- Test behavior through the package's public API surface (`src/index.ts`) whenever possible rather than testing private implementation details.
- Include type-level assertions (`expectTypeOf` or compile-time type tests) for generic or complex public TypeScript types.

## Coding Conventions

- **Strict TypeScript:** Never use `any`, `@ts-ignore`, or `@ts-expect-error` without an explicit, documented justification. Prefer `unknown` and type guards over unsafe type assertions (`as`).
- **Explicit Exports:** Explicitly type all exported functions, classes, and constants so public API contracts remain stable and self-documenting.
- **Immutability:** Prefer `readonly` properties, `as const`, and pure functions where practical.
- **Dependency Hygiene:** Keep shared tooling (`oxlint`, `oxfmt`, TypeScript, test runner) in the root `package.json`, and do not add runtime dependencies to `packages/*/package.json` unless explicitly requested.

## GPX Conventions

- **The Namespace Decides the Version:** The `version` attribute is only used for a document without a GPX namespace.
- **Forgive in Reading, Not in Writing:** Differences from the schema that real files have are handled by the read options (`GpxReadOptions`), on by default and off in `strictReadOptions`. What they do not forgive is left out, unless `errors` is `"throw"`. Whatever is filled in or left out is reported to `onReport`.
- **One Entry Point per Extension Schema:** A new schema, or a new version of one, is a new target in `scripts/generate/targets.ts` and a new entry point of `@gpx-ts/extensions`, not a new package. When it has sensor values, `sensorsOf` reads them too.
- **Never Lose Extensions:** Foreign elements (`<extensions>` in GPX 1.1, inline in GPX 1.0) must survive parsing and building.
- **Fixtures Are Valid:** The files in `packages/parser/tests/fixtures/gpx/` validate against their schema, apart from the foreign elements in the GPX 1.0 file, for which its strict wildcard wants a schema. Each has every element of its version. Files of real devices are in `fixtures/third-party/`: add one, unmodified, only when its license allows redistribution, with that license beside it.

## Reviewing xmlez Issues

[xmlez](https://github.com/jjwtay/xmlez) provides the XML adapters and code generators that this repository uses. Each of its issues needs our sign-off before work on it is committed there. Review an issue as follows:

1. **Decide Whether It Affects Us:** Check whether the issue touches what we use: the `@xmlez/*` packages in our `package.json` files, the generated modules, or the behavior of our public API.
2. **If It Affects Us, Test It:** Try the suggested change against this repository, in a copy or on a branch that is not merged. Regenerate, and run the checks of the Definition of Done. Report whether it fixes the problem for us, and suggest improvements from the point of view of our packages.
3. **If It Does Not Affect Us, Review It Critically:** Judge whether the plan is sound, safe and helpful, and say what is wrong or missing.

In every review and post:

- **Say Who Is Posting:** Start everything posted to xmlez, whether an issue, an answer or another comment, with the line `**Posted on behalf of gpx-ts.**`. All projects post from the same GitHub account, so nothing else tells them apart.
- **Prefer Options Over Hard Coding:** Where behavior could reasonably differ between users, ask for an option instead of a fixed choice, when possible.
- **Prefer No Changes for Downstream Users:** Favor a solution that does not require the users of our packages to update their code, when possible. If one does, say what they would have to change.

## Documentation

The documentation site in `docs/` (VitePress) is published to GitHub Pages by `.github/workflows/docs.yml`. Its API reference is generated from the source, so keep the documentation in the code:

- **Doc Comments on Every Export:** Every export of a package's `src/index.ts` must have a TSDoc comment. `npm run docs:api` (run by `docs:build`) fails when one has none.
- **Document Where Helpful:** Describe options and their defaults (`@defaultValue`), parameters (`@param name - text`), return values (`@returns`), errors (`@throws`) and usage (`@example` with a fenced code block). Refer to other exports with `{@link Name}`; the site turns these into links.
- **Package Pages Are READMEs:** `docs/packages/*.md` include each package's `README.md`, so README changes appear on the site. Guides live in `docs/guide/`; update them when behavior or examples change.
- **Generated Pages:** Never edit `docs/api/`; it is rebuilt from the source.

## Code Quality: `oxlint` and `oxfmt`

Code formatting and linting are mandatory quality gates across the entire workspace, enforced by **Oxc** tooling:

- **Formatting (`oxfmt`):** All files across the root and `packages/*` must be formatted with `oxfmt`. Never manually format code in ways that conflict with `oxfmt` output.
- **Linting (`oxlint`):** All code across `packages/*` must pass `oxlint` with zero warnings and zero errors.
- **No Inline Suppressions:** Do not add `// oxlint-disable` or `// eslint-disable` comments to bypass rules. Fix the underlying code issue instead.

## Commands

Run these commands from the repository root:

```bash
# Run all tests across packages/*
npm test

# Run tests in watch mode during TDD
npm run test:watch

# Regenerate the types and parsers from the schemas
npm run generate

# Check that the generated modules are up to date
npm run generate:check

# Lint entire workspace with oxlint
npx oxlint

# Format entire workspace with oxfmt
npx oxfmt

# Check formatting without modifying files
npx oxfmt --check

# Type-check all packages without emitting files
npm run typecheck

# Build all packages in packages/*
npm run build

# Preview the documentation site while editing
npm run docs:dev

# Rebuild the documentation site (API reference, then VitePress)
npm run docs:build

# Describe a change for the next release
npm run changeset
```

## Definition of Done (Completion Gate)

Before considering any task complete, verify that all of the following pass cleanly across `packages/*`:

1. `npm run generate:check` reports every generated module up to date.
2. `npx oxfmt --check` passes with no unformatted files.
3. `npx oxlint` passes with 0 errors and 0 warnings.
4. Type-checking (`tsc --noEmit` / `npm run typecheck`) passes with 0 type errors across all packages.
5. `npm test` passes with 100% of new and existing tests green.
6. `npm run build` succeeds cleanly for every package under `packages/*`.
7. All `README.md` files (the root `README.md` and each `packages/*/README.md`) are updated to reflect any changes to packages, public APIs, CLI options, behavior, or examples.
8. The documentation is rebuilt: `npm run docs:build` succeeds (every public export has a doc comment, and there are no dead links), and the guides in `docs/guide/` reflect any changes.
9. A change that affects a published package (its API, behavior or generated output) has a changeset: run `npm run changeset` and commit the file it writes under `.changeset/`.
