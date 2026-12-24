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
parseGpx(xml, fastXmlParserAdapter, { read: strictReadOptions, errors: "throw" }); // forgives nothing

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

A value that cannot be read, such as `<ele>high</ele>`, is left out, and so is a
point without a position. The rest of the file is read. Pass `onReport` to be
told what was left out, as nothing else tells you:

```ts
const document = parseGpx(xml, fastXmlParserAdapter, {
  onReport: ({ reason, path, message }) => console.warn(reason, path, message),
});
```

### Turning it off

With `errors: "throw"` the first value that cannot be read throws an
`XmlDataError` of `@xmlez/adapter`, whose message starts with the place in the
document:

```ts
parseGpx(xml, fastXmlParserAdapter, { errors: "throw" });
```

The read options above still forgive what they do. To forgive nothing at all, add
`read: strictReadOptions`. With the strict options alone, what they do not
forgive is left out, and only a wrong root element throws.

The [parser's page](/packages/parser#files-with-errors) has the details.

## What is not checked

Even with `strictReadOptions`, the parser is not a schema validator. The order
of elements and the range of numbers are not checked: a latitude of 91 is read
as 91, and an elevation of `NaN` as `NaN`. Elements that GPX does not have are
left out without an error, and only `onReport` tells you.
