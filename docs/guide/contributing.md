# Contributing

gpx-ts is an npm workspaces monorepo: every package lives in `packages/*`,
and this site lives in `docs/`. The conventions are in
[AGENTS.md](https://github.com/jjwtay/gpx-ts/blob/main/AGENTS.md); in short,
changes are test-driven, strictly typed, linted with oxlint and formatted
with oxfmt.

## Commands

```sh
npm install
npm run generate    # types from the schemas, then parsers from the types
npm test            # vitest: runtime and type-level tests
npm run typecheck   # tsc --noEmit for every package and the scripts
npm run lint        # oxlint, zero warnings
npm run format      # oxfmt
npm run build       # tsc -> packages/*/dist
npm run docs:build  # this site, into docs/.vitepress/dist
npm run check       # all of the above, as CI runs them
```

`.github/workflows/ci.yml` runs `npm run check` on every pull request and on
every push to `main`.

## Generated code

Everything under `packages/*/src/generated/` is written by
`npm run generate` and committed. Do not edit it; change the generator
(`scripts/generate/`), or update `@xmlez/xsd-codegen` and `@xmlez/xml-docs`,
and run the script again. `npm run generate:check`, part of `npm run check`,
fails when the committed modules are out of date.

The packages accept `@xmlez/adapter` from the version that generated the parsers
up to 1.0, such as `>=0.21.1 <1.0.0`: xmlez
[promises](https://github.com/jjwtay/xmlez#versions) that parsers which an
earlier version generated keep working until then. When an update of
`@xmlez/xml-docs` changes the generated parsers, raise the lower limit to that
version in every `packages/*/package.json` that has it, and in the README of
`@gpx-ts/parser`. When it changes nothing, leave the limit as it is.

The schemas in `schemas/<host>/<path>` are unmodified copies of the published
files, laid out by their URL. To add a schema, save it at the path of its URL
and add a target to `scripts/generate/targets.ts`.

The schemas of the extensions do not say under which terms they can be copied,
so they are not in the repository. `npm run generate` and
`npm run generate:check` download them the first time and keep them in
`node_modules/.cache/`, so they need the network once after each `npm ci`. The
SHA-256 of each is pinned in `scripts/generate/downloaded-schemas.ts`, and
generation fails when the published file is another one.

Where a schema needs a change before the types are generated,
`scripts/generate/schema-amendments.ts` makes it, and the copy stays as
published. So far that is only the prefix that
the builders write, such as `gpxtpx`.

## Releasing

All `@gpx-ts/*` packages share one version, managed with
[changesets](https://github.com/changesets/changesets):

```sh
npm run changeset   # describe a change that should be released; commit the file
npm run version     # apply pending changesets: versions, changelogs, lockfile
npm run release     # npm run check, then publish what is not on npm yet
```

Packages are published with only `dist`. In this repository each package's
`exports` also has a `@gpx-ts/source` condition pointing at its TypeScript
source, so that tests never need a build; `scripts/source-condition.ts`
removes it from `package.json` while a package is packed (`prepack`) and
puts it back afterwards (`postpack`).

## Test fixtures

`packages/parser/tests/fixtures/gpx/` has a file for each version with every
element of it. They are valid, except
that the GPX 1.0 schema wants a schema for elements of other namespaces too, and
those in the file have none. A round trip must give back the same GPX:
every element, attribute and value.

`third-party/` beside it holds unmodified files of real devices and programs,
with a README and the license of each source. Add a file there only when its
license allows redistribution, and list it in `third-party-files.ts`: in
`THIRD_PARTY_FILES` when the strict read options read it, in
`SLOPPY_THIRD_PARTY_FILES` when only the default ones do, and in
`BROKEN_THIRD_PARTY_FILES` when it has points without a position.
