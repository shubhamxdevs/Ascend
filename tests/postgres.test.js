import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { seed } from "../src/lessons.js";
import { createStore } from "../server/store.js";

// Only run against a local PostgreSQL test server. Never use the project's DATABASE_URL.
const url = process.env.TEST_DATABASE_URL;
test(
  "PostgreSQL round trip, concurrent writes, deletions and restart",
  { skip: !url },
  async () => {
    const target = new URL(url);
    assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(target.hostname));
    assert.equal(target.search, "");
    const admin = new Client({ connectionString: url });
    await admin.connect();
    const db = "ascend_test_" + randomUUID().replaceAll("-", "");
    let store;
    let created = false;
    try {
      await admin.query("CREATE DATABASE " + db);
      created = true;
      target.pathname = "/" + db;
      store = await createStore(target.href);
      assert.deepEqual(await store.read(), { version: 0, state: seed });

      const data = structuredClone(seed);
      data.dark = true;
      data.name = "Shubham";
      data.activity["2028-02-29"] = 3;
      data.marks.closures = {
        done: true,
        due: "2028-03-01",
        step: 0,
        note: "Check 'this' & कॉलबैक",
        draft: "let i = 4;",
        attempt: 0,
        saved: false,
        seen: 1798029580000,
      };
      data.subjects.push({ id: "pg", name: "PostgreSQL" });
      data.lessons.push({
        ...data.lessons[0],
        id: "joins-practice",
        subject: "pg",
        title: "Joining tables",
      });
      const race = await Promise.all([
        store.save(0, data),
        store.save(0, data),
      ]);
      assert.deepEqual(race.sort(), [false, true]);
      await store.close();
      store = undefined;
      store = await createStore(target.href);
      assert.deepEqual(await store.read(), { version: 1, state: data });
      const edit = structuredClone(data);
      edit.subjects.pop();
      edit.lessons.at(-1).subject = "dev";
      edit.lessons = edit.lessons.filter((t) => t.id !== "closures");
      edit.marks = {};
      edit.activity = {};
      assert.equal(await store.save(1, edit), true);
      assert.deepEqual(await store.read(), { version: 2, state: edit });
      assert.equal(await store.save(1, seed), false);
      assert.deepEqual(await store.read(), { version: 2, state: edit });
    } finally {
      await store?.close();
      if (created) await admin.query("DROP DATABASE " + db);
      await admin.end();
    }
  },
);
