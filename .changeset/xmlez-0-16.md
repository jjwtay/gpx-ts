---
"@gpx-ts/parser": patch
"@gpx-ts/extensions": patch
"@gpx-ts/gpx10": patch
"@gpx-ts/gpx11": patch
---

`readCache` tells `onReport` of the `xsi:type` of an element with `xsi:nil="true"`, which is lost, with the reason `unknownAttribute`. What is read and written stays the same.

`@xmlez/adapter` is now 0.16. Update the adapter that you pass, such as `@xmlez/adapter-fast-xml-parser`, to 0.16 as well, so that there is one version of it.
