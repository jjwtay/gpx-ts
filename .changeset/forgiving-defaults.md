---
"@gpx-ts/parser": minor
---

`parseGpx` now reads on past errors by default. A value that cannot be read, such as `<ele>high</ele>`, or a point without a position is left out, where it was an `XmlDataError` that lost the whole document. `errors: "report"` is the default, and no longer needs `onReport`.

**To keep what it did before,** pass `errors: "throw"`. Do so wherever you pass `read: strictReadOptions` as well: without it, what the strict options do not forgive is now left out, unless it is wrong with the root element. Pass `onReport` to be told what is left out.
