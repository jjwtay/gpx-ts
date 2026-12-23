/** Reads and writes the one element of Garmin's PowerExtension v1, which is only a number. */
import { createElement, createText, XmlDataError } from "@xmlez/adapter";

import type { ExtensionHolder } from "../types.js";
import { findElement, replaceElement } from "./holder.js";
import { finiteNumber, textOf } from "./number.js";

const NAMESPACE = "http://www.garmin.com/xmlschemas/PowerExtension/v1";
const NAMES = [`{${NAMESPACE}}PowerInWatts`];

/**
 * Reads the power at a track point, from the `<PowerInWatts>` element of
 * Garmin's PowerExtension v1.
 *
 * Some programs write a `<power>` element of no schema instead.
 * `sensorsOf` of `@gpx-ts/extensions` reads both.
 *
 * @param holder - The `extensions` of a GPX 1.1 point, or a GPX 1.0 point itself.
 * @returns The power in watts, or `undefined` when there is none.
 * @throws `XmlDataError` from `@xmlez/adapter` when it is not a number.
 *
 * @example
 * ```ts
 * const watts = readPowerInWatts(point.extensions);
 * ```
 */
export function readPowerInWatts(holder: ExtensionHolder | undefined): number | undefined {
  const element = findElement(holder, NAMES);
  const text = element === undefined ? "" : textOf(element);
  if (text === "") {
    return undefined;
  }
  const value = finiteNumber(text);
  if (value === undefined) {
    throw new XmlDataError("/PowerInWatts", `expected a number, got "${text}"`);
  }
  return value;
}

/**
 * Writes the power at a track point, in the place of the one that is there
 * or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 point, or a GPX 1.0 point itself.
 * @param watts - A whole number of watts, or `undefined` to remove the power.
 * @returns A copy of `holder` with the power.
 *
 * @example
 * ```ts
 * const changed = { ...point, extensions: withPowerInWatts(point.extensions, 250) };
 * ```
 */
export function withPowerInWatts<Holder extends ExtensionHolder>(
  holder: Holder,
  watts: number | undefined,
): Holder;
/** Writes the power also where there are no extensions yet. */
export function withPowerInWatts(
  holder: ExtensionHolder | undefined,
  watts: number | undefined,
): ExtensionHolder;
export function withPowerInWatts(
  holder: ExtensionHolder | undefined,
  watts: number | undefined,
): ExtensionHolder {
  const element =
    watts === undefined
      ? undefined
      : createElement("pwr:PowerInWatts", { "xmlns:pwr": NAMESPACE }, [createText(String(watts))]);
  return replaceElement(holder, NAMES, element);
}
