# @gpx-ts/stats

Distance, duration, speed and climb of GPX tracks and routes. It has no
dependencies.

```sh
npm install @gpx-ts/stats @gpx-ts/parser @xmlez/adapter-fast-xml-parser
```

```ts
import { parseGpx } from "@gpx-ts/parser";
import { trackStats } from "@gpx-ts/stats";
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";

const { gpx } = parseGpx(xml, fastXmlParserAdapter);
for (const track of gpx.trk ?? []) {
  const { distance, movingDuration, elevation } = trackStats(track);
  console.log(`${distance / 1000} km, ${elevation?.gain ?? 0} m up`);
}
```

- `trackStats(track)` is for a `<trk>` with all of its segments, `routeStats(route)`
  for a `<rte>`, and `pointStats(points)` for any list of points.
- `cumulativeDistances(points)` has the distance from the start for each point,
  as for an elevation profile.
- `distanceBetween(from, to)` is the distance between two points.

They take what [`@gpx-ts/parser`](../parser) gives for either GPX version, and
any objects with the same `lat`, `lon`, `ele` and `time`.

## What it gives

| Property             | What it is                                                | Unit              |
| -------------------- | --------------------------------------------------------- | ----------------- |
| `points`             | How many points have a position                           |                   |
| `distance`           | The length over the ground                                | metres            |
| `start`, `end`       | The earliest and latest time                              | `Date`            |
| `duration`           | From `start` to `end`, breaks included                    | seconds           |
| `movingDuration`     | The time in motion                                        | seconds           |
| `averageSpeed`       | `distance` by `duration`                                  | metres per second |
| `averageMovingSpeed` | The speed while in motion                                 | metres per second |
| `elevation`          | `min` and `max`, and `gain` and `loss`: what goes up/down | metres            |

`points` and `distance` are always there. The others are left out when the points
do not have what they need, such as a time.

## Options

```ts
trackStats(track, { minMovingSpeed: 0.5, minElevationChange: 3 });
```

| Option               | What it is                                                | Default           |
| -------------------- | --------------------------------------------------------- | ----------------- |
| `minMovingSpeed`     | The speed in metres per second from which there is motion | `1 / 3.6`: 1 km/h |
| `minElevationChange` | The change in metres from which the elevation changes     | `0`: every change |

Elevations of GPS go up and down by some metres when nothing moves, and by
default all of that is in `gain` and `loss`. With a `minElevationChange` of about
3 to 5 most of it is left out. Programs do this in different ways, so their
climbs differ.

## How it is calculated

- Distances are along great circles of a round Earth, which differs by up to
  about 0.5% from its real shape. The climb is not part of them.
- Between the segments of a track nothing was recorded. That is part of
  `duration`, and not of the distance, the climb or the time in motion.
- Points whose position is not a finite number are left out.
- A time without a time zone is read as UTC.
