/** Adds to each piece what the pieces before had of the file, and of the track or route that goes on. */
import type { GpxPiece } from "../../stream-types.js";

type Continues = GpxPiece["continues"];

/** A `<trkseg>`, `<trk>`, `<rte>` or `<gpx>` of either version. */
type AnyElement = object;

interface AnyTrack {
  readonly trkseg?: readonly AnyElement[];
}

interface AnyGpx {
  readonly rte?: readonly AnyElement[];
  readonly trk?: readonly AnyTrack[];
}

/** What comes in pieces, and is not added to later ones. */
const PARTS: ReadonlySet<string> = new Set(["wpt", "rte", "rtept", "trk", "trkseg", "trkpt"]);

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

/** `later` with all that `earlier`, the part of the same element before it, had. */
function joined<T extends object>(earlier: object, later: T): T {
  const before = new Map(Object.entries(earlier));
  const both = Object.entries(later).flatMap(([name, value]): (readonly [string, unknown])[] => {
    const other: unknown = before.get(name);
    if (Array.isArray(value) && Array.isArray(other)) {
      return [[name, [...other, ...value]]];
    }
    // The content of two <extensions>.
    return isObject(value) && isObject(other) ? [[name, joined(other, value)]] : [];
  });
  return { ...later, ...earlier, ...Object.fromEntries(both) };
}

const withoutParts = (element: AnyElement | undefined): AnyElement =>
  Object.fromEntries(Object.entries(element ?? {}).filter(([name]) => !PARTS.has(name)));

/** `list` with its first element joined with the part of it before. */
function restored<T extends object>(
  earlier: AnyElement,
  [first, ...others]: readonly T[],
): readonly T[] {
  return first === undefined ? [] : [joined(earlier, first), ...others];
}

/** Remembers what later pieces need of the pieces before. */
export class Carry {
  #gpx: AnyElement = {};
  #route: AnyElement = {};
  #track: AnyElement = {};
  #segment: AnyElement = {};

  /** The `<gpx>` of a piece with what it needs of those before. */
  add<G extends AnyGpx>(gpx: G, continues: Continues): G {
    const result = this.#restored(joined(this.#gpx, gpx), continues);
    const track = result.trk?.at(-1);
    this.#gpx = withoutParts(result);
    this.#route = withoutParts(result.rte?.at(-1));
    this.#track = withoutParts(track);
    this.#segment = withoutParts(track?.trkseg?.at(-1));
    return result;
  }

  #restored<G extends AnyGpx>(gpx: G, continues: Continues): G {
    if (continues === undefined) {
      return gpx;
    }
    if (continues === "rte") {
      return { ...gpx, rte: restored(this.#route, gpx.rte ?? []) };
    }
    const [track, ...others] = restored(this.#track, gpx.trk ?? []);
    if (track === undefined) {
      return gpx;
    }
    const whole =
      continues === "trk"
        ? track
        : { ...track, trkseg: restored(this.#segment, track.trkseg ?? []) };
    return { ...gpx, trk: [whole, ...others] };
  }
}
