import type { ExtensionsType } from "@gpx-ts/gpx11";
import type { GpxTrkTrksegTrkpt } from "@gpx-ts/gpx10";
import { XmlDataError } from "@xmlez/adapter";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import * as v1 from "../src/garmin-trackpoint-v1.js";
import * as v2 from "../src/garmin-trackpoint-v2.js";
import type { ExtensionHolder } from "../src/index.js";
import { holder, TPX_1, TPX_2, xmlOf } from "./helpers/nodes.js";

const tpx = (namespace: string, body: string, prefix = "gpxtpx") =>
  `<${prefix}:TrackPointExtension xmlns:${prefix}="${namespace}">${body}</${prefix}:TrackPointExtension>`;

describe("readTrackPointExtension", () => {
  it("reads the extension as typed values, whatever its prefix", () => {
    const point = holder(
      `<other xmlns="urn:a"/>`,
      tpx(TPX_1, "<ns3:atemp>21.5</ns3:atemp><ns3:hr>171</ns3:hr><ns3:cad>85</ns3:cad>", "ns3"),
    );
    const extension = v1.readTrackPointExtension(point);
    expectTypeOf(extension).toEqualTypeOf<v1.TrackPointExtension | undefined>();
    expect(extension).toEqual({ kind: "TrackPointExtension", atemp: 21.5, hr: 171, cad: 85 });
  });

  it("reads speed and course in version 2", () => {
    const point = holder(
      tpx(TPX_2, "<gpxtpx:speed>3.5</gpxtpx:speed><gpxtpx:course>9</gpxtpx:course>"),
    );
    expect(v2.readTrackPointExtension(point)).toMatchObject({ speed: 3.5, course: 9 });
  });

  it("gives undefined when there is none, or one of another version", () => {
    expect(v1.readTrackPointExtension(undefined)).toBeUndefined();
    expect(v1.readTrackPointExtension({})).toBeUndefined();
    expect(v1.readTrackPointExtension(holder(tpx(TPX_2, "")))).toBeUndefined();
    expect(v2.readTrackPointExtension(holder(tpx(TPX_1, "")))).toBeUndefined();
  });

  it("leaves out empty values, and throws for wrong ones unless they are reported", () => {
    const point = holder(
      tpx(TPX_1, "<gpxtpx:hr>?</gpxtpx:hr><gpxtpx:cad/><gpxtpx:atemp>1</gpxtpx:atemp>"),
    );
    expect(() => v1.readTrackPointExtension(point)).toThrow(XmlDataError);
    const onReport = vi.fn();
    const options = { errors: "report", onReport } as const;
    expect(v1.readTrackPointExtension(point, options)).toEqual({
      kind: "TrackPointExtension",
      atemp: 1,
    });
    expect(onReport).toHaveBeenCalledWith(
      expect.objectContaining({ reason: "invalid", path: "/TrackPointExtension/hr" }),
    );
  });
});

describe("withTrackPointExtension", () => {
  it("adds the extension after what is there, and does not change what it is given", () => {
    const point = holder(`<other xmlns="urn:a"/>`);
    const changed = v1.withTrackPointExtension(point, { hr: 171, atemp: 21 });
    expect(xmlOf(changed)).toEqual([
      `<other xmlns="urn:a"/>`,
      tpx(TPX_1, "<gpxtpx:atemp>21</gpxtpx:atemp><gpxtpx:hr>171</gpxtpx:hr>"),
    ]);
    expect(point.content).toHaveLength(1);
  });

  it("puts the extension in the place of the one that is there", () => {
    const point = holder(tpx(TPX_1, "<gpxtpx:hr>1</gpxtpx:hr>"), `<other xmlns="urn:a"/>`);
    const changed = v1.withTrackPointExtension(point, { hr: 2 });
    expect(xmlOf(changed)).toEqual([
      tpx(TPX_1, "<gpxtpx:hr>2</gpxtpx:hr>"),
      `<other xmlns="urn:a"/>`,
    ]);
  });

  it("removes the extension with undefined", () => {
    const point = holder(tpx(TPX_1, ""), `<other xmlns="urn:a"/>`);
    expect(xmlOf(v1.withTrackPointExtension(point, undefined))).toEqual([`<other xmlns="urn:a"/>`]);
    expect(v1.withTrackPointExtension(holder(tpx(TPX_1, "")), undefined)).toEqual({});
  });

  it("starts from nothing", () => {
    expect(v1.readTrackPointExtension(v1.withTrackPointExtension(undefined, { hr: 9 }))).toEqual({
      kind: "TrackPointExtension",
      hr: 9,
    });
  });

  it("fits the extensions of GPX 1.1 and the points of GPX 1.0", () => {
    const extensions: ExtensionsType = v1.withTrackPointExtension(
      undefined as ExtensionsType | undefined,
      { hr: 9 },
    );
    expect(extensions.content).toHaveLength(1);
    const point: GpxTrkTrksegTrkpt = { lat: 1, lon: 2, speed: 3 };
    const changed = v1.withTrackPointExtension(point, { hr: 9 });
    expectTypeOf(changed).toEqualTypeOf<GpxTrkTrksegTrkpt>();
    expect(changed).toMatchObject({ lat: 1, lon: 2, speed: 3 });
    expectTypeOf<ExtensionsType>().toExtend<ExtensionHolder>();
  });
});
