---
"@gpx-ts/parser": minor
---

`toGpx11` converts GPX 1.0 to GPX 1.1 and reports what GPX 1.1 has no place for. Several `<extensions>` in one element are read as one, unless the new read option `repeatedExtensions` is `"error"`. `buildGpx` declares the namespaces of extensions once, on the root element.
