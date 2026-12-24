/** An `xs:dateTime`, with its digits after the milliseconds and its time zone apart. */
const DATE_TIME = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?)\d*(Z|[+-]\d\d:\d\d)?$/;

/**
 * The time of a point in milliseconds, or `undefined` when it is none. Without
 * a time zone it is UTC, as GPX says, and not the zone of the computer.
 */
export function millisecondsOf(time: string | undefined): number | undefined {
  const [, digits, zone = "Z"] = DATE_TIME.exec(time?.trim() ?? "") ?? [];
  const milliseconds = digits === undefined ? Number.NaN : Date.parse(`${digits}${zone}`);
  return Number.isNaN(milliseconds) ? undefined : milliseconds;
}
