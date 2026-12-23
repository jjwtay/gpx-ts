# @gpx-ts/parser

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
