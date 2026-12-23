/** Reads and writes the elements of TopoGrafix's gpx_style 0.2. */
import type { Line, Fill, Text } from "../generated/topografix-style.js";
import {
  buildFill,
  buildLine,
  buildText,
  parseFill,
  parseLine,
  parseText,
} from "../generated/topografix-style.xml.js";
import type { ExtensionHolder, ExtensionValue, ReadExtensionOptions } from "../types.js";
import { codec, type Codec } from "./codec.js";

const NAMESPACE = "http://www.topografix.com/GPX/gpx_style/0/2";

const lineCodec: Codec<Line> = codec({
  namespace: NAMESPACE,
  name: "line",
  parse: parseLine,
  build: (value, adapter) => buildLine({ ...value, kind: "line" }, adapter),
});

/**
 * Reads the `<line>` element of TopoGrafix's gpx_style 0.2: the
 * color, opacity, width and dashes of a line.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readLine(track.extensions);
 * ```
 */
export function readLine(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): Line | undefined {
  return lineCodec.read(holder, options);
}

/**
 * Writes the `<line>` element of TopoGrafix's gpx_style 0.2: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withLine(track.extensions, { color: "ff0000", width: 1 });
 * const changed = { ...track, extensions };
 * ```
 */
export function withLine<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<Line> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withLine(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Line> | undefined,
): ExtensionHolder;
export function withLine(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Line> | undefined,
): ExtensionHolder {
  return lineCodec.write(holder, value);
}

const fillCodec: Codec<Fill> = codec({
  namespace: NAMESPACE,
  name: "fill",
  parse: parseFill,
  build: (value, adapter) => buildFill({ ...value, kind: "fill" }, adapter),
});

/**
 * Reads the `<fill>` element of TopoGrafix's gpx_style 0.2: the
 * color, opacity and pattern of a filled area.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readFill(track.extensions);
 * ```
 */
export function readFill(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): Fill | undefined {
  return fillCodec.read(holder, options);
}

/**
 * Writes the `<fill>` element of TopoGrafix's gpx_style 0.2: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withFill(track.extensions, { color: "ff0000", opacity: 0.5 });
 * const changed = { ...track, extensions };
 * ```
 */
export function withFill<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<Fill> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withFill(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Fill> | undefined,
): ExtensionHolder;
export function withFill(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Fill> | undefined,
): ExtensionHolder {
  return fillCodec.write(holder, value);
}

const textCodec: Codec<Text> = codec({
  namespace: NAMESPACE,
  name: "text",
  parse: parseText,
  build: (value, adapter) => buildText({ ...value, kind: "text" }, adapter),
});

/**
 * Reads the `<text>` element of TopoGrafix's gpx_style 0.2: the
 * color, font and alignment of a text.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param options - How an element with errors is read; see {@link ReadExtensionOptions}.
 * @returns The element, or `undefined` when there is none. Of several, the first.
 * @throws `XmlDataError` from `@xmlez/adapter` when a value does not fit,
 * unless `errors` is `"report"`.
 *
 * @example
 * ```ts
 * const extension = readText(waypoint.extensions);
 * ```
 */
export function readText(
  holder: ExtensionHolder | undefined,
  options?: ReadExtensionOptions,
): Text | undefined {
  return textCodec.read(holder, options);
}

/**
 * Writes the `<text>` element of TopoGrafix's gpx_style 0.2: puts it in the place of the
 * one that is there, or after the other extensions. Nothing is changed in place.
 *
 * @param holder - The `extensions` of a GPX 1.1 element, or a GPX 1.0 element itself.
 * @param value - The whole element, or `undefined` to remove the one that is there.
 * @returns A copy of `holder` with the element.
 *
 * @example
 * ```ts
 * const extensions = withText(waypoint.extensions, { color: "ff0000" });
 * const changed = { ...waypoint, extensions };
 * ```
 */
export function withText<Holder extends ExtensionHolder>(
  holder: Holder,
  value: ExtensionValue<Text> | undefined,
): Holder;
/** Writes the element also where there are no extensions yet. */
export function withText(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Text> | undefined,
): ExtensionHolder;
export function withText(
  holder: ExtensionHolder | undefined,
  value: ExtensionValue<Text> | undefined,
): ExtensionHolder {
  return textCodec.write(holder, value);
}
