---
"@gpx-ts/parser": patch
"@gpx-ts/extensions": patch
"@gpx-ts/gpx10": patch
"@gpx-ts/gpx11": patch
---

`@xmlez/adapter` is now 0.17. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.17 as well, so that there is one version of it.

The new `@xmlez/adapter-sax` can be passed too. `parseGpx` takes about half the time with it. It needs Node.js 22 or later, and is stricter about XML that is not well-formed.
