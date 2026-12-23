# GPX versions

gpx-ts reads the two versions of GPX that are in use:

- **GPX 1.1**, of 2004, which nearly all current devices and apps write. Typed
  by [`@gpx-ts/gpx11`](/packages/gpx11).
- **GPX 1.0**, of 2002. Typed by [`@gpx-ts/gpx10`](/packages/gpx10).

## What is different

|                              | GPX 1.0                                  | GPX 1.1                       |
| ---------------------------- | ---------------------------------------- | ----------------------------- |
| Name, author and so on       | On `<gpx>` itself                        | In `<metadata>`               |
| Links                        | One, as `<url>` and `<urlname>`          | Any number of `<link>`        |
| Email address                | Text                                     | An `id` and a `domain`        |
| Speed and course of a point  | `<speed>` and `<course>` in track points | None: an extension has to     |
| Elements of other schemas    | Beside those of GPX: `content`           | In `<extensions>`             |
| `<type>` of a track or route | None                                     | Has one                       |
| Copyright                    | None                                     | `<copyright>` in `<metadata>` |

`parseGpx` does not convert one to the other: each document has the types of
its own version. To work with one set of types, convert what you parsed with
[`toGpx11`](/packages/parser#converting-gpx-1-0-to-gpx-1-1).

## How the version is detected

By the XML namespace of the `<gpx>` element. `parseGpx` and `detectGpxVersion`
of [`@gpx-ts/parser`](/packages/parser) follow that, and look at the `version`
attribute only when there is no GPX namespace. The
[parser's page](/packages/parser#which-version-a-document-is) has the rule.

## Where the types come from

The schemas are committed under `schemas/`, as published:

| Schema  | Source                                      |
| ------- | ------------------------------------------- |
| GPX 1.0 | `http://www.topografix.com/GPX/1/0/gpx.xsd` |
| GPX 1.1 | `http://www.topografix.com/GPX/1/1/gpx.xsd` |

`npm run generate` rebuilds the types and the parsers from them.
