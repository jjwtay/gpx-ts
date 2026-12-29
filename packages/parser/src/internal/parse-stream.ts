import {
  splitXml,
  type XmlAdapter,
  type XmlContinued,
  XmlDataError,
  type XmlInput,
} from "@xmlez/adapter";

import type { GpxPiece, ParseGpxStreamOptions } from "../stream-types.js";
import type { GpxDocument, ParseGpxOptions } from "../types.js";
import { parseGpx } from "./parse.js";
import { defaultReadOptions } from "./read-options.js";
import { Carry } from "./stream/carry.js";
import { elementName } from "./stream/names.js";
import { Places } from "./stream/places.js";
import { rolesFor } from "./stream/roles.js";

/** A length that was given as an option. Throws a `RangeError` for one that is none. */
function checked(option: string, value: number): number {
  if (!(value > 0)) {
    throw new RangeError(`${option} has to be more than 0: ${value}`);
  }
  return value;
}

/** The innermost element that goes on. */
function continuesOf(continued: readonly XmlContinued[]): GpxPiece["continues"] {
  const name = elementName(continued.at(-1)?.name ?? "").name;
  return name === "trk" || name === "trkseg" || name === "rte" ? name : undefined;
}

/** Parses the XML of a piece, with the places of errors and reports in the file. */
function parsePiece(
  xml: string,
  adapter: XmlAdapter,
  { onReport, ...options }: ParseGpxOptions,
  places: Places,
): GpxDocument {
  try {
    return parseGpx(xml, adapter, {
      ...options,
      ...(onReport !== undefined && {
        onReport: (report) => {
          const placed = places.report(report);
          if (placed !== undefined) {
            onReport(placed);
          }
        },
      }),
    });
  } catch (error) {
    throw error instanceof XmlDataError ? places.error(error) : error;
  }
}

/**
 * Reads a GPX document in pieces, while it arrives. {@link parseGpx} needs the
 * whole file as one string and reads it in one step, which takes seconds for a
 * large one. Here a program can do something else between two pieces, such as
 * answer a click, or stop.
 *
 * Each piece is a small {@link GpxDocument} with the next points of the file, and
 * says in {@link GpxPiece.continues} what goes on from the piece before. It also
 * has, as far as they have been read:
 *
 * - the metadata and all else of the file but its waypoints, routes and tracks;
 * - the name and all else of the track or route that goes on, and of its segment.
 *
 * No point comes twice. A file that is not longer than `pieceLength` gives one
 * piece, which is the document of {@link parseGpx}.
 *
 * **A line is cut between two points.** To draw a track that goes on, add its
 * points to those of the pieces before. A piece alone lacks the line to its first
 * point.
 *
 * Errors come when the piece that they are in is asked for, after the pieces
 * before it. The paths in errors and reports are those in the file, as with
 * {@link parseGpx}. An element that GPX allows once and that comes again in a
 * later piece is not reported: the first one is kept.
 *
 * @param input - The GPX: a stream such as the `body` of a `Response`, what
 * `createReadStream` of Node.js gives, or other chunks of text or bytes. Text as
 * one string works too.
 * @param adapter - Parses the XML, such as `fastXmlParserAdapter` from `@xmlez/adapter-fast-xml-parser`.
 * @param options - How the document is read, as for {@link parseGpx}, and how
 * long the pieces are; see {@link ParseGpxStreamOptions}.
 * @returns The pieces, in the order of the file. Each is read when it is asked
 * for. Stopping early, such as with `break`, cancels the stream.
 * @throws The errors of {@link parseGpx}, an `XmlParseError` from
 * `@xmlez/adapter` when the file is cut off, has an encoding that is not known,
 * or a piece is longer than `maxPieceLength`, and a `RangeError` when a length in
 * the options is not more than 0. All reject the promise of the next piece.
 *
 * @example
 * The points of each segment, while the file is loaded:
 * ```ts
 * import { parseGpxStream } from "@gpx-ts/parser";
 * import { domParserAdapter } from "@xmlez/adapter-domparser";
 *
 * const segments: WptType[][] = [];
 * const response = await fetch("https://example.com/long-ride.gpx");
 * for await (const piece of parseGpxStream(response.body ?? [], domParserAdapter)) {
 *   const [first, ...others] = (piece.gpx.trk ?? []).flatMap(({ trkseg = [] }) => trkseg);
 *   if (piece.continues === "trkseg") {
 *     segments.at(-1)?.push(...(first?.trkpt ?? []));
 *   } else if (first !== undefined) {
 *     segments.push([...(first.trkpt ?? [])]);
 *   }
 *   segments.push(...others.map(({ trkpt = [] }) => [...trkpt]));
 * }
 * ```
 */
export async function* parseGpxStream(
  input: XmlInput,
  adapter: XmlAdapter,
  { pieceLength = 65_536, maxPieceLength = 50_000_000, ...options }: ParseGpxStreamOptions = {},
): AsyncGenerator<GpxPiece, void, undefined> {
  const slices = splitXml(input, {
    roleOf: rolesFor(options.read ?? defaultReadOptions),
    batchSize: checked("pieceLength", pieceLength),
    maxDocumentSize: checked("maxPieceLength", maxPieceLength),
  });
  const carry = new Carry();
  for await (const { xml, continued } of slices) {
    const document = parsePiece(xml, adapter, options, new Places(continued));
    const continues = continuesOf(continued);
    const goesOn = continues === undefined ? {} : { continues };
    yield document.version === "1.0"
      ? { version: "1.0", gpx: carry.add(document.gpx, continues), ...goesOn }
      : { version: "1.1", gpx: carry.add(document.gpx, continues), ...goesOn };
  }
}
