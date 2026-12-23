import { describe, expect, it } from "vitest";

import { amendedSchema } from "../generate/schema-amendments.ts";

const GPX_11 = "http://www.topografix.com/GPX/1/1/gpx.xsd";
const DECLARATION = `xmlns="http://www.topografix.com/GPX/1/1"`;

describe("amendedSchema", () => {
  it("gives the namespace of GPX 1.1 the prefix gpx, beside the default namespace", () => {
    expect(amendedSchema(GPX_11, `<schema ${DECLARATION}/>`)).toBe(
      `<schema xmlns:gpx="http://www.topografix.com/GPX/1/1" ${DECLARATION}/>`,
    );
  });

  it("does not change a schema without amendments", () => {
    const schema = `<schema ${DECLARATION}/>`;
    expect(amendedSchema("http://example.com/a.xsd", schema)).toBe(schema);
  });

  it("throws when the schema does not have what is amended exactly once", () => {
    expect(() => amendedSchema(GPX_11, "<schema/>")).toThrow(/gpx\.xsd: .*found 0/);
    expect(() => amendedSchema(GPX_11, DECLARATION + DECLARATION)).toThrow(/found 2/);
  });
});
