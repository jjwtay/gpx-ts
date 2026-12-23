# GPX from togeojson

Copied unmodified from `test/data/` of [tmcw/togeojson](https://github.com/tmcw/togeojson) at commit
`d53a4e153be30cdfcb79b6fa28f7bffff31caff7`.
Redistributed under the terms in [`LICENSE`](LICENSE): BSD 2-Clause.

| File                     | Written by          | What it has                                                  |
| ------------------------ | ------------------- | ------------------------------------------------------------ |
| `Friday-Evening-Run.gpx` | Apple Watch         | Two `<extensions>` in each point, where GPX allows one       |
| `apple_watch_route.gpx`  | Apple Health Export | Speed and course as extensions of no schema                  |
| `bad.gpx`                | OsmAnd              | Points with `undefined` and `NaN` for a position             |
| `empty_ele.gpx`          | OsmAnd              | Empty `<ele>` elements                                       |
| `gpx_missing_values.gpx` | togeojson's tests   | A point without a `lat`                                      |
| `missing_hr.gpx`         | Garmin Oregon 600   | Heart rate in some points only                               |
| `multitrackgpx.gpx`      | Garmin MapSource    | Several tracks, with Garmin's track extensions               |
| `opencpn.gpx`            | OpenCPN             | Routes, with the extensions of a chart plotter               |
| `run.gpx`                | Garmin Connect      | A run with heart rate                                        |
| `strava.gpx`             | StravaGPX           | Heart rate, cadence, temperature, and `<power>` of no schema |
| `style.gpx`              | ExpertGPS           | Line styles of TopoGrafix                                    |
| `wpt.gpx`                | Xcode               | No namespace                                                 |
| `zero_elevation.gpx`     | ExpertGPS           | GPX 1.0 waypoints                                            |
