/** Small GPX documents, written in the tests. */
import type { GpxVersion } from "../../src/index.js";

export const NAMESPACE_10 = "http://www.topografix.com/GPX/1/0";
export const NAMESPACE_11 = "http://www.topografix.com/GPX/1/1";

export const NAMESPACES: Readonly<Record<GpxVersion, string>> = {
  "1.0": NAMESPACE_10,
  "1.1": NAMESPACE_11,
};

/** A valid `<gpx>` element with `body` in it. */
export function gpx(version: GpxVersion, body = ""): string {
  return `<gpx xmlns="${NAMESPACES[version]}" version="${version}" creator="test">${body}</gpx>`;
}
