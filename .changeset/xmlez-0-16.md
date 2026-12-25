---
"@gpx-ts/parser": patch
"@gpx-ts/extensions": patch
"@gpx-ts/gpx10": patch
"@gpx-ts/gpx11": patch
---

`readCache` tells `onReport` of the `xsi:type` of an element with `xsi:nil="true"`, which is lost, with the reason `unknownAttribute`. What is read and written stays the same.
