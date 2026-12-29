/** The types of reading a GPX document in pieces. */
import type { GpxDocument, ParseGpxOptions } from "./types.js";

/** Options of {@link parseGpxStream}. */
export interface ParseGpxStreamOptions extends ParseGpxOptions {
  /**
   * How many characters of the file a piece has before the next one begins. A
   * point is never cut, so a piece can be longer. Shorter pieces come sooner and
   * take less memory.
   *
   * @defaultValue `65_536`, which is some hundred points
   */
  readonly pieceLength?: number;
  /**
   * The most characters that a piece can have. A single element, such as a
   * comment, can be as long as the file, and would then fill the memory. A longer
   * one is rejected with an `XmlParseError`. Set it lower where strangers send
   * files, and to `Infinity` for no limit.
   *
   * @defaultValue `50_000_000`
   */
  readonly maxPieceLength?: number;
}

/**
 * A piece of a GPX document, as {@link parseGpxStream} gives it: a small
 * document with the next points of the file.
 */
export type GpxPiece = GpxDocument & {
  /**
   * What goes on from the piece before:
   *
   * - `"trkseg"`: the first segment of the first track, and so the track too.
   * - `"trk"`: the first track, with another segment.
   * - `"rte"`: the first route.
   *
   * It is not there when all tracks and routes of the piece begin in it.
   */
  readonly continues?: "trk" | "trkseg" | "rte";
};
