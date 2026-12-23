# @gpx-ts/geojson

Converts GPX to [GeoJSON](https://datatracker.ietf.org/doc/html/rfc7946) and
back, with times, heart rate, power and line styles.

```sh
npm install @gpx-ts/geojson @gpx-ts/parser @xmlez/adapter-fast-xml-parser
```

## GPX to GeoJSON

```ts
import { toGeoJson } from "@gpx-ts/geojson";
import { parseGpx } from "@gpx-ts/parser";
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";

const geojson = toGeoJson(parseGpx(xml, fastXmlParserAdapter));
```

It takes documents of both GPX versions. There is a feature for each track,
then for each route, and then for each waypoint:

| GPX                         | Geometry          | `_gpxType` |
| --------------------------- | ----------------- | ---------- |
| A track of one segment      | `LineString`      | `"trk"`    |
| A track of several segments | `MultiLineString` | `"trk"`    |
| A route                     | `LineString`      | `"rte"`    |
| A waypoint                  | `Point`           |            |

The properties are typed, as `GpxProperties`:

- `name`, `cmt`, `desc`, `src`, `type`, `links`, and `number` for lines.
- `coordinateProperties` of a line has a list for each value that some point
  has: `times`, `heart`, `cads`, `atemps`, `wtemps`, `depths`, `speeds`,
  `courses` and `powers`. A list has a value for each position, or `null`. For a
  `MultiLineString` there is a list for each line.
- `stroke`, `stroke-opacity` and `stroke-width`, for a line with a style of
  TopoGrafix.
- `time`, `sym`, `hdop` and so on for a waypoint, and `heart`, `cad`, `atemp`,
  `wtemp`, `depth`, `speed`, `course` and `power` when it has sensor values.

These are left out:

- A point whose position is not a finite number, and a segment or route with
  one point, for which GeoJSON has no geometry. `onReport` is told of each.
- What GeoJSON has no place for: the metadata of the file, what a point of a
  line has beside its position, elevation, time and sensor values, and other
  extensions. There is no report of these.

## GeoJSON to GPX

```ts
import { fromGeoJson } from "@gpx-ts/geojson";
import { buildGpx } from "@gpx-ts/parser";

const document = fromGeoJson(geojson, {
  creator: "my app",
  metadata: { name: "Morning ride" },
  onReport: ({ path, message }) => console.warn(`${path}: ${message}`),
});
const xml = buildGpx(document, fastXmlParserAdapter);
```

It takes a geometry, a feature or a collection of features, and gives GPX 1.1.
A `Point` becomes a waypoint and a line a track, or a route when its `_gpxType`
is `"rte"`. The properties are the same as above.

- Sensor values go in Garmin's TrackPointExtension: version 1, or version 2 for
  a point with a speed or course. Power goes in Garmin's PowerExtension. Heart
  rate, cadence and power are rounded to whole numbers, as these need.
- Polygons, geometries with nothing in them, the `id` of a feature, other
  properties and values of the wrong type are left out, and `onReport` is told
  of each. So is a list in `coordinateProperties` that does not have a value for
  each position.
- A `bbox` is left out without a report, as it follows from the positions.
- Times and the ranges of numbers are not checked.

## Coming from togeojson

The features, their order and the names of the properties are those of
[`@tmcw/togeojson`](https://github.com/tmcw/togeojson), and the tests compare
the two on files of real devices. The differences with its version 7.1.4:

- It takes a parsed document in place of a DOM, so it works without one.
- Routes have the times of their points.
- Numbers are numbers: `number`, `hdop` and so on.
- Of extensions, only sensor values and line styles are converted. togeojson
  has others too, under the name of their element.
- Sensor values are found by the namespace of their extension. Where a point has
  the same value twice, the first is taken and not the last.
