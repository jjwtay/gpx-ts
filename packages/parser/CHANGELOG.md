# @gpx-ts/parser

## 0.4.0

### Minor Changes

- 7a7d599: Every version of `@xmlez/adapter` from 0.21.1 up to 1.0 is accepted, where it was only 0.20. Update the adapter that you pass, such as `@xmlez/adapter-sax`, to 0.21.1 or later. From then on you can update it without waiting for a new version of these packages. What is read and written stays the same.

### Patch Changes

- Updated dependencies [7a7d599]
  - @gpx-ts/extensions@0.4.0
  - @gpx-ts/gpx10@0.4.0
  - @gpx-ts/gpx11@0.4.0

## 0.3.0

### Minor Changes

- cb48c12: `parseGpxStream` reads a GPX document in pieces while it arrives, such as from `response.body`. Each piece is a small document with the next points, and `continues` says which track, segment or route goes on from the piece before. A file of 200,000 points no longer stops a page or a worker for seconds: a piece takes a few milliseconds to read.
- 5d07728: `@xmlez/adapter` is now 0.20. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.20 as well, so that there is one version of it. What is read and written stays the same.

### Patch Changes

- Updated dependencies [5d07728]
  - @gpx-ts/extensions@0.3.0
  - @gpx-ts/gpx10@0.3.0
  - @gpx-ts/gpx11@0.3.0

## 0.2.2

### Patch Changes

- d53d057: `readCache` tells `onReport` of the `xsi:type` of an element with `xsi:nil="true"`, which is lost, with the reason `unknownAttribute`. What is read and written stays the same.
- 3938e0c: `@xmlez/adapter` is now 0.18. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.18 as well, so that there is one version of it.

  - `parseGpx` takes less time: about 10% less with `fastXmlParserAdapter` and 20% less with `saxAdapter`. The parsers are about 0.4 kB larger (minified and compressed).
  - `fastXmlParserAdapter` 0.18 reads files that start with `<?xml-stylesheet …?>`, and more kinds of `<!DOCTYPE>`. They were errors.
  - The new `@xmlez/adapter-sax` can be passed too. `parseGpx` takes about half the time with it. It needs Node.js 22 or later, and is stricter about XML that is not well-formed.
  - An attribute named `__proto__` is reported or kept like any other, where it was lost. `fastXmlParserAdapter` still drops it.

- Updated dependencies [d53d057]
- Updated dependencies [3938e0c]
  - @gpx-ts/extensions@0.2.2
  - @gpx-ts/gpx10@0.2.2
  - @gpx-ts/gpx11@0.2.2

## 0.2.1

### Patch Changes

- 9295c3d: Reading GPX is faster: the parsers are generated again with xmlez 0.15, and go through the children of an element once. What they read and write, the errors, the reports and the types stay the same.

  `@xmlez/adapter` is now 0.15. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.15 as well, so that there is one version of it.

- Updated dependencies [9295c3d]
  - @gpx-ts/extensions@0.2.1
  - @gpx-ts/gpx10@0.2.1
  - @gpx-ts/gpx11@0.2.1

## 0.2.0

### Minor Changes

- e88c319: `parseGpx` now reads on past errors by default. A value that cannot be read, such as `<ele>high</ele>`, or a point without a position is left out, where it was an `XmlDataError` that lost the whole document. `errors: "report"` is the default, and no longer needs `onReport`.

  **To keep what it did before,** pass `errors: "throw"`. Do so wherever you pass `read: strictReadOptions` as well: without it, what the strict options do not forgive is now left out, unless it is wrong with the root element. Pass `onReport` to be told what is left out.

### Patch Changes

- @gpx-ts/extensions@0.2.0
  - @gpx-ts/gpx10@0.2.0
  - @gpx-ts/gpx11@0.2.0

## 0.1.0

### Minor Changes

- 9e2e2d6: First release: types for GPX 1.0 and GPX 1.1 generated from their schemas, and a parser and builder that reads each document as the version it is. All packages are ES modules only.
- 4dc06a6: `toGpx11` converts GPX 1.0 to GPX 1.1 and reports what GPX 1.1 has no place for. Several `<extensions>` in one element are read as one, unless the new read option `repeatedExtensions` is `"error"`. `buildGpx` declares the namespaces of extensions once, on the root element.

### Patch Changes

- Updated dependencies [c671d1c]
- Updated dependencies [9e2e2d6]
  - @gpx-ts/extensions@0.1.0
  - @gpx-ts/gpx10@0.1.0
  - @gpx-ts/gpx11@0.1.0
