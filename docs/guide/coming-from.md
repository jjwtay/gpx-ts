# Coming from togeojson or gpxjs

What changes when a program moves to gpx-ts from
[`@tmcw/togeojson`](https://github.com/placemark/togeojson) or
[`@we-gold/gpxjs`](https://github.com/We-Gold/gpxjs). The comparison is with
their versions 7.1.4 and 1.2.1.

With either one, the XML parser is something that you pass in, as an _adapter_:
`domParserAdapter` in a web page, and `fastXmlParserAdapter` in Node.js. See
[Getting started](/guide/getting-started).

## From togeojson

```ts
// Before
import { gpx } from "@tmcw/togeojson";

const geojson = gpx(new DOMParser().parseFromString(xml, "text/xml"));
```

```ts
// After
import { toGeoJson } from "@gpx-ts/geojson";
import { parseGpx } from "@gpx-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const geojson = toGeoJson(parseGpx(xml, domParserAdapter));
```

The features, their order and the names of their properties are the same, such
as `coordinateProperties.times` and `heart`.
[What differs](/packages/geojson#coming-from-togeojson) is short.

**What you get:** the way back, with `fromGeoJson` and `buildGpx`, and the whole
document with its types. Files with a prefix, as in `<gpx:trkpt>`, are read too.

**Stay with togeojson** when you need KML or TCX, which gpx-ts does not read, or
when a map of GPX files is all that you need and the size of the bundle counts:
togeojson is the smaller one.

## From gpxjs

```ts
// Before
import { parseGPX, stringifyGPX } from "@we-gold/gpxjs";

const [file, error] = parseGPX(xml);
if (error) throw error;
const metres = file.tracks[0].distance.total;
const [text] = stringifyGPX(file);
```

```ts
// After
import { buildGpx, parseGpx, toGpx11 } from "@gpx-ts/parser";
import { trackStats } from "@gpx-ts/stats";
import { domParserAdapter } from "@xmlez/adapter-domparser";

const document = toGpx11(parseGpx(xml, domParserAdapter));
const [track] = document.gpx.trk ?? [];
const metres = track === undefined ? 0 : trackStats(track).distance;
const text = buildGpx(document, domParserAdapter);
```

`toGpx11` gives a GPX 1.0 file the types of GPX 1.1, so that there is one set to
work with. Names are those of GPX itself:

| gpxjs                                             | gpx-ts                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------- |
| `[file, error]`                                   | The document. What is not GPX throws                                    |
| `file.waypoints`, `routes`, `tracks`              | `gpx.wpt`, `gpx.rte`, `gpx.trk`, which are not there when there is none |
| `track.points`                                    | `track.trkseg`, each with its `trkpt`                                   |
| `route.points`                                    | `route.rtept`                                                           |
| `latitude`, `longitude`, `elevation`              | `lat`, `lon`, `ele`                                                     |
| `time`, a `Date`                                  | `time`, the text of the file: `new Date(time)`                          |
| `symbol`, `comment`, `description`                | `sym`, `cmt`, `desc`                                                    |
| `distance.total`                                  | `trackStats(track).distance`                                            |
| `distance.cumulative`                             | `cumulativeDistances(points)`                                           |
| `duration.totalDuration`, `movingDuration`        | `duration`, `movingDuration` of `trackStats(track)`                     |
| `elevation.maximum`, `minimum`                    | `elevation.max`, `min` of `trackStats(track)`                           |
| `elevation.positive`, `negative`                  | `elevation.gain`, `loss` of `trackStats(track)`                         |
| `extensions["gpxtpx:TrackPointExtension"]`        | `sensorsOf(point)` of [`@gpx-ts/extensions`](/packages/extensions)      |
| `file.toGeoJSON()`                                | `toGeoJson(document)` of [`@gpx-ts/geojson`](/packages/geojson)         |
| `parseGPXWithCustomParser(xml, parse)`            | `parseGpx(xml, adapter)`                                                |
| `calculateSlopes`, and the average of `elevation` | None                                                                    |

Two numbers can differ:

- **Distance:** gpxjs puts the segments of a track together, and counts the way
  from one to the next. `trackStats` does not, as nothing was recorded there.
- **Time in motion:** the speed from which there is motion is another one. Set it
  with [`minMovingSpeed`](/packages/stats#options).

**What you get:** GPX 1.0 without losses, extensions that are kept as they were,
heart rate and power whichever device wrote them, and an error for a file that is
not GPX.

## Files with errors

Like those libraries, `parseGpx` reads on past a value or a point that it cannot
read. It leaves it out, and tells `onReport`. To stop at the first error instead,
pass `errors: "throw"`. See
[Files that are not valid GPX](/guide/read-options#files-with-errors).
