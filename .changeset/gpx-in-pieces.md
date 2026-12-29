---
"@gpx-ts/parser": minor
---

`parseGpxStream` reads a GPX document in pieces while it arrives, such as from `response.body`. Each piece is a small document with the next points, and `continues` says which track, segment or route goes on from the piece before. A file of 200,000 points no longer stops a page or a worker for seconds: a piece takes a few milliseconds to read.
