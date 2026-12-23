import type { ExtensionHolder, Sensors } from "@gpx-ts/extensions";
import { withPowerInWatts } from "@gpx-ts/extensions/garmin-power-v1";
import * as v1 from "@gpx-ts/extensions/garmin-trackpoint-v1";
import * as v2 from "@gpx-ts/extensions/garmin-trackpoint-v2";

import { defined } from "./defined.js";

/** `value` as the whole number that the schemas of Garmin want. */
function whole(value: number | undefined): number | undefined {
  return value === undefined ? undefined : Math.round(value);
}

/**
 * The extensions of Garmin that have `sensors`. The TrackPointExtension is of
 * version 1, which more programs read, unless there is a speed or course,
 * which only version 2 has.
 */
export function sensorExtensions(sensors: Sensors): ExtensionHolder | undefined {
  const { speed, course, power } = sensors;
  const common = defined({
    atemp: sensors.temperature,
    wtemp: sensors.waterTemperature,
    depth: sensors.depth,
    hr: whole(sensors.heartRate),
    cad: whole(sensors.cadence),
  });
  const motion = defined({ speed, course });
  const trackPoint =
    Object.keys(motion).length > 0
      ? v2.withTrackPointExtension(undefined, { ...common, ...motion })
      : Object.keys(common).length > 0
        ? v1.withTrackPointExtension(undefined, common)
        : undefined;
  return power === undefined ? trackPoint : withPowerInWatts(trackPoint, whole(power));
}
