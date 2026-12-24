---
"@gpx-ts/parser": patch
"@gpx-ts/extensions": patch
"@gpx-ts/gpx10": patch
"@gpx-ts/gpx11": patch
---

Reading GPX is faster: the parsers are generated again with xmlez 0.15, and go through the children of an element once. What they read and write, the errors, the reports and the types stay the same.

`@xmlez/adapter` is now 0.15. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.15 as well, so that there is one version of it.
