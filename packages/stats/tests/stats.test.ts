import type { GpxTrk as Trk10 } from "@gpx-ts/gpx10";
import type { TrkType as Trk11, WptType } from "@gpx-ts/gpx11";
import { describe, expect, expectTypeOf, it } from "vitest";

import {
  distanceBetween,
  pointStats,
  routeStats,
  trackStats,
  type GpxStats,
  type StatsPoint,
  type StatsTrack,
} from "../src/index.js";

/** Points about 111 m apart, to the north. */
const at = (index: number, rest: Omit<StatsPoint, "lat" | "lon"> = {}): StatsPoint => ({
  lat: index / 1000,
  lon: 0,
  ...rest,
});
const STEP = distanceBetween(at(0), at(1));
const start = (time: string) => pointStats([at(0, { time })]).start?.toISOString();
const elevations = (...values: readonly number[]) => values.map((ele, index) => at(index, { ele }));

describe("pointStats", () => {
  it("has only counts and a distance without times and elevations", () => {
    expect(pointStats([])).toEqual({ points: 0, distance: 0 });
    expect(pointStats([at(0)])).toEqual({ points: 1, distance: 0 });
    const stats = pointStats([at(0), at(1), at(3)]);
    expect(Object.keys(stats)).toEqual(["points", "distance"]);
    expect(stats.distance).toBeCloseTo(3 * STEP, 6);
  });

  it("leaves out points without a finite position", () => {
    const stats = pointStats([at(0), { lat: Number.NaN, lon: 0, ele: 9000 }, at(1)]);
    expect(stats.points).toBe(2);
    expect(stats.distance).toBeCloseTo(STEP, 6);
    expect(stats.elevation).toBeUndefined();
  });

  it("adds up the time, and the time in motion", () => {
    const stats = pointStats([
      at(0, { time: "2024-05-01T10:00:00Z" }),
      at(1, { time: "2024-05-01T10:01:00Z" }),
      at(1, { time: "2024-05-01T10:11:00Z" }),
      at(2, { time: "2024-05-01T10:12:00Z" }),
    ]);
    expect(stats.start).toEqual(new Date("2024-05-01T10:00:00Z"));
    expect(stats.end).toEqual(new Date("2024-05-01T10:12:00Z"));
    expect(stats.duration).toBe(720);
    expect(stats.movingDuration).toBe(120);
    expect(stats.averageSpeed).toBeCloseTo((2 * STEP) / 720, 6);
    expect(stats.averageMovingSpeed).toBeCloseTo((2 * STEP) / 120, 6);
  });

  it("takes another speed from which there is motion", () => {
    const points = [
      at(0, { time: "2024-05-01T10:00:00Z" }),
      at(1, { time: "2024-05-01T10:01:00Z" }),
    ];
    const stats = pointStats(points, { minMovingSpeed: 5 });
    expect(stats.movingDuration).toBe(0);
    expect(stats.averageMovingSpeed).toBeUndefined();
    expect(stats.averageSpeed).toBeCloseTo(STEP / 60, 6);
  });

  it("measures over points without a time, or with one that is no time", () => {
    const stats = pointStats([
      at(0, { time: "2024-05-01T10:00:00Z" }),
      at(1),
      at(2, { time: "yesterday" }),
      at(3, { time: "2024-05-01T10:03:00Z" }),
    ]);
    expect(stats.duration).toBe(180);
    expect(stats.movingDuration).toBe(180);
    expect(stats.averageMovingSpeed).toBeCloseTo((3 * STEP) / 180, 6);
  });

  it("reads every way that GPX writes a time, and without a zone as UTC", () => {
    expect(start("2024-05-01T10:00:00")).toBe("2024-05-01T10:00:00.000Z");
    expect(start("2024-05-01T10:00:00+02:00")).toBe("2024-05-01T08:00:00.000Z");
    expect(start(" 2024-05-01T10:00:00.2073437Z ")).toBe("2024-05-01T10:00:00.207Z");
    expect(start("2024-05-01")).toBeUndefined();
    expect(start("2024-13-01T10:00:00Z")).toBeUndefined();
  });

  it("has no speed for a duration of zero, and never a negative time", () => {
    const time = "2024-05-01T10:00:00Z";
    const still = pointStats([at(0, { time }), at(1, { time })]);
    expect(still.duration).toBe(0);
    expect(still.averageSpeed).toBeUndefined();
    const back = pointStats([at(0, { time }), at(1, { time: "2024-05-01T09:00:00Z" })]);
    expect(back.duration).toBe(3600);
    expect(back.movingDuration).toBe(0);
  });

  it("has the elevations, and what goes up and down", () => {
    expect(pointStats(elevations(100, 110, 105, 120)).elevation).toEqual({
      min: 100,
      max: 120,
      gain: 25,
      loss: 5,
    });
    expect(pointStats(elevations(100, Number.NaN, 90)).elevation).toEqual({
      min: 90,
      max: 100,
      gain: 0,
      loss: 10,
    });
  });

  it("ignores small changes of the elevation, when asked", () => {
    const noisy = elevations(100, 101, 100, 101, 104, 103, 104);
    expect(pointStats(noisy).elevation).toMatchObject({ gain: 6, loss: 2 });
    expect(pointStats(noisy, { minElevationChange: 3 }).elevation).toEqual({
      min: 100,
      max: 104,
      gain: 4,
      loss: 0,
    });
  });
});

describe("trackStats", () => {
  const track = {
    trkseg: [
      {
        trkpt: [
          at(0, { ele: 10, time: "2024-05-01T10:00:00Z" }),
          at(1, { ele: 20, time: "2024-05-01T10:01:00Z" }),
        ],
      },
      {},
      {
        trkpt: [
          at(5, { ele: 90, time: "2024-05-01T11:00:00Z" }),
          at(6, { ele: 80, time: "2024-05-01T11:01:00Z" }),
        ],
      },
    ],
  };

  it("counts no distance, climb or motion between segments", () => {
    const stats = trackStats(track);
    expect(stats.points).toBe(4);
    expect(stats.distance).toBeCloseTo(2 * STEP, 6);
    expect(stats.elevation).toEqual({ min: 10, max: 90, gain: 10, loss: 10 });
    expect(stats.movingDuration).toBe(120);
  });

  it("has the time from the first point to the last", () => {
    expect(trackStats(track).duration).toBe(3660);
  });

  it("reads a track without segments", () => {
    expect(trackStats({})).toEqual({ points: 0, distance: 0 });
  });
});

describe("routeStats", () => {
  it("is that of its points", () => {
    const rtept = elevations(1, 2, 3);
    expect(routeStats({ rtept })).toEqual(pointStats(rtept));
    expect(routeStats({})).toEqual({ points: 0, distance: 0 });
  });
});

describe("the types", () => {
  it("take the points and tracks of both GPX versions", () => {
    expectTypeOf<WptType>().toExtend<StatsPoint>();
    expectTypeOf<Trk10>().toExtend<StatsTrack>();
    expectTypeOf<Trk11>().toExtend<StatsTrack>();
    expectTypeOf(trackStats).returns.toEqualTypeOf<GpxStats>();
  });
});
