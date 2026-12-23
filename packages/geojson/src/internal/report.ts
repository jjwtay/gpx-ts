import type { GeoJsonReport } from "../types.js";

/** Tells that what is at `path` is left out. */
export type Report = (path: string, message: string) => void;

/** The {@link Report} that calls `onReport`, if there is one. */
export function reportTo(onReport: ((report: GeoJsonReport) => void) | undefined): Report {
  return (path, message) => onReport?.({ path, message });
}

/** `report`, without telling the same thing about the same path again. */
export function reportOnce(report: Report): Report {
  const told = new Set<string>();
  return (path, message) => {
    const key = JSON.stringify([path, message]);
    if (!told.has(key)) {
      told.add(key);
      report(path, message);
    }
  };
}
