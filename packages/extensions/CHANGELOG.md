# @gpx-ts/extensions

## 0.2.1

### Patch Changes

- 9295c3d: Reading GPX is faster: the parsers are generated again with xmlez 0.15, and go through the children of an element once. What they read and write, the errors, the reports and the types stay the same.

  `@xmlez/adapter` is now 0.15. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.15 as well, so that there is one version of it.

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- c671d1c: First release: `sensorsOf` reads heart rate, cadence, power, temperature and so on from the extensions of a point, and there are typed readers and writers for the extension schemas of Garmin, TopoGrafix and Groundspeak.
