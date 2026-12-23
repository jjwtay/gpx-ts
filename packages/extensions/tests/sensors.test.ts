import { describe, expect, expectTypeOf, it } from "vitest";

import { sensorsOf, type Sensors } from "../src/index.js";
import { GPX_11, GPXX, holder, POWER, TPX_1, TPX_2 } from "./helpers/nodes.js";

const sensors = (...xml: readonly string[]) => sensorsOf({ extensions: holder(...xml) });

describe("sensorsOf", () => {
  it("reads both versions of Garmin's track point extension", () => {
    const values = `<t:atemp>21</t:atemp><t:wtemp>9</t:wtemp><t:depth>2</t:depth><t:hr>171</t:hr><t:cad>85</t:cad>`;
    const common = {
      temperature: 21,
      waterTemperature: 9,
      depth: 2,
      heartRate: 171,
      cadence: 85,
    };
    const v1 = `<t:TrackPointExtension xmlns:t="${TPX_1}">${values}</t:TrackPointExtension>`;
    expect(sensors(v1)).toEqual(common);
    const v2 = `<t:TrackPointExtension xmlns:t="${TPX_2}">${values}<t:speed>3</t:speed><t:course>90</t:course></t:TrackPointExtension>`;
    expect(sensors(v2)).toEqual({ ...common, speed: 3, course: 90 });
    expectTypeOf(sensorsOf).returns.toEqualTypeOf<Sensors>();
  });

  it("reads the other places that programs put them in", () => {
    expect(sensors(`<PowerInWatts xmlns="${POWER}">250</PowerInWatts>`)).toEqual({ power: 250 });
    // As in the exports of Apple Watch workouts.
    expect(
      sensors(
        `<t:PowerExtension xmlns:t="${TPX_1}"><t:PowerInWatts>9</t:PowerInWatts></t:PowerExtension>`,
      ),
    ).toEqual({ power: 9 });
    expect(sensors(`<power xmlns="${GPX_11}">75</power>`)).toEqual({ power: 75 });
    // As in the exports of Apple Health.
    expect(
      sensors(`<speed xmlns="${GPX_11}">1.3</speed>`, `<course xmlns="${GPX_11}">101.7</course>`),
    ).toEqual({ speed: 1.3, course: 101.7 });
    expect(sensors(`<power>75</power>`)).toEqual({ power: 75 });
    expect(
      sensors(
        `<x:TrackPointExtension xmlns:x="${GPXX}"><x:Temperature>4</x:Temperature><x:Depth>1</x:Depth></x:TrackPointExtension>`,
      ),
    ).toEqual({ temperature: 4, depth: 1 });
    const data = "http://www.cluetrust.com/XML/GPXDATA/1/0";
    expect(
      sensors(
        `<g:hr xmlns:g="${data}">120</g:hr>`,
        `<g:cadence xmlns:g="${data}">80</g:cadence>`,
        `<g:temp xmlns:g="${data}">15.5</g:temp>`,
      ),
    ).toEqual({ heartRate: 120, cadence: 80, temperature: 15.5 });
  });

  it("reads the nodes, speed and course of a GPX 1.0 point", () => {
    const point = holder(
      `<t:TrackPointExtension xmlns:t="${TPX_2}"><t:hr>99</t:hr><t:speed>8</t:speed></t:TrackPointExtension>`,
    );
    expect(sensorsOf({ ...point, speed: 3, course: 10 })).toEqual({
      heartRate: 99,
      speed: 3,
      course: 10,
    });
  });

  it("takes the first of two, and skips what is not a number or not known", () => {
    expect(
      sensors(
        `<t:TrackPointExtension xmlns:t="${TPX_1}"><t:hr/><t:hr>abc</t:hr><t:hr>NaN</t:hr><t:hr>1</t:hr><t:hr>2</t:hr></t:TrackPointExtension>`,
        `<hr xmlns="urn:other">5</hr>`,
      ),
    ).toEqual({ heartRate: 1 });
  });

  it("gives nothing for a point without extensions", () => {
    expect(sensorsOf({})).toEqual({});
    expect(sensorsOf({ extensions: {} })).toEqual({});
  });
});
