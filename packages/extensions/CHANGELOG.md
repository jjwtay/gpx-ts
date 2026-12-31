# @gpx-ts/extensions

## 0.4.0

### Minor Changes

- 7a7d599: Every version of `@xmlez/adapter` from 0.21.1 up to 1.0 is accepted, where it was only 0.20. Update the adapter that you pass, such as `@xmlez/adapter-sax`, to 0.21.1 or later. From then on you can update it without waiting for a new version of these packages. What is read and written stays the same.

## 0.3.0

### Minor Changes

- 5d07728: `@xmlez/adapter` is now 0.20. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.20 as well, so that there is one version of it. What is read and written stays the same.

## 0.2.2

### Patch Changes

- d53d057: `readCache` tells `onReport` of the `xsi:type` of an element with `xsi:nil="true"`, which is lost, with the reason `unknownAttribute`. What is read and written stays the same.
- 3938e0c: `@xmlez/adapter` is now 0.18. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.18 as well, so that there is one version of it.

  - `parseGpx` takes less time: about 10% less with `fastXmlParserAdapter` and 20% less with `saxAdapter`. The parsers are about 0.4 kB larger (minified and compressed).
  - `fastXmlParserAdapter` 0.18 reads files that start with `<?xml-stylesheet …?>`, and more kinds of `<!DOCTYPE>`. They were errors.
  - The new `@xmlez/adapter-sax` can be passed too. `parseGpx` takes about half the time with it. It needs Node.js 22 or later, and is stricter about XML that is not well-formed.
  - An attribute named `__proto__` is reported or kept like any other, where it was lost. `fastXmlParserAdapter` still drops it.

## 0.2.1

### Patch Changes

- 9295c3d: Reading GPX is faster: the parsers are generated again with xmlez 0.15, and go through the children of an element once. What they read and write, the errors, the reports and the types stay the same.

  `@xmlez/adapter` is now 0.15. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.15 as well, so that there is one version of it.

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- c671d1c: First release: `sensorsOf` reads heart rate, cadence, power, temperature and so on from the extensions of a point, and there are typed readers and writers for the extension schemas of Garmin, TopoGrafix and Groundspeak.
