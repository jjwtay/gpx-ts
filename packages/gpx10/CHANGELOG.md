# @gpx-ts/gpx10

## 0.2.1

### Patch Changes

- 9295c3d: Reading GPX is faster: the parsers are generated again with xmlez 0.15, and go through the children of an element once. What they read and write, the errors, the reports and the types stay the same.

  `@xmlez/adapter` is now 0.15. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.15 as well, so that there is one version of it.

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- 9e2e2d6: First release: types for GPX 1.0 and GPX 1.1 generated from their schemas, and a parser and builder that reads each document as the version it is. All packages are ES modules only.
