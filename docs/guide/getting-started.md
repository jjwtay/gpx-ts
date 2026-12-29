# Getting started

Install the parser and an XML adapter. The adapter is what reads and writes
the XML itself; any adapter of [xmlez](https://jjwtay.github.io/xmlez/guide/adapters)
works.

```sh
npm install @gpx-ts/parser @xmlez/adapter-domparser # for a web page
npm install @gpx-ts/parser @xmlez/adapter-sax       # for Node.js
```

The packages are ES modules only: load them with `import` or `import()`. There
is no CommonJS build, and `require` does not work.

The adapters give the same documents for well-formed GPX, apart from rare cases.
`@xmlez/adapter-sax` needs Node.js 22 or later. For Node.js 20, or for files
with mistakes in the XML itself, there is `@xmlez/adapter-fast-xml-parser`. See
[Choosing an XML adapter](/packages/parser#choosing-an-xml-adapter).

## Parse a document

`parseGpx` takes the GPX as a string. In a browser it often arrives as a
[`File`](https://developer.mozilla.org/docs/Web/API/File), for example from
`<input type="file" accept=".gpx">`:

```ts
import { parseGpx } from "@gpx-ts/parser";
import { domParserAdapter } from "@xmlez/adapter-domparser";

async function readGpx(file: File) {
  const document = parseGpx(await file.text(), domParserAdapter);
  return document.version === "1.1" ? document.gpx.metadata?.name : document.gpx.name;
}
```

In Node.js, use `await readFile(path, "utf8")` and `saxAdapter`, as in
the examples below.

`parseGpx` returns the `<gpx>` element together with the version it was read
as. Comparing `version` narrows `gpx` to the types of that version. Waypoints
(`wpt`), routes (`rte`) and tracks (`trk`) have the same names in both:

```ts
const points = (document.gpx.trk ?? [])
  .flatMap((track) => track.trkseg ?? [])
  .flatMap((segment) => segment.trkpt ?? [])
  .map(({ lat, lon }) => [lon, lat]);
```

To have one set of types for both versions, use
[`toGpx11(document)`](/packages/parser#converting-gpx-1-0-to-gpx-1-1).

Real files are often not quite valid GPX. `parseGpx` forgives the common
differences, and leaves out what it cannot read. Pass `onReport` to be told what,
or `errors: "throw"` to stop at the first error. See
[Files that are not valid GPX](/guide/read-options).

## Read heart rate and power

GPX has no place for them, so devices put them in extensions, each in its own
way. [`@gpx-ts/extensions`](/packages/extensions) finds them:

```ts
import { sensorsOf } from "@gpx-ts/extensions";

const { heartRate, cadence, power, temperature } = sensorsOf(point);
```

## Put it on a map

Most map libraries read GeoJSON. [`@gpx-ts/geojson`](/packages/geojson) converts
a document of either version, and GeoJSON to GPX:

```ts
import { toGeoJson } from "@gpx-ts/geojson";

const geojson = toGeoJson(document);
```

## Distance, duration and climb

[`@gpx-ts/stats`](/packages/stats) works them out for a track or a route:

```ts
import { trackStats } from "@gpx-ts/stats";

const { distance, duration, elevation } = trackStats(track);
```

## Read a large file

`parseGpxStream` reads a file in pieces while it loads, so that the program can
do something else in between. See
[Reading a file in pieces](/packages/parser#reading-a-file-in-pieces).

## Build a document

```ts
import { buildGpx } from "@gpx-ts/parser";

const xml = buildGpx(
  {
    version: "1.1",
    gpx: {
      kind: "gpx",
      version: "1.1",
      creator: "my app",
      metadata: { name: "Morning ride", time: new Date().toISOString() },
      trk: [{ trkseg: [{ trkpt: [{ lat: 47.644548, lon: -122.326897, ele: 4.46 }] }] }],
    },
  },
  saxAdapter,
);
```

## When you know the version

`@gpx-ts/parser/gpx11` and `@gpx-ts/parser/gpx10` each export `parseGpx`
and `buildGpx` for one version. They skip the detection and do not include
the code for the other version, which matters for the size of a bundle.

```ts
import { parseGpx } from "@gpx-ts/parser/gpx11";

const gpx = parseGpx(xml, saxAdapter); // Gpx of @gpx-ts/gpx11
```
