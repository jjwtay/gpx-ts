import type { Sensors } from "@gpx-ts/extensions";

/** The names of a sensor value. */
interface SensorNames {
  readonly sensor: keyof Sensors;
  /** Among the properties of a point. */
  readonly one: "heart" | "cad" | "atemp" | "wtemp" | "depth" | "speed" | "course" | "power";
  /** Among the `coordinateProperties` of a line, as togeojson has it. */
  readonly many:
    | "heart"
    | "cads"
    | "atemps"
    | "wtemps"
    | "depths"
    | "speeds"
    | "courses"
    | "powers";
}

export const SENSOR_NAMES: readonly SensorNames[] = [
  { sensor: "heartRate", one: "heart", many: "heart" },
  { sensor: "cadence", one: "cad", many: "cads" },
  { sensor: "temperature", one: "atemp", many: "atemps" },
  { sensor: "waterTemperature", one: "wtemp", many: "wtemps" },
  { sensor: "depth", one: "depth", many: "depths" },
  { sensor: "speed", one: "speed", many: "speeds" },
  { sensor: "course", one: "course", many: "courses" },
  { sensor: "power", one: "power", many: "powers" },
];
