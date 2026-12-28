---
layout: home

hero:
  name: gpx-ts
  text: Typed GPX for TypeScript
  tagline: Types generated from the GPX schemas, and a parser and builder that reads each document as the version it is.
  image:
    src: /logo.svg
    alt: gpx-ts logo
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: GPX versions
      link: /guide/versions
    - theme: alt
      text: View on GitHub
      link: https://github.com/jjwtay/gpx-ts

features:
  - title: Parse and build
    details: parseGpx reads a document as GPX 1.0 or GPX 1.1, and tells you which. buildGpx writes it back, extensions included.
    link: /packages/parser
    linkText: "@gpx-ts/parser"
  - title: Heart rate, power and more
    details: sensorsOf reads what a device measured, from the extensions of Garmin, Strava and others. Styles and geocaches have typed readers and writers too.
    link: /packages/extensions
    linkText: "@gpx-ts/extensions"
  - title: To GeoJSON and back
    details: toGeoJson converts tracks, routes and waypoints with their times and sensor values, under the names that togeojson uses. fromGeoJson makes GPX of them.
    link: /packages/geojson
    linkText: "@gpx-ts/geojson"
  - title: Distance, duration and climb
    details: trackStats works out how far, how long, how fast and how high a track goes, segment by segment.
    link: /packages/stats
    linkText: "@gpx-ts/stats"
  - title: GPX 1.1
    details: Types for every element of GPX 1.1, generated from the schema.
    link: /packages/gpx11
    linkText: "@gpx-ts/gpx11"
  - title: GPX 1.0
    details: Types for every element of GPX 1.0, which older devices and programs write.
    link: /packages/gpx10
    linkText: "@gpx-ts/gpx10"
---
