/** Turns the places in a piece into those in the file. */
import { XmlDataError, type XmlContinued } from "@xmlez/adapter";

import type { GpxReadReport } from "../../types.js";
import { elementName } from "./names.js";

const STEP = /^(?<name>.*)\[(?<index>\d+)\]$/;

/** How many elements with a name were in a container before the piece. */
function countBefore({ name: container, before }: XmlContinued, name: string): number {
  const { namespace } = elementName(container);
  return before.get(namespace === "" ? name : `{${namespace}}${name}`) ?? 0;
}

/**
 * The path in the file of a path in a piece, or `undefined` for an attribute of
 * an element that goes on: it was read with an earlier piece.
 *
 * @param continued - The elements that go on, from the root.
 */
function placeOf(path: string, continued: readonly XmlContinued[]): string | undefined {
  const [start = "", root = "", ...steps] = path.split("/");
  const found = [start, root];
  // How many of the elements on the path go on.
  let depth = 1;
  for (const [at, step] of steps.entries()) {
    const container = depth === at + 1 ? continued[at] : undefined;
    if (container === undefined) {
      found.push(step);
      continue;
    }
    if (step.startsWith("@")) {
      return undefined;
    }
    const { name = step, index } = STEP.exec(step)?.groups ?? {};
    const next = continued[depth];
    if (index === "0" && next !== undefined && elementName(next.name).name === name) {
      depth += 1;
    }
    found.push(
      index === undefined ? step : `${name}[${Number(index) + countBefore(container, name)}]`,
    );
  }
  return found.join("/");
}

/** Corrects what a parser says about one piece. */
export class Places {
  readonly #continued: readonly XmlContinued[];
  /** Those that have the place in the file already. An `onReport` can throw them. */
  readonly #correct = new WeakSet<XmlDataError>();

  constructor(continued: readonly XmlContinued[]) {
    this.#continued = continued;
  }

  /** The error with the place in the file. */
  error(error: XmlDataError): XmlDataError {
    const path = placeOf(error.path, this.#continued) ?? error.path;
    if (path === error.path || this.#correct.has(error)) {
      return error;
    }
    const corrected = new XmlDataError(path, error.reason, { cause: error });
    this.#correct.add(corrected);
    return corrected;
  }

  /** The report with the place in the file, or `undefined` when there was one already. */
  report(report: GpxReadReport): GpxReadReport | undefined {
    const path = placeOf(report.path, this.#continued);
    if (path === undefined) {
      return undefined;
    }
    const { error } = report;
    if (error === undefined) {
      return { ...report, path };
    }
    // The message of the report is that of the error, which has the place too.
    const corrected = this.error(error);
    return { ...report, path, message: corrected.message, error: corrected };
  }
}
