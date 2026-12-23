# @gpx-ts/extensions

Typed access to the extensions in GPX files: heart rate, cadence and power of
Garmin and others, line styles of TopoGrafix, geocaches of Groundspeak.

```sh
npm install @gpx-ts/extensions
```

GPX itself has no heart rate. Programs put it in elements of other XML schemas,
which [`@gpx-ts/parser`](../parser) keeps as XML nodes. This package reads and
writes those nodes. It works on parsed documents of either GPX version, and
needs no XML adapter of its own.

## What the sensors measured

`sensorsOf` reads the values of a point wherever they are, so you do not need
to know which device wrote the file:

```ts
import { sensorsOf } from "@gpx-ts/extensions";

for (const point of segment.trkpt ?? []) {
  const { heartRate, cadence, power, temperature } = sensorsOf(point);
}
```

It gives `heartRate`, `cadence`, `power`, `temperature`, `waterTemperature`,
`depth`, `speed` and `course`, each as a number and only where the point has it.
It looks in:

- Garmin's TrackPointExtension v1 and v2, PowerExtension v1 and the
  TrackPointExtension of GpxExtensions v3;
- Cluetrust's gpxdata: `hr`, `cadence` and `temp`;
- `<power>`, `<speed>` and `<course>` elements that are in no schema, as in files
  of Strava and Apple Health;
- the `<speed>` and `<course>` of a GPX 1.0 track point.

It never throws: what is not a number is skipped.

## One schema

Each version of a schema has an entry point of its own, with its types and with
functions that read and write its elements:

| Entry point                               | Elements                                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `@gpx-ts/extensions/garmin-trackpoint-v1` | `TrackPointExtension`                                                                                 |
| `@gpx-ts/extensions/garmin-trackpoint-v2` | `TrackPointExtension`, with speed and course                                                          |
| `@gpx-ts/extensions/garmin-power-v1`      | `PowerInWatts`                                                                                        |
| `@gpx-ts/extensions/garmin-gpx-v3`        | `WaypointExtension`, `RouteExtension`, `RoutePointExtension`, `TrackExtension`, `TrackPointExtension` |
| `@gpx-ts/extensions/topografix-style`     | `line`, `fill`, `text`                                                                                |
| `@gpx-ts/extensions/groundspeak-cache`    | `cache`                                                                                               |

```ts
import {
  readTrackPointExtension,
  withTrackPointExtension,
} from "@gpx-ts/extensions/garmin-trackpoint-v1";

const extension = readTrackPointExtension(point.extensions);
extension?.hr; // 171

const changed = {
  ...point,
  extensions: withTrackPointExtension(point.extensions, { ...extension, hr: 172 }),
};
```

- `read…` gives `undefined` when the element is not there. It is found by its
  namespace, whatever its prefix.
- `with…` gives a copy with the element: in the place of the one that is there,
  or after the other extensions. It writes the whole element, so spread what you
  read to keep the rest. With `undefined` the element is removed.
- In a GPX 1.0 document the extensions are in the element itself: pass `point`
  in place of `point.extensions`.
- A value that does not fit, such as `<hr>high</hr>`, throws an `XmlDataError`.
  With `{ errors: "report", onReport }` it is left out and reported.
- Ranges are not checked: a cadence of 300 is read and written as it is.

## Other extensions

Those without an entry point are kept too. They are in `content`, as nodes that
`getTagName`, `getAttributes` and `getChildren` of `@xmlez/adapter` read.

## Source

The types and parsers are generated with [xmlez](https://github.com/jjwtay/xmlez)
from the schemas that Garmin, TopoGrafix and Groundspeak publish. The schemas do
not say under which terms they can be copied, so they are not in the
repository: `npm run generate` downloads them and checks their hashes.
