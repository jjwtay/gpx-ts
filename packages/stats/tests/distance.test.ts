import { describe, expect, it } from "vitest";

import { cumulativeDistances, distanceBetween } from "../src/index.js";

/** A degree along a great circle of a sphere with the mean radius of the Earth. */
const DEGREE = 111_195.08;

describe("distanceBetween", () => {
  it.each([
    ["the same point", { lat: 47, lon: 8 }, { lat: 47, lon: 8 }, 0],
    ["a degree north", { lat: 0, lon: 0 }, { lat: 1, lon: 0 }, DEGREE],
    ["a degree east on the equator", { lat: 0, lon: 0 }, { lat: 0, lon: 1 }, DEGREE],
    ["across the antimeridian", { lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 }, DEGREE],
    ["from pole to pole", { lat: 90, lon: 0 }, { lat: -90, lon: 50 }, 180 * DEGREE],
  ])("gives metres: %s", (_name, from, to, expected) => {
    expect(Math.abs(distanceBetween(from, to) - expected)).toBeLessThan(2);
    expect(distanceBetween(to, from)).toBeCloseTo(distanceBetween(from, to), 6);
  });
});

describe("cumulativeDistances", () => {
  it("has the distance from the start for each point", () => {
    const [first, second, third] = cumulativeDistances([
      { lat: 0, lon: 0 },
      { lat: 1, lon: 0 },
      { lat: 0, lon: 0 },
    ]);
    expect(first).toBe(0);
    expect(second).toBeCloseTo(DEGREE, 0);
    expect(third).toBeCloseTo(2 * DEGREE, 0);
  });

  it("does not move for a point without a finite position", () => {
    const distances = cumulativeDistances([
      { lat: 0, lon: 0 },
      { lat: Number.NaN, lon: 0 },
      { lat: 1, lon: 0 },
    ]);
    expect(distances.slice(0, 2)).toEqual([0, 0]);
    expect(distances[2]).toBeCloseTo(DEGREE, 0);
  });

  it("is empty without points", () => {
    expect(cumulativeDistances([])).toEqual([]);
  });
});
