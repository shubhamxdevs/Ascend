import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { schema, schedule, shift, dateKey } from "../src/model.js";
import { seed } from "../src/lessons.js";
import { createStore } from "../server/store.js";

test("all 60 starter lessons have examples, tasks and a complete quiz", () => {
  const data = schema.parse(seed);
  assert.equal(data.lessons.length, 60);
  for (const l of data.lessons) {
    assert.ok(l.task && l.example && l.answer && l.quiz?.why, l.title);
    assert.equal(new Set(l.quiz.choices).size, 3);
    assert.ok(l.quiz.choices[l.quiz.correct]);
  }
});
test("rejects duplicate topics, stale progress and executable links", () => {
  for (const mutation of [
    (s) => s.lessons.push(s.lessons[0]),
    (s) => (s.marks.missing = {}),
    (s) => (s.lessons[0].link = "javascript:alert(1)"),
  ]) {
    const data = structuredClone(seed);
    mutation(data);
    assert.equal(schema.safeParse(data).success, false);
  }
});
test("review ratings use calendar days and a bounded schedule", () => {
  const today = "2026-12-31";
  assert.equal(schedule(4, "Again", today).due, "2027-01-01");
  assert.equal(schedule(1, "Hard", today).due, "2027-01-03");
  assert.equal(schedule(1, "Good", today).due, "2027-01-07");
  assert.equal(schedule(1, "Easy", today).due, "2027-01-14");
  assert.equal(schedule(5, "Easy", today).step, 5);
  assert.equal(shift("2028-02-28", 1), "2028-02-29");
  assert.equal(dateKey(new Date(2026, 0, 3, 23, 59)), "2026-01-03");
});
test("local workspace persists changes and rejects stale writes", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ascend-"));
  try {
    const first = await createStore("", dir);
    const state = {
      ...seed,
      marks: { closures: { note: "retains access", saved: true } },
    };
    assert.equal(await first.save(0, state), true);
    assert.equal(await first.save(0, seed), false);
    const second = await createStore("", dir);
    const record = await second.read();
    assert.equal(record.version, 1);
    assert.equal(record.state.marks.closures.note, "retains access");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
