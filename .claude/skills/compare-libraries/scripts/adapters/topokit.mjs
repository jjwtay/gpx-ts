import { parseGpx, toGpx } from "topokit/formats";

export const parse = parseGpx;
/** It writes one track, so the segments of all tracks go into that. */
export const write = ({ name, description, tracks }) =>
  toGpx(
    tracks.flatMap(({ segments }) => segments),
    { name: name ?? tracks[0]?.name, description, type: tracks[0]?.type },
  );
export const count = ({ waypoints, routes, tracks }) =>
  waypoints.length +
  routes.flatMap(({ points }) => points).length +
  tracks.flatMap(({ segments }) => segments.flat()).length;
