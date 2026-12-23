/**
 * Public API entry point for @gpx-ts/extensions. Re-exports only. The
 * extensions of each schema have an entry point of their own.
 */
export { sensorsOf } from "./internal/sensors.js";
export type {
  ExtensionHolder,
  ExtensionValue,
  ReadExtensionOptions,
  SensorPoint,
  Sensors,
} from "./types.js";
