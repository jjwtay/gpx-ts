# @gpx-ts/parser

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
