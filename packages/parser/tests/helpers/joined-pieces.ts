/** Puts the pieces of `parseGpxStream` together again. */
import type { GpxPiece } from "../../src/index.js";

type Lists = Readonly<Record<string, readonly unknown[] | undefined>>;
type Element = Readonly<Record<string, unknown>>;

const listOf = (element: Element, name: string): readonly Element[] =>
  ((element as Lists)[name] ?? []) as readonly Element[];

/** What the later one has, which has all else of the earlier one, with the lists of both. */
function joined(earlier: Element, later: Element, lists: readonly string[]): Element {
  const both = lists.flatMap((name) => {
    const list = [...listOf(earlier, name), ...listOf(later, name)];
    return list.length === 0 ? [] : [[name, list] as const];
  });
  return { ...later, ...Object.fromEntries(both) };
}

function add(gpx: Element, { continues, gpx: piece }: GpxPiece): Element {
  const next = piece as unknown as Element;
  const name = continues === "rte" ? "rte" : "trk";
  const [first, ...others] = listOf(next, name);
  const before = listOf(gpx, name);
  const last = before.at(-1);
  if (continues === undefined || first === undefined || last === undefined) {
    return joined(gpx, next, ["wpt", "rte", "trk"]);
  }
  const one = { ...last };
  let whole = joined(one, first, ["rtept", "trkseg"]);
  if (continues === "trkseg") {
    const segments = listOf(last, "trkseg");
    const [segment = {}, ...more] = listOf(first, "trkseg");
    const cut = joined(segments.at(-1) ?? {}, segment, ["trkpt"]);
    whole = { ...first, trkseg: [...segments.slice(0, -1), cut, ...more] };
  }
  const list = [...before.slice(0, -1), whole, ...others];
  const rest = joined(
    gpx,
    next,
    ["wpt", "rte", "trk"].filter((other) => other !== name),
  );
  return { ...rest, [name]: list };
}

export function joinedPieces(pieces: readonly GpxPiece[]): Element | undefined {
  const [first, ...others] = pieces;
  return others.reduce<Element | undefined>(
    (gpx, piece) => gpx && add(gpx, piece),
    first?.gpx as unknown as Element | undefined,
  );
}
