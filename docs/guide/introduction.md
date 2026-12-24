# Introduction

gpx-ts is a set of TypeScript packages for GPX, the XML format in which GPS
devices and apps exchange waypoints, routes and tracks.

| Package                                      | What it is                                                        |
| -------------------------------------------- | ----------------------------------------------------------------- |
| [`@gpx-ts/parser`](/packages/parser)         | Parses GPX into typed objects, and builds it                      |
| [`@gpx-ts/extensions`](/packages/extensions) | Reads and writes extensions: heart rate, power, styles, geocaches |
| [`@gpx-ts/geojson`](/packages/geojson)       | Converts GPX to GeoJSON and back                                  |
| [`@gpx-ts/stats`](/packages/stats)           | Distance, duration, speed and climb of tracks and routes          |
| [`@gpx-ts/gpx11`](/packages/gpx11)           | Types for GPX 1.1                                                 |
| [`@gpx-ts/gpx10`](/packages/gpx10)           | Types for GPX 1.0                                                 |

The types are not written by hand. They are generated from the published
XML Schemas with [`@xmlez/xsd-codegen`](https://jjwtay.github.io/xmlez/packages/xsd-codegen),
and the parser is generated from the types with
[`@xmlez/xml-docs`](https://jjwtay.github.io/xmlez/packages/xml-docs). What
`@gpx-ts/parser` adds is choosing between the two versions, see
[GPX versions](/guide/versions), and reading
[files that are not valid GPX](/guide/read-options).

Next: [Getting started](/guide/getting-started), or
[Coming from togeojson or gpxjs](/guide/coming-from).
