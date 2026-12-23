import type { GpxVersion } from "../types.js";

/** The namespace of each GPX version. */
export const GPX_NAMESPACES: Readonly<Record<GpxVersion, string>> = {
  "1.0": "http://www.topografix.com/GPX/1/0",
  "1.1": "http://www.topografix.com/GPX/1/1",
};
