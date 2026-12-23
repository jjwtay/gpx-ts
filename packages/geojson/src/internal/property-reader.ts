import type { LinkType } from "@gpx-ts/gpx11";

import { defined } from "./defined.js";
import type { Report } from "./report.js";

/**
 * Reads properties by name, and reports those that have a value of another
 * type. A property can be read again, for another geometry of the same feature.
 */
export interface PropertyReader {
  readonly text: (name: string) => string | undefined;
  /** A finite number. */
  readonly number: (name: string) => number | undefined;
  /** A whole number that is not negative. */
  readonly count: (name: string) => number | undefined;
  readonly oneOf: <Value extends string>(
    name: string,
    values: readonly Value[],
  ) => Value | undefined;
  /** The first group of `pattern` in a text. */
  readonly matching: (name: string, pattern: RegExp, expected: string) => string | undefined;
  readonly links: (name: string) => readonly LinkType[] | undefined;
  /** Any value, which the caller has to check. */
  readonly unknown: (name: string) => unknown;
  /** Reports the properties that nothing has read. */
  readonly finish: () => void;
}

export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** `value` as a link, or `undefined` when it is not one. */
function linkOf(value: unknown): LinkType | undefined {
  if (!isRecord(value) || typeof value["href"] !== "string") {
    return undefined;
  }
  const { text, type } = value;
  return {
    href: value["href"],
    ...defined({
      text: typeof text === "string" ? text : undefined,
      type: typeof type === "string" ? type : undefined,
    }),
  };
}

/** Reads `properties`, which are at `path`. One that is `null` is as one that is not there. */
export function propertyReader(properties: unknown, path: string, report: Report): PropertyReader {
  const values = new Map<string, unknown>(
    Object.entries(isRecord(properties) ? properties : {}).filter(
      ([, value]) => value !== null && value !== undefined,
    ),
  );
  const taken = new Set<string>();
  const take = (name: string): unknown => {
    taken.add(name);
    return values.get(name);
  };
  /** What `convert` makes of the value, or a report when that is nothing. */
  const read = <Value>(
    name: string,
    expected: string,
    convert: (value: unknown) => Value | undefined,
  ): Value | undefined => {
    const value = take(name);
    const converted = value === undefined ? undefined : convert(value);
    if (value !== undefined && converted === undefined) {
      report(`${path}.${name}`, `expected ${expected}`);
    }
    return converted;
  };
  return {
    text: (name) =>
      read(name, "a text", (value) => (typeof value === "string" ? value : undefined)),
    number: (name) =>
      read(name, "a finite number", (value) =>
        typeof value === "number" && Number.isFinite(value) ? value : undefined,
      ),
    count: (name) =>
      read(name, "a whole number that is not negative", (value) =>
        typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined,
      ),
    oneOf: (name, allowed) =>
      read(name, `one of ${allowed.join(", ")}`, (value) =>
        allowed.find((candidate) => candidate === value),
      ),
    matching: (name, pattern, expected) =>
      read(name, expected, (value) =>
        typeof value === "string" ? pattern.exec(value)?.[1] : undefined,
      ),
    links: (name) => {
      const value = take(name);
      if (value === undefined) {
        return undefined;
      }
      if (!Array.isArray(value)) {
        report(`${path}.${name}`, "expected a list of links");
        return undefined;
      }
      const links = value.flatMap((item: unknown, at) => {
        const link = linkOf(item);
        if (link === undefined) {
          report(`${path}.${name}[${at}]`, "expected a link with a href");
        }
        return link ?? [];
      });
      return links.length === 0 ? undefined : links;
    },
    unknown: take,
    finish: () => {
      for (const name of values.keys()) {
        if (!taken.has(name)) {
          report(`${path}.${name}`, "GPX has no place for this property");
        }
      }
    },
  };
}
