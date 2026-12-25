import { parseImportedTrack, writeGpx } from "@schlessera/brain-geo";

/** Of its three readers, the one that forgives bad points and has the waypoints too. */
export const parse = parseImportedTrack;
export const write = ({ track }) => writeGpx(track.segments);
export const count = ({ track, waypoints }) => track.segments.flat().length + waypoints.length;
