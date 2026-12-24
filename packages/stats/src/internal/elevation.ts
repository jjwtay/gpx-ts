import type { ElevationStats, StatsPoint } from "../types.js";

/** The elevations of `lines`. Nothing goes up or down from one line to the next. */
export function elevationOf(
  lines: readonly (readonly StatsPoint[])[],
  minChange: number,
): ElevationStats | undefined {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  let gain = 0;
  let loss = 0;
  for (const line of lines) {
    /** The elevation up to which changes are counted. */
    let counted: number | undefined;
    for (const { ele } of line) {
      if (ele === undefined || !Number.isFinite(ele)) {
        continue;
      }
      min = Math.min(min, ele);
      max = Math.max(max, ele);
      counted ??= ele;
      const change = ele - counted;
      if (Math.abs(change) >= minChange) {
        gain += Math.max(0, change);
        loss += Math.max(0, -change);
        counted = ele;
      }
    }
  }
  return min > max ? undefined : { min, max, gain, loss };
}
