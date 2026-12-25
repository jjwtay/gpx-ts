import { describe, expect, it } from "vitest";

import * as gpxx from "../src/garmin-gpx-v3.js";
import { readPowerInWatts, withPowerInWatts } from "../src/garmin-power-v1.js";
import * as groundspeak from "../src/groundspeak-cache.js";
import * as style from "../src/topografix-style.js";
import { GPXX, holder, POWER, xmlOf } from "./helpers/nodes.js";

/** A point with the power that is written as `text`. */
function power(text: string) {
  return holder(`<PowerInWatts xmlns="${POWER}">${text}</PowerInWatts>`);
}

/** A waypoint with a geocache in a version of its namespace. */
function cache(namespace: string) {
  return holder(
    `<groundspeak:cache id="7" available="True" xmlns:groundspeak="${namespace}"><groundspeak:name>Oak</groundspeak:name><groundspeak:owner id="1">Ann</groundspeak:owner><groundspeak:difficulty>2.5</groundspeak:difficulty></groundspeak:cache>`,
  );
}

describe("garmin-power-v1", () => {
  it("reads, writes and removes the power", () => {
    const point = holder(`<pwr:PowerInWatts xmlns:pwr="${POWER}"> 250 </pwr:PowerInWatts>`);
    expect(readPowerInWatts(point)).toBe(250);
    expect(readPowerInWatts(undefined)).toBeUndefined();
    expect(xmlOf(withPowerInWatts(point, 260))).toEqual([
      `<pwr:PowerInWatts xmlns:pwr="${POWER}">260</pwr:PowerInWatts>`,
    ]);
    expect(withPowerInWatts(point, undefined)).toEqual({});
  });

  it("does not read what is not a number", () => {
    expect(readPowerInWatts(power(""))).toBeUndefined();
    expect(() => readPowerInWatts(power("high"))).toThrow("/PowerInWatts");
  });
});

describe("garmin-gpx-v3", () => {
  it("reads and writes the color of a track", () => {
    const track = holder(
      `<gpxx:TrackExtension xmlns:gpxx="${GPXX}"><gpxx:DisplayColor>Red</gpxx:DisplayColor></gpxx:TrackExtension>`,
    );
    expect(gpxx.readTrackExtension(track)).toEqual({ kind: "TrackExtension", DisplayColor: "Red" });
    const blue = gpxx.withTrackExtension(track, { DisplayColor: "Blue" });
    expect(gpxx.readTrackExtension(blue)?.DisplayColor).toBe("Blue");
  });

  it("has the extensions of waypoints, routes, route points and track points", () => {
    const waypoint = gpxx.withWaypointExtension(undefined, {
      Proximity: 10,
      Categories: { Category: ["Hut"] },
      PhoneNumber: [{ Category: "Home", value: "1" }],
    });
    expect(gpxx.readWaypointExtension(waypoint)).toMatchObject({
      Categories: { Category: ["Hut"] },
      PhoneNumber: [{ Category: "Home", value: "1" }],
    });
    const route = gpxx.withRouteExtension(undefined, { IsAutoNamed: true });
    expect(gpxx.readRouteExtension(route)?.IsAutoNamed).toBe(true);
    const routePoint = gpxx.withRoutePointExtension(undefined, { rpt: [{ lat: 1, lon: 2 }] });
    expect(gpxx.readRoutePointExtension(routePoint)?.rpt).toEqual([{ lat: 1, lon: 2 }]);
    const point = gpxx.withTrackPointExtension(undefined, { Temperature: 4 });
    expect(gpxx.readTrackPointExtension(point)?.Temperature).toBe(4);
  });
});

describe("topografix-style", () => {
  it("reads and writes the style of a line, a fill and a text", () => {
    const line = { color: "893380", opacity: 0.5, width: 0.79, linecap: "round" } as const;
    const track = style.withLine(undefined, line);
    expect(style.readLine(track)).toEqual({ kind: "line", ...line });
    const both = style.withFill(track, { color: "ffffff" });
    expect(style.readFill(both)?.color).toBe("ffffff");
    expect(style.readLine(both)).toEqual(style.readLine(track));
    const text = style.withText(undefined, { font: { family: { generic: "serif" }, size: 3 } });
    expect(style.readText(text)?.font?.size).toBe(3);
  });
});

describe("groundspeak-cache", () => {
  const expected = {
    kind: "cache",
    id: "7",
    available: "True",
    name: "Oak",
    owner: [{ id: "1", value: "Ann" }],
    difficulty: "2.5",
  };

  it("reads and writes a geocache", () => {
    const read = groundspeak.readCache(cache("http://www.groundspeak.com/cache/1/0/1"));
    expect(read).toEqual(expected);
    expect(groundspeak.readCache(groundspeak.withCache(undefined, read))).toEqual(expected);
  });

  it("reports the xsi:type of a nil element, which is lost", () => {
    const paths: string[] = [];
    const read = groundspeak.readCache(
      holder(
        `<g:cache xmlns:g="http://www.groundspeak.com/cache/1/0/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xs="http://www.w3.org/2001/XMLSchema"><g:owner xsi:nil="true" xsi:type="xs:string"/></g:cache>`,
      ),
      { onReport: ({ reason, path }) => paths.push(`${reason} ${path}`) },
    );
    expect(read?.owner).toEqual([null]);
    expect(paths).toEqual(["unknownAttribute /cache/owner[0]/@xsi:type"]);
  });

  it("reads the version before too, and puts a new one in its place", () => {
    const old = cache("http://www.groundspeak.com/cache/1/0");
    expect(groundspeak.readCache(old)).toEqual(expected);
    const [xml, ...others] = xmlOf(groundspeak.withCache(old, { name: "Elm" }));
    expect(others).toEqual([]);
    expect(xml).toContain("http://www.groundspeak.com/cache/1/0/1");
  });
});
