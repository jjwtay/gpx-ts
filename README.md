<h1 align="center">
  <!-- One image with its own background: GitHub picks <picture> sources by the
       color scheme of the browser, which can differ from the GitHub theme. -->
  <img src="docs/public/logo-banner.svg" alt="gpx-ts" height="120">
</h1>

Typed GPX for TypeScript: types generated from the GPX schemas, and a parser
and builder that reads each document as the version it is.

## Documentation

Everything is at **[jjwtay.github.io/gpx-ts](https://jjwtay.github.io/gpx-ts/)**:

- [Introduction](https://jjwtay.github.io/gpx-ts/guide/introduction): what the packages are for
- [Getting started](https://jjwtay.github.io/gpx-ts/guide/getting-started): install, parse, build
- [Coming from togeojson or gpxjs](https://jjwtay.github.io/gpx-ts/guide/coming-from): what changes
- [GPX versions](https://jjwtay.github.io/gpx-ts/guide/versions): GPX 1.0 and 1.1
- [Files that are not valid GPX](https://jjwtay.github.io/gpx-ts/guide/read-options): what is forgiven, and how to turn it off
- [API reference](https://jjwtay.github.io/gpx-ts/api/): every export
- [Contributing](https://jjwtay.github.io/gpx-ts/guide/contributing): commands, generated code, releases

## Packages

| Package                                     | What it is                                                        | Documentation                                                                                                       |
| ------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`@gpx-ts/parser`](packages/parser)         | Parses GPX into typed objects, and builds it                      | [Guide](https://jjwtay.github.io/gpx-ts/packages/parser), [API](https://jjwtay.github.io/gpx-ts/api/parser)         |
| [`@gpx-ts/extensions`](packages/extensions) | Reads and writes extensions: heart rate, power, styles, geocaches | [Guide](https://jjwtay.github.io/gpx-ts/packages/extensions), [API](https://jjwtay.github.io/gpx-ts/api/extensions) |
| [`@gpx-ts/geojson`](packages/geojson)       | Converts GPX to GeoJSON and back                                  | [Guide](https://jjwtay.github.io/gpx-ts/packages/geojson), [API](https://jjwtay.github.io/gpx-ts/api/geojson)       |
| [`@gpx-ts/stats`](packages/stats)           | Distance, duration, speed and climb of tracks and routes          | [Guide](https://jjwtay.github.io/gpx-ts/packages/stats), [API](https://jjwtay.github.io/gpx-ts/api/stats)           |
| [`@gpx-ts/gpx11`](packages/gpx11)           | Types for GPX 1.1                                                 | [Guide](https://jjwtay.github.io/gpx-ts/packages/gpx11), [API](https://jjwtay.github.io/gpx-ts/api/gpx11)           |
| [`@gpx-ts/gpx10`](packages/gpx10)           | Types for GPX 1.0                                                 | [Guide](https://jjwtay.github.io/gpx-ts/packages/gpx10), [API](https://jjwtay.github.io/gpx-ts/api/gpx10)           |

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
namespace or a `creator`. A value or a point that cannot be read is left out, and
the rest is kept. Pass `onReport` to be told what is left out, or
`errors: "throw"` to stop at the first error:

```ts
parseGpx(xml, fastXmlParserAdapter, {
  onReport: ({ path, message }) => console.warn(path, message),
});
parseGpx(xml, fastXmlParserAdapter, { errors: "throw" });
```

See [`@gpx-ts/parser`](packages/parser#files-that-are-not-valid-gpx) for all of
it, and for how to forgive nothing.

`toGpx11` converts a GPX 1.0 document, so that a program can work with the types
of GPX 1.1 only.

To put a file on a map, `toGeoJson` of [`@gpx-ts/geojson`](packages/geojson)
converts it, with the times and sensor values. `fromGeoJson` is the way back.

For how far, how long and how high, there is `trackStats` of
[`@gpx-ts/stats`](packages/stats).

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
