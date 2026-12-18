import test from "node:test";
import assert from "node:assert/strict";
import {
  example,
  validate,
  stats,
  blank,
  parseList,
  csv,
  day,
  shift,
} from "../src/data.ts";
test("blank team and sample round trip", () => {
  const t = example();
  assert.deepEqual(validate(JSON.parse(JSON.stringify(t))), t);
  assert.equal(stats(blank("New")).pct, "—");
  assert.equal(t.people.length, 16);
});
test("attendance excludes leave, unmarked and canceled events", () => {
  const t = example(),
    [p, q, r] = t.people;
  const e = t.events[0];
  t.marks = { [e.id]: { [p.id]: "in", [q.id]: "out", [r.id]: "leave" } };
  assert.deepEqual(stats(t), { yes: 1, no: 1, leave: 1, pct: "50%" });
  assert.equal(stats(t, undefined, p.id).pct, "100%");
  e.canceled = true;
  assert.equal(stats(t).pct, "—");
});
test("reject invalid backups before replacing records", () => {
  const t = example();
  for (const x of [
    { ...t, unknown: 1 },
    { ...t, logo: "data:image/svg+xml;base64,AA==" },
    { ...t, people: [t.people[0], t.people[0]] },
    { ...t, marks: JSON.parse('{"__proto__":{}}') },
    { ...t, events: [{ ...t.events[0], day: "2025-02-29" }] },
    { ...t, marks: { [t.events[0].id]: { [t.people[0].id]: "unexpected" } } },
  ])
    assert.throws(() => validate(x));
});
test("quoted CSV, BOM, optional archive status and Chinese headers", () => {
  const t = blank("New");
  const rows = parseList(
    csv([
      ["姓名", "背號", "狀態"],
      ["A, B", "3", "封存"],
    ]),
    t,
  );
  assert.deepEqual(rows, [
    { name: "A, B", number: "3", active: false, error: "" },
  ]);
});
test("invalid CSV and normalized collisions", () => {
  const t = example();
  assert.throws(() => parseList("wrong\nx", t));
  assert.deepEqual(
    parseList("name,number\nＲiley Chen,17\nJ,01\nK,9Z\nL,9z\n,0", t).map(
      (r) => r.error,
    ),
    ["duplicate", "duplicate", "", "duplicate", "invalid"],
  );
});
test("defang spreadsheet formulas, including leading spaces", () => {
  for (const s of [" =1", "+1", "-1", "@abc", "＝1"])
    assert(csv([[s]]).includes("'" + s));
});
test("date arithmetic is local and leap-aware", () => {
  assert.equal(shift("2024-02-28", 1), "2024-02-29");
  assert.equal(day(new Date(2026, 11, 31)), "2026-12-31");
});
