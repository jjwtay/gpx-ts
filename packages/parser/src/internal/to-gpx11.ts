import type * as gpx10 from "@gpx-ts/gpx10";
import type * as gpx11 from "@gpx-ts/gpx11";
import {
  readTrackPointExtension,
  withTrackPointExtension,
} from "@gpx-ts/extensions/garmin-trackpoint-v2";
import { XmlDataError } from "@xmlez/adapter";

import type { Gpx11Document, GpxDocument, ToGpx11Options } from "../types.js";

/** Tells that what is at `path` is left out. */
type Report = (path: string, message: string) => void;

/** The parts of an element that GPX 1.1 has in another form. */
interface Moved {
  readonly url?: string;
  readonly urlname?: string;
  readonly content?: gpx10.Gpx["content"];
}

/** `values` without the properties that are `undefined`. */
function defined<Values extends object>(
  values: Values,
): { [Key in keyof Values]?: Exclude<Values[Key], undefined> } {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined)) as {
    [Key in keyof Values]?: Exclude<Values[Key], undefined>;
  };
}

function linkOf({ url, urlname }: Moved, path: string, report: Report) {
  if (url === undefined) {
    if (urlname !== undefined) {
      report(`${path}/urlname`, "a <link> of GPX 1.1 needs a url, and there is none");
    }
    return undefined;
  }
  return [{ href: url, ...defined({ text: urlname }) }];
}

/** The `link` and `extensions` of an element, from what GPX 1.0 has in their place. */
function movedOf(element: Moved, path: string, report: Report) {
  const { content } = element;
  return defined({
    link: linkOf(element, path, report),
    extensions: content === undefined || content.length === 0 ? undefined : { content },
  });
}

function pointOf(point: gpx10.GpxWpt, path: string, report: Report): gpx11.WptType {
  const { url: _url, urlname: _urlname, content: _content, ...same } = point;
  return { ...same, ...movedOf(point, path, report) };
}

/** A track point, with its speed and course in Garmin's extension. */
function trackPointOf(point: gpx10.GpxTrkTrksegTrkpt, path: string, report: Report): gpx11.WptType {
  const { speed, course, ...rest } = point;
  const converted = pointOf(rest, path, report);
  const motion = defined({ speed, course });
  const names = Object.keys(motion);
  if (names.length === 0) {
    return converted;
  }
  try {
    const { extensions } = converted;
    const value = { ...readTrackPointExtension(extensions), ...motion };
    return { ...converted, extensions: withTrackPointExtension(extensions, value) };
  } catch (error) {
    if (!(error instanceof XmlDataError)) {
      throw error;
    }
    for (const name of names) {
      report(
        `${path}/${name}`,
        `the TrackPointExtension it belongs in has an error: ${error.message}`,
      );
    }
    return converted;
  }
}

function routeOf(route: gpx10.GpxRte, path: string, report: Report): gpx11.RteType {
  const { url: _url, urlname: _urlname, content: _content, rtept, ...same } = route;
  return {
    ...same,
    ...movedOf(route, path, report),
    ...defined({
      rtept: rtept?.map((point, at) => pointOf(point, `${path}/rtept[${at}]`, report)),
    }),
  };
}

function trackOf(track: gpx10.GpxTrk, path: string, report: Report): gpx11.TrkType {
  const { url: _url, urlname: _urlname, content: _content, trkseg, ...same } = track;
  const segments = trkseg?.map(({ trkpt }, segment) =>
    defined({
      trkpt: trkpt?.map((point, at) =>
        trackPointOf(point, `${path}/trkseg[${segment}]/trkpt[${at}]`, report),
      ),
    }),
  );
  return { ...same, ...movedOf(track, path, report), ...defined({ trkseg: segments }) };
}

function emailOf(email: string | undefined, report: Report): gpx11.EmailType | undefined {
  if (email === undefined) {
    return undefined;
  }
  const [, id, domain] = /^\s*([^@\s]+)@([^@\s]+)\s*$/.exec(email) ?? [];
  if (id === undefined || domain === undefined) {
    report("/gpx/email", `"${email}" is not an email address`);
    return undefined;
  }
  return { id, domain };
}

function metadataOf(gpx: gpx10.Gpx, report: Report): gpx11.MetadataType | undefined {
  const { name, desc, time, keywords, bounds } = gpx;
  const author = defined({ name: gpx.author, email: emailOf(gpx.email, report) });
  const metadata = defined({
    name,
    desc,
    author: Object.keys(author).length === 0 ? undefined : author,
    link: linkOf(gpx, "/gpx", report),
    time,
    keywords,
    bounds,
  });
  return Object.keys(metadata).length === 0 ? undefined : metadata;
}

/**
 * Converts a GPX 1.0 document to GPX 1.1. A document that is GPX 1.1 already
 * is given back as it is.
 *
 * - The name, author, time and so on of the file go in `metadata`.
 * - Each `url` with its `urlname` becomes a `link`, and an `email` an `id` and
 *   a `domain`.
 * - Elements of other schemas go in `extensions`.
 * - GPX 1.1 has no `speed` and `course`. They go in the TrackPointExtension
 *   v2 of Garmin, which `@gpx-ts/extensions` reads.
 *
 * What has no place in GPX 1.1 is left out, and `onReport` is told: a
 * `urlname` without a `url`, and an `email` that is not an address. Values are
 * not checked.
 *
 * @param document - The document, as {@link parseGpx} returns it.
 * @param options - See {@link ToGpx11Options}.
 * @returns The same as GPX 1.1.
 *
 * @example
 * ```ts
 * const { gpx } = toGpx11(parseGpx(xml, adapter), {
 *   onReport: ({ path, message }) => console.warn(`${path}: ${message}`),
 * });
 * gpx.metadata?.name; // whichever version the file has
 * ```
 */
export function toGpx11(document: GpxDocument, { onReport }: ToGpx11Options = {}): Gpx11Document {
  if (document.version === "1.1") {
    return document;
  }
  const { gpx } = document;
  const report: Report = (path, message) => onReport?.({ path, message });
  const { extensions } = movedOf({ content: gpx.content ?? [] }, "/gpx", report);
  return {
    version: "1.1",
    gpx: {
      kind: "gpx",
      version: "1.1",
      creator: gpx.creator,
      ...defined({
        metadata: metadataOf(gpx, report),
        wpt: gpx.wpt?.map((point, at) => pointOf(point, `/gpx/wpt[${at}]`, report)),
        rte: gpx.rte?.map((route, at) => routeOf(route, `/gpx/rte[${at}]`, report)),
        trk: gpx.trk?.map((track, at) => trackOf(track, `/gpx/trk[${at}]`, report)),
        extensions,
      }),
    },
  };
}
