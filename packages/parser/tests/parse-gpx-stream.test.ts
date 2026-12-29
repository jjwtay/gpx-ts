import { XmlDataError, XmlParseError } from "@xmlez/adapter";
import { fastXmlParserAdapter as adapter } from "@xmlez/adapter-fast-xml-parser";
import { saxAdapter } from "@xmlez/adapter-sax";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import {
  type GpxDocument,
  type GpxPiece,
  type GpxReadReport,
  parseGpx,
  parseGpxStream,
  type ParseGpxStreamOptions,
  strictReadOptions,
} from "../src/index.js";
import { gpx } from "./fixtures/documents.js";
import { GPX_10, GPX_11 } from "./fixtures/gpx-files.js";
import {
  BROKEN_THIRD_PARTY_FILES,
  SLOPPY_THIRD_PARTY_FILES,
  THIRD_PARTY_FILES,
  thirdPartyFile,
} from "./fixtures/third-party-files.js";
import { joinedPieces } from "./helpers/joined-pieces.js";

/** So short that each point is a piece of its own. */
const EACH = { pieceLength: 1 } as const;

async function collected(pieces: AsyncIterable<GpxPiece>): Promise<readonly GpxPiece[]> {
  const all: GpxPiece[] = [];
  for await (const piece of pieces) all.push(piece);
  return all;
}

async function piecesOf(
  xml: string,
  options: ParseGpxStreamOptions = EACH,
): Promise<readonly GpxPiece[]> {
  return collected(parseGpxStream([xml], adapter, options));
}

const point = (lat: number): string => `<trkpt lat="${lat}" lon="0"/>`;
const route = (name: string) =>
  `<rte><name>${name}</name><rtept lat="1" lon="0"/><rtept lat="2" lon="0"/></rte>`;
const texts = (reports: readonly GpxReadReport[]) =>
  reports.map(({ reason, path, message }) => `${reason} ${path} ${message}`).toSorted();
const late = (value: string): string => `<extensions><x xmlns="urn:x">${value}</x></extensions>`;
const TRACK = gpx(
  "1.1",
  `<metadata><name>File</name></metadata>
   <trk><name>A</name><trkseg>${point(1)}${point(2)}</trkseg><trkseg>${point(3)}</trkseg></trk>
   <trk><name>B</name><trkseg>${point(4)}</trkseg></trk>`,
);

describe("parseGpxStream", () => {
  it("gives a short file as one piece, which is the document of parseGpx", async () => {
    for (const xml of [GPX_10, GPX_11]) {
      expect(await piecesOf(xml, {})).toEqual([parseGpx(xml, adapter)]);
    }
    expectTypeOf<GpxPiece>().toExtend<GpxDocument>();
  });

  it("says what goes on from the piece before", async () => {
    const pieces = await piecesOf(TRACK);
    const points = pieces.flatMap(({ gpx: { trk = [] }, continues }) =>
      trk.map(({ name, trkseg = [] }) => [
        continues,
        name,
        ...trkseg.map(({ trkpt = [] }) => trkpt.map(({ lat }) => lat).join()),
      ]),
    );
    expect(points).toEqual([
      // The name is a piece as well, when pieces are this short.
      [undefined, "A"],
      ["trk", "A", "1"],
      ["trkseg", "A", "2"],
      ["trk", "A", "3"],
      [undefined, "B"],
      ["trk", "B", "4"],
    ]);
  });

  it("says that a route goes on", async () => {
    const pieces = (await piecesOf(gpx("1.0", route("A") + route("B")))).filter(
      ({ gpx: { rte = [] } }) => rte.length > 0,
    );
    expect(
      pieces.map(({ continues, gpx: { rte = [] } }) => [
        continues,
        ...rte.map(({ name, rtept = [] }) => `${name} ${rtept.map(({ lat }) => lat).join()}`),
      ]),
    ).toEqual([
      [undefined, "A "],
      ["rte", "A 1"],
      ["rte", "A 2"],
      [undefined, "B "],
      ["rte", "B 1"],
      ["rte", "B 2"],
    ]);
  });

  it("has what was read of the file in every piece", async () => {
    for (const { version, gpx: root } of await piecesOf(TRACK)) {
      expect(root).toMatchObject({ version, creator: "test" });
    }
    const [, ...later] = await piecesOf(TRACK);
    expect(later.length).toBeGreaterThan(2);
    for (const piece of later) {
      expect(piece).toMatchObject({ gpx: { metadata: { name: "File" } } });
    }
  });

  it("takes a stream of bytes that are cut anywhere", async () => {
    const xml = TRACK.replace("<name>A<", "<name>Zürich 🚲<");
    const bytes = new TextEncoder().encode(xml);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let at = 0; at < bytes.length; at += 7) {
          controller.enqueue(bytes.slice(at, at + 7));
        }
        controller.close();
      },
    });
    const pieces = await collected(parseGpxStream(stream, saxAdapter, EACH));
    expect(joinedPieces(pieces)).toEqual(parseGpx(xml, adapter).gpx);
  });

  it("keeps the extensions of a segment out of the next one", async () => {
    const pieces = await piecesOf(
      gpx("1.1", `<trk><trkseg>${point(1)}${late("a")}</trkseg><trkseg>${point(2)}</trkseg></trk>`),
    );
    const found = pieces.flatMap(({ gpx: { trk = [] } }) =>
      trk.flatMap(({ trkseg = [] }) =>
        trkseg.map((segment) => [segment.trkpt?.[0]?.lat, "extensions" in segment]),
      ),
    );
    expect(found).toEqual([
      [1, false],
      [undefined, true],
      [2, false],
    ]);
  });

  it("cancels the stream when it is stopped early", async () => {
    const cancel = vi.fn();
    const stream = new ReadableStream<string>({
      pull: (controller) => controller.enqueue(TRACK.slice(0, -"</trk></gpx>".length)),
      cancel,
    });
    for await (const piece of parseGpxStream(stream, adapter, EACH)) {
      expect(piece.version).toBe("1.1");
      break;
    }
    expect(cancel).toHaveBeenCalledOnce();
  });
});

const files = [
  ["the GPX 1.0 fixture", GPX_10],
  ["the GPX 1.1 fixture", GPX_11],
  ...[...THIRD_PARTY_FILES, ...SLOPPY_THIRD_PARTY_FILES, ...BROKEN_THIRD_PARTY_FILES].map(
    ([path]) => [path, thirdPartyFile(path)] as const,
  ),
] as const;

describe.each(files)("%s in pieces", (_name, xml) => {
  it.each([1, 500, 5000])("of %i characters is the whole file", async (pieceLength) => {
    const pieces = await piecesOf(xml, { pieceLength });
    expect(joinedPieces(pieces)).toEqual(parseGpx(xml, adapter).gpx);
  });

  it("has the reports of the whole file, with the same paths", async () => {
    const [whole, inPieces]: [GpxReadReport[], GpxReadReport[]] = [[], []];
    parseGpx(xml, adapter, { onReport: (report) => whole.push(report) });
    await piecesOf(xml, { ...EACH, onReport: (report) => inPieces.push(report) });
    expect(texts(inPieces)).toEqual(texts(whole));
  });
});

describe.each([
  ["with a prefix", TRACK.replaceAll(/<(\/?)(?=[a-z])/g, "<$1g:").replace("xmlns=", "xmlns:g=")],
  ["without a namespace", TRACK.replace(/ xmlns="[^"]*"/, "")],
  ["with an https namespace", TRACK.replace("http:", "https:")],
])("GPX %s", (_name, xml) => {
  it("is cut at each point too", async () => {
    const pieces = await piecesOf(xml);
    expect(pieces).toHaveLength((await piecesOf(TRACK)).length);
    expect(joinedPieces(pieces)).toEqual(parseGpx(xml, adapter).gpx);
    expect(parseGpx(xml, adapter).gpx.trk).toHaveLength(2);
  });
});

describe("errors in pieces", () => {
  const BROKEN = gpx(
    "1.1",
    `<trk foo="1"><trkseg bar="2">${point(1)}</trkseg><trkseg bar="3">${point(2)}${point(3)}
     <trkpt lat="4" lon="0"><ele>high</ele></trkpt></trkseg></trk>`,
  );

  it("have the place in the file, and come once", async () => {
    const reports: GpxReadReport[] = [];
    await piecesOf(BROKEN, { ...EACH, onReport: (report) => reports.push(report) });
    expect(reports.map(({ path }) => path).toSorted()).toEqual([
      "/gpx/trk[0]/@foo",
      "/gpx/trk[0]/trkseg[0]/@bar",
      "/gpx/trk[0]/trkseg[1]/@bar",
      "/gpx/trk[0]/trkseg[1]/trkpt[2]/ele",
    ]);
    const { error } = reports.find(({ reason }) => reason === "invalid") ?? {};
    expect(error).toBeInstanceOf(XmlDataError);
    expect(error?.path).toBe("/gpx/trk[0]/trkseg[1]/trkpt[2]/ele");
  });

  it("are thrown when their piece is asked for, after those before it", async () => {
    const seen: GpxPiece[] = [];
    const read = async (): Promise<void> => {
      const options = { ...EACH, errors: "throw" } as const;
      for await (const piece of parseGpxStream([BROKEN], adapter, options)) seen.push(piece);
    };
    await expect(read()).rejects.toThrow(
      /^\/gpx\/trk\[0\]\/trkseg\[1\]\/trkpt\[2\]\/ele: expected a number/,
    );
    expect(seen.length).toBeGreaterThanOrEqual(3);
  });

  it("are the same for what is not GPX, not XML, cut off or too long", async () => {
    await expect(piecesOf("<kml/>")).rejects.toThrow(XmlDataError);
    await expect(piecesOf(TRACK, { ...EACH, read: strictReadOptions })).resolves.toHaveLength(
      (await piecesOf(TRACK)).length,
    );
    await expect(
      piecesOf(`<gpx><wpt lat="1" lon="2"/></gpx>`, { read: strictReadOptions }),
    ).rejects.toThrow(/expected root/);
    await expect(piecesOf(TRACK.slice(0, -20))).rejects.toThrow(XmlParseError);
    await expect(piecesOf(TRACK, { ...EACH, maxPieceLength: 200 })).rejects.toThrow(XmlParseError);
    await expect(piecesOf(TRACK, { pieceLength: 0 })).rejects.toThrow(RangeError);
    await expect(piecesOf(TRACK, { maxPieceLength: Number.NaN })).rejects.toThrow(RangeError);
  });
});
