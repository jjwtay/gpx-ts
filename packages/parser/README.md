# @gpx-ts/parser

Parse and build GPX 1.0 and GPX 1.1 documents as typed objects.

```sh
npm install @gpx-ts/parser @xmlez/adapter-sax
```

The second package is the XML adapter that reads and writes the XML itself. In
a browser use `@xmlez/adapter-domparser` instead: see
[Choosing an XML adapter](#choosing-an-xml-adapter).

## Parsing

```ts
import { saxAdapter } from "@xmlez/adapter-sax";
import { parseGpx } from "@gpx-ts/parser";

const document = parseGpx(xml, saxAdapter);

if (document.version === "1.1") {
  document.gpx.metadata?.name; // Gpx of @gpx-ts/gpx11
} else {
  document.gpx.name; // Gpx of @gpx-ts/gpx10
}

for (const track of document.gpx.trk ?? []) {
  for (const segment of track.trkseg ?? []) {
    for (const { lat, lon, ele, time } of segment.trkpt ?? []) {
      console.log(lat, lon, ele, time); // numbers, and the time as text
    }
  }
}
```

`parseGpx` returns `{ version, gpx }`. Comparing `version` narrows `gpx` to
the types of [`@gpx-ts/gpx11`](../gpx11) or [`@gpx-ts/gpx10`](../gpx10).
The XML is parsed once.

## Building

```ts
import { buildGpx } from "@gpx-ts/parser";

const xml = buildGpx(
  {
    version: "1.1",
    gpx: {
      kind: "gpx",
      version: "1.1",
      creator: "my app",
      wpt: [{ lat: 47.644548, lon: -122.326897, name: "Start" }],
    },
  },
  saxAdapter,
);
```

- Elements are written in the order of the schema, whatever the order of the
  properties.
- The result has no XML declaration. For a file, put
  `<?xml version="1.0" encoding="UTF-8"?>` before it.
- Elements have no prefix, as in `<trkpt>`. With `{ prefix: "gpx" }` as the
  third argument they are written as `<gpx:trkpt>`, which is the same GPX, but
  some programs only read it without prefixes.
- The namespaces of extensions are declared once, on the root element.
- Values are not checked: a latitude of 91 or `NaN` is written as it is.

## Extensions

Elements of other schemas, such as the heart rate that a Garmin device
records, are kept as XML nodes and written back as they were.
[`@gpx-ts/extensions`](../extensions) gives typed values for the common ones:

```ts
import { sensorsOf } from "@gpx-ts/extensions";

const { heartRate, cadence, power } = sensorsOf(point);
```

The nodes themselves are in `<extensions>` in GPX 1.1:

```ts
import { getChildren, getTagName, isXmlText } from "@xmlez/adapter";

for (const node of point.extensions?.content ?? []) {
  if (!isXmlText(node)) {
    getTagName(node); // "gpxtpx:TrackPointExtension", with the prefix of the document
    getChildren(node); // the nodes in it
  }
}
```

In GPX 1.0 they are in the point itself, as `point.content`.

## Converting GPX 1.0 to GPX 1.1

`toGpx11` gives any document as GPX 1.1, so that the rest of a program has one
set of types to work with:

```ts
import { parseGpx, toGpx11 } from "@gpx-ts/parser";

const { gpx } = toGpx11(parseGpx(xml, saxAdapter), {
  onReport: ({ path, message }) => console.warn(`${path}: ${message}`),
});
gpx.metadata?.name; // whichever version the file has
```

- The name, author, time and so on of the file go in `metadata`, each `url` and
  `urlname` become a `link`, and elements of other schemas go in `extensions`.
- GPX 1.1 has no speed and course. They go in Garmin's TrackPointExtension v2,
  where `sensorsOf` of [`@gpx-ts/extensions`](../extensions) finds them.
- What has no place in GPX 1.1 is left out and reported: a `urlname` without a
  `url`, and an `email` that is not an address.
- Values are not changed. GPX 1.0 allows a longitude of 180 and a direction of
  360, and GPX 1.1 only what is below.

A document that is GPX 1.1 already is given back as it is. There is no
conversion to GPX 1.0.

## Choosing an XML adapter

The examples here use `saxAdapter`. Any `XmlAdapter` of
[xmlez](https://github.com/jjwtay/xmlez) can be passed in its place, and gives
the same documents for well-formed GPX, apart from rare cases:

| Where the code runs | Adapter                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| A web page          | `domParserAdapter` of `@xmlez/adapter-domparser`, which uses the [`DOMParser`][domparser] of the browser |
| Node.js             | `saxAdapter` of `@xmlez/adapter-sax`                                                                     |
| A web worker        | `saxAdapter`: workers have no `DOMParser`                                                                |

[domparser]: https://developer.mozilla.org/docs/Web/API/DOMParser

### When to use another one in Node.js

`fastXmlParserAdapter` of `@xmlez/adapter-fast-xml-parser` can take the place of
`saxAdapter`. `parseGpx` takes about twice the time with it. Use it for:

- **Node.js 20:** `saxAdapter` needs Node.js 22 or later.
- **Files that are not well-formed XML:** `saxAdapter` is stricter. For example,
  `&nbsp;` is an error, which `fastXmlParserAdapter` reads.

```ts
import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";

const document = parseGpx(xml, fastXmlParserAdapter);
```

The [documentation](https://jjwtay.github.io/xmlez/packages/adapter-sax) of
`saxAdapter` lists every difference. In a browser, `fastXmlParserAdapter` can
fail to load with `Buffer is not defined`, depending on the bundler.

### Which version of an adapter

Every version of the adapters from 0.21.1 up to 1.0 works, so you can update
them without waiting for a new version of this package.

Each adapter needs exactly its own version of `@xmlez/adapter`, which has the
types and errors that all of them share. When you keep an adapter that is not the
latest, npm can install two versions of it. GPX is still read and written, but
`error instanceof XmlParseError` can be `false`. See which versions there are,
and make them one:

```sh
npm ls @xmlez/adapter
npm dedupe
```

### Reading a file in pieces

`parseGpx` reads the whole file in one step. A track with 200,000 points can
take seconds, in which a page or a worker does nothing else. `parseGpxStream`
reads it in pieces instead, while it is still loading:

```ts
import { parseGpxStream } from "@gpx-ts/parser";

const response = await fetch("https://example.com/long-ride.gpx");
const segments = [];

for await (const { gpx, continues } of parseGpxStream(response.body ?? [], saxAdapter)) {
  const parts = (gpx.trk ?? []).flatMap(({ trkseg = [] }) => trkseg);
  for (const [at, { trkpt = [] }] of parts.entries()) {
    if (at === 0 && continues === "trkseg") {
      segments.at(-1)?.push(...trkpt); // the segment of the piece before goes on
    } else {
      segments.push([...trkpt]);
    }
  }
}
```

- Each piece is a small document, as `parseGpx` gives it, with the next points
  of the file. It takes a few milliseconds to read. No point comes twice.
- `continues` says what goes on from the piece before: `"trkseg"`, `"trk"` or
  `"rte"`. It is always the first one of the piece. A track or route that goes on
  has its name, and all else that was read of it, in each piece.
- The metadata of the file is in each piece as well, once it has been read.
- `break` stops reading, and cancels the stream.
- `pieceLength` sets how many characters of the file a piece has, 65,536 when it
  is not given. `maxPieceLength` limits the memory that a file can take that has
  one very long element; set it lower for files of strangers.
- All options of `parseGpx` work too. An error comes with the piece that it is
  in, after those before it.

It works with every adapter, and with a string or any chunks of text or bytes.

## Which version a document is

Each version has an XML namespace of its own, which decides:

| Namespace of `<gpx>`                | `version` | Read as |
| ----------------------------------- | --------- | ------- |
| `http://www.topografix.com/GPX/1/0` | any       | GPX 1.0 |
| `http://www.topografix.com/GPX/1/1` | any       | GPX 1.1 |
| none                                | `1.0`     | GPX 1.0 |
| none                                | any other | GPX 1.1 |

`detectGpxVersion(xml, adapter)` returns `"1.0"` or `"1.1"` by that rule. It
does not check that the document is GPX.

## Files that are not valid GPX

Real files often differ from the schema in a few small ways. `parseGpx` reads
these by default:

| The document has                                                                  | It is read as                |
| --------------------------------------------------------------------------------- | ---------------------------- |
| No namespace: `<gpx>` with no `xmlns`                                             | The version it says, or 1.1  |
| No `version`, or not that of its namespace                                        | The version of the namespace |
| No `creator`                                                                      | A `creator` of `""`          |
| A GPX namespace with `https`                                                      | The one with `http`          |
| No value where a number or one of a list of words goes: `<ele/>`                  | The element is left out      |
| More than one `<extensions>` in an element, as in exports of Apple Watch workouts | One `<extensions>` with all  |
| Elements in another order than the schema: `<name>` before `<ele>` in a point     | The same as in order         |

All but the last are the default _read options_, `defaultReadOptions`. Pass
`strictReadOptions` to forgive none of them. With `errors: "throw"` a document
that differs then throws an `XmlDataError` that says where; without it, what
differs is left out, as in [Files with errors](#files-with-errors):

```ts
import { defaultReadOptions, parseGpx, strictReadOptions } from "@gpx-ts/parser";

parseGpx(xml, saxAdapter); // forgiving
parseGpx(xml, saxAdapter, { read: strictReadOptions, errors: "throw" });

// The defaults, with one of them changed:
parseGpx(xml, saxAdapter, {
  read: { ...defaultReadOptions, emptyScalars: "error" },
});
```

The options given as `read` are used in place of the defaults and are not
merged with them. There are four:

| Option               | Values                                      | Default                       |
| -------------------- | ------------------------------------------- | ----------------------------- |
| `root`               | `"exact"`, `"infer"`                        | `"infer"`                     |
| `namespaceAliases`   | Namespaces, each with the one it is read as | The GPX namespaces in `https` |
| `emptyScalars`       | `"error"`, `"absent"`                       | `"absent"`                    |
| `repeatedExtensions` | `"error"`, `"merge"`                        | `"merge"`                     |

Strict reading is not a full schema validation: the order of elements and the
range of numbers are never checked, and `NaN` and `INF` are read as numbers.

### Files with errors

Other values that do not fit, such as `<ele>high</ele>`, are left out, and the
rest of the file is read. Nothing tells you so unless you pass `onReport`:

```ts
const document = parseGpx(xml, saxAdapter, {
  onReport: ({ path, message }) => console.warn(`${path}: ${message}`),
});
// /gpx/trk[0]/trkseg[0]/trkpt[7]/ele: expected a number, got "high"
```

- Something without a part that it needs is left out as a whole, such as a
  `<trkpt>` without a `lon`.
- A document that is not XML, or not GPX, throws all the same.

To turn this off, pass `errors: "throw"`. The first such value then throws an
`XmlDataError`, and nothing of the file is read:

```ts
parseGpx(xml, saxAdapter, { errors: "throw" });
```

Do so when a file with a part missing is worse than no file, such as when you
check files, or write back what you read.

### What is left out

An element that GPX does not have, or not in that place, is left out without an
error, such as a `<speed>` in a GPX 1.1 point that is not in `<extensions>`.
Pass `onReport`, also with `errors: "throw"`, to be told about those, and about
what the read options left out or filled in.

## One version only

`@gpx-ts/parser/gpx10` and `@gpx-ts/parser/gpx11` each export `parseGpx` and
`buildGpx` for one version, without the code for the other one. They take and
give the `<gpx>` element itself:

```ts
import { buildGpx, parseGpx } from "@gpx-ts/parser/gpx11";

const gpx = parseGpx(xml, saxAdapter); // Gpx of @gpx-ts/gpx11
const again = buildGpx(gpx, saxAdapter);
```

A document in the namespace of the other version throws. `parseGpxStream` is only
in `@gpx-ts/parser`, for both versions.

## Round trips

Parsing a document and building it again gives equivalent GPX: the same
elements, attributes and values, extensions included. These are not kept:

- comments, the XML declaration, prefixes and the white space between elements;
- how a number is written: `4.460` becomes `4.46`;
- `xsi:schemaLocation` on the root element;
- what the parser left out: elements and attributes that GPX does not have.
