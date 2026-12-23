/** The values that `coordinateProperties` has for the points of lines. */
import type { Sensors } from "@gpx-ts/extensions";

import { isRecord } from "./property-reader.js";
import type { Report } from "./report.js";
import { SENSOR_NAMES } from "./sensor-names.js";

/** The time and sensor values of a point. */
export interface PointValues {
  readonly time?: string;
  readonly sensors: Sensors;
}

interface Building {
  time?: string;
  sensors: { -readonly [Key in keyof Sensors]: Sensors[Key] };
}

/** Sets a value of a point, and tells whether it has the right type. */
type Assign = (point: Building, value: unknown) => boolean;

const ASSIGN: ReadonlyMap<string, Assign> = new Map([
  [
    "times",
    (point: Building, value: unknown) => {
      if (typeof value !== "string") {
        return false;
      }
      point.time = value;
      return true;
    },
  ],
  ...SENSOR_NAMES.map(({ many, sensor }): [string, Assign] => [
    many,
    (point, value) => {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        return false;
      }
      point.sensors[sensor] = value;
      return true;
    },
  ]),
]);

/** Whether `value` is a list with an item for each of `items`. */
function isListFor(value: unknown, items: readonly unknown[]): value is readonly unknown[] {
  return Array.isArray(value) && value.length === items.length;
}

/**
 * The values of each point of each of `lines`. A list that does not have a
 * value for each point is left out: which value is of which point is not known.
 *
 * @param isMulti - Whether `properties` has a list for each line.
 */
export function pointValues(
  properties: unknown,
  lines: readonly (readonly unknown[])[],
  isMulti: boolean,
  path: string,
  report: Report,
): readonly (readonly PointValues[])[] {
  const points = lines.map((line) => line.map((): Building => ({ sensors: {} })));
  if (properties === undefined) {
    return points;
  }
  if (!isRecord(properties)) {
    report(path, "expected an object");
    return points;
  }
  for (const [name, value] of Object.entries(properties)) {
    const assign = ASSIGN.get(name);
    if (assign === undefined) {
      report(`${path}.${name}`, "GPX has no place for this property");
      continue;
    }
    const lists: unknown = isMulti ? value : [value];
    if (!isListFor(lists, lines)) {
      report(`${path}.${name}`, "expected a list for each line");
      continue;
    }
    for (const [at, line] of points.entries()) {
      const list = lists[at];
      const listPath = isMulti ? `${path}.${name}[${at}]` : `${path}.${name}`;
      if (!isListFor(list, line)) {
        report(listPath, "expected a value or null for each position");
        continue;
      }
      for (const [index, point] of line.entries()) {
        const item = list[index];
        if (item !== null && item !== undefined && !assign(point, item)) {
          report(`${listPath}[${index}]`, "is of the wrong type");
        }
      }
    }
  }
  return points;
}
