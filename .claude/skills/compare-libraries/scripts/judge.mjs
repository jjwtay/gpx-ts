/**
 * Compares what a library wrote with the file it read, using an XML parser that none of the
 * results come from. Values are compared by what they mean: `4.460` is `4.46`, and a time
 * without a zone is UTC. Order, prefixes, `version` and `creator` do not count.
 */
import { DOMParser } from "@xmldom/xmldom";

const ELEMENT = 1;
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(Z|[+-]\d\d:\d\d)?$/;

function meaningOf(text) {
  const value = text.trim();
  if (/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(value)) {
    return String(Number(value));
  }
  const time = TIME.exec(value);
  return time === null ? value : `time ${Date.parse(time[1] === undefined ? `${value}Z` : value)}`;
}

/** Every value in a document, as its path and meaning, with how often it is there. */
function valuesOf(xml) {
  const errors = [];
  const parser = new DOMParser({
    onError: (level, message) => level !== "warning" && errors.push(message),
  });
  const root = parser.parseFromString(xml, "text/xml").documentElement;
  if (errors.length > 0) {
    throw new Error(errors[0]);
  }
  const values = new Map();
  const add = (path, text) => {
    const key = `${path}=${meaningOf(text)}`;
    values.set(key, (values.get(key) ?? 0) + 1);
  };
  const visit = (element, parent) => {
    const path = `${parent}/${element.localName}`;
    for (const { name, prefix, localName, value } of Array.from(element.attributes)) {
      const isOfRoot = parent === "" && (name === "version" || name === "creator");
      if (!name.startsWith("xmlns") && prefix !== "xsi" && !isOfRoot) {
        add(`${path}/@${localName}`, value);
      }
    }
    const children = Array.from(element.childNodes).filter(({ nodeType }) => nodeType === ELEMENT);
    children.forEach((child) => visit(child, path));
    if (children.length === 0 && element.textContent.trim() !== "") {
      add(path, element.textContent);
    }
  };
  visit(root, "");
  return values;
}

/** How many values of `original` are in `written`, and the paths of the others. */
export function compare(original, written) {
  const expected = valuesOf(original);
  let actual = new Map();
  let problem;
  try {
    actual = written === undefined ? actual : valuesOf(written);
  } catch (error) {
    problem = `wrote XML that cannot be read: ${error.message.split("\n")[0]}`;
  }
  let total = 0;
  let kept = 0;
  const lost = {};
  for (const [key, times] of expected) {
    const found = Math.min(times, actual.get(key) ?? 0);
    total += times;
    kept += found;
    if (found < times) {
      const path = key.slice(0, key.indexOf("="));
      lost[path] = (lost[path] ?? 0) + times - found;
    }
  }
  return { total, kept, lost, problem };
}
