# Files that are not valid GPX

Real GPX files often differ from the schema: a `<gpx>` without a namespace or a
`creator`, an `<ele/>` without a value. `parseGpx` reads those by default. What
it forgives is set by the _read options_:

| Option               | Default                       | What it forgives                                         |
| -------------------- | ----------------------------- | -------------------------------------------------------- |
| `root: "infer"`      | on                            | No namespace, a missing or wrong `version`, no `creator` |
| `namespaceAliases`   | The GPX namespaces in `https` | Other names for the namespace of a version               |
| `emptyScalars`       | `"absent"`                    | No value where a number or one of a list of words goes   |
| `repeatedExtensions` | `"merge"`                     | More than one `<extensions>` in an element               |

```ts
import { defaultReadOptions, parseGpx, strictReadOptions } from "@gpx-ts/parser";

parseGpx(xml, fastXmlParserAdapter); // forgiving
parseGpx(xml, fastXmlParserAdapter, { read: strictReadOptions }); // forgives none of these

// Another namespace that a program writes:
parseGpx(xml, fastXmlParserAdapter, {
  read: {
    ...defaultReadOptions,
    namespaceAliases: {
      ...defaultReadOptions.namespaceAliases,
      "http://example.com/gpx": "http://www.topografix.com/GPX/1/1",
    },
  },
});
```

The options are for reading only: `buildGpx` always writes the namespace and
version of GPX.

## Files with errors

One value that cannot be read makes `parseGpx` throw an `XmlDataError` of
`@xmlez/adapter`, whose message starts with the place in the document. To read
the rest of the file and be told what was left out:

```ts
const document = parseGpx(xml, fastXmlParserAdapter, {
  errors: "report",
  onReport: ({ reason, path, message }) => console.warn(reason, path, message),
});
```

The [parser's page](/packages/parser#files-with-errors) has the details.

## What is not checked

Even with `strictReadOptions`, the parser is not a schema validator. The order
of elements and the range of numbers are not checked: a latitude of 91 is read
as 91, and an elevation of `NaN` as `NaN`. Elements that GPX does not have are
left out without an error, and only `onReport` tells you.
