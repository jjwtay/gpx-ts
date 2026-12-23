# gpx-ts

Typed GPX for TypeScript: types generated from the GPX schemas, and a parser
and builder that reads each document as the version it is.

**Documentation: [jjwtay.github.io/gpx-ts](https://jjwtay.github.io/gpx-ts/)**. Start with
[Getting started](https://jjwtay.github.io/gpx-ts/guide/getting-started), or look
something up in the [API reference](https://jjwtay.github.io/gpx-ts/api/).

## Packages

| Package                                     | What it is                                                        |
| ------------------------------------------- | ----------------------------------------------------------------- |
| [`@gpx-ts/parser`](packages/parser)         | Parses GPX into typed objects, and builds it                      |
| [`@gpx-ts/extensions`](packages/extensions) | Reads and writes extensions: heart rate, power, styles, geocaches |
| [`@gpx-ts/geojson`](packages/geojson)       | Converts GPX to GeoJSON and back                                  |
| [`@gpx-ts/gpx11`](packages/gpx11)           | Types for GPX 1.1                                                 |
| [`@gpx-ts/gpx10`](packages/gpx10)           | Types for GPX 1.0                                                 |

```ts
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { parseGpx } from "@gpx-ts/parser";

const document = parseGpx(xml, fastXmlParserAdapter);
if (document.version === "1.1") {
  document.gpx; // Gpx of @gpx-ts/gpx11
} else {
  document.gpx; // Gpx of @gpx-ts/gpx10
}
```

The packages are ES modules only, for `import` and `import()`; `require` does
not work.

In a web page use `domParserAdapter` of `@xmlez/adapter-domparser`, which uses
the XML parser of the browser. See
[Choosing an XML adapter](packages/parser#choosing-an-xml-adapter).

Heart rate, power and the like are in extensions of other schemas.
`@gpx-ts/extensions` reads them, whichever device wrote the file:

```ts
import { sensorsOf } from "@gpx-ts/extensions";

const { heartRate, power } = sensorsOf(point);
```

Files that are not quite valid GPX are read too, such as one without a
namespace or a `creator`. Pass `{ read: strictReadOptions }` to forgive
nothing; see [`@gpx-ts/parser`](packages/parser#files-that-are-not-valid-gpx).

`toGpx11` converts a GPX 1.0 document, so that a program can work with the types
of GPX 1.1 only.

To put a file on a map, `toGeoJson` of [`@gpx-ts/geojson`](packages/geojson)
converts it, with the times and sensor values. `fromGeoJson` is the way back.

## How it is put together

- `schemas/` holds unmodified copies of the published XML Schemas, laid out
  by their URL. Those of the extensions do not say under which terms they can be
  copied, so `npm run generate` downloads them.
- `npm run generate` writes the types of each version from its schema with
  [`@xmlez/xsd-codegen`](https://github.com/jjwtay/xmlez), into
  `packages/<version>/src/generated/`, and the parser of each version from
  those types with `@xmlez/xml-docs`, into `packages/parser/src/generated/`.
- `@gpx-ts/parser` adds the detection of the version on top, and the reading
  of files that are not quite valid.

## Development

```sh
npm install
npm run generate    # types from the schemas, then parsers from the types
npm test            # vitest: runtime and type-level tests
npm run typecheck   # tsc --noEmit for every package and the scripts
npm run lint        # oxlint, zero warnings
npm run format      # oxfmt
npm run build       # tsc -> packages/*/dist
npm run docs:build  # the documentation site, into docs/.vitepress/dist
npm run check       # all of the above, as CI runs them
```

The conventions are in [AGENTS.md](AGENTS.md). Releases are versioned with
[changesets](https://github.com/changesets/changesets); see
[Contributing](docs/guide/contributing.md#releasing).

## License

[MIT](LICENSE). It covers the code of this repository, and not what
others wrote: the XML Schemas in `schemas/`, of
[TopoGrafix](https://www.topografix.com/gpx.asp), and the GPX files in
`packages/parser/tests/fixtures/third-party/`, which have their license beside them.
