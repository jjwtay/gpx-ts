---
"@gpx-ts/parser": patch
"@gpx-ts/extensions": patch
"@gpx-ts/gpx10": patch
"@gpx-ts/gpx11": patch
---

`@xmlez/adapter` is now 0.18. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.18 as well, so that there is one version of it.

- `parseGpx` takes less time: about 10% less with `fastXmlParserAdapter` and 20% less with `saxAdapter`. The parsers are about 0.4 kB larger (minified and compressed).
- `fastXmlParserAdapter` 0.18 reads files that start with `<?xml-stylesheet …?>`, and more kinds of `<!DOCTYPE>`. They were errors.
- The new `@xmlez/adapter-sax` can be passed too. `parseGpx` takes about half the time with it. It needs Node.js 22 or later, and is stricter about XML that is not well-formed.
- An attribute named `__proto__` is reported or kept like any other, where it was lost. `fastXmlParserAdapter` still drops it.
