import * as module from "@sports-alliance/sports-lib";
import { DOMParser } from "@xmldom/xmldom";

const SportsLib = module.SportsLib ?? module.default.SportsLib;

export const parse = (xml) => SportsLib.importFromGPX(xml, DOMParser);
export const count = (event) =>
  event.getActivities().reduce((sum, activity) => {
    const lengths = activity
      .getAllStreams()
      .map((stream) => stream.getData().filter((value) => value !== null).length);
    return sum + Math.max(0, ...lengths);
  }, 0);
