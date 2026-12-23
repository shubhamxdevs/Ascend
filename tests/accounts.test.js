import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "pg";
import express from "express";
import { createAccounts } from "../server/accounts.js";
import { accountRoutes } from "../server/auth.js";
import { seed } from "../src/lessons.js";

async function check(uri, dir) {
  let db = await createAccounts(uri, dir);
  const app = express();
  app.use(express.json({ limit: "8mb" }));
  accountRoutes(app, db);
  const http = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => http.once("listening", resolve));
  const call = async (
    route,
    method = "GET",
    cookie = "",
    body,
    account = "",
  ) => {
    const res = await fetch(
      "http://127.0.0.1:" + http.address().port + "/api/" + route,
      {
        method,
        headers: {
          cookie,
          "Content-Type": "application/json",
          "X-Ascend-Account": account,
        },
        body: body ? JSON.stringify(body) : undefined,
      },
    );
    const content = await res.text();
    return {
      status: res.status,
      cookie: res.headers.get("set-cookie")?.split(";")[0],
      data: content ? JSON.parse(content) : null,
    };
  };
  const user = {
    name: "Shubham",
    email: "Test@Example.com",
    password: "a sample passphrase for testing",
  };
  const other = { ...user, name: "Friend", email: "friend@example.org" };
  const backup = structuredClone(seed);
  backup.marks.closures = {
    done: true,
    due: "2028-02-29",
    note: "Private note",
    saved: true,
    step: 1,
    attempt: 0,
    draft: "const i=0",
    seen: 1750000000000,
  };
  backup.activity = { "2028-02-26": 2 };
  try {
    assert.equal((await call("workspace")).status, 401);
    assert.equal((await call("workspace", "PUT", "", {})).status, 401);
    const a = await call("auth/signup", "POST", "", { ...user, backup });
    assert.equal(a.status, 201);
    assert.equal(
      (
        await call("auth/signup", "POST", "", {
          ...user,
          email: "test@example.com",
        })
      ).status,
      409,
    );
    const b = await call("auth/signup", "POST", "", other);
    assert.equal(b.status, 201);
    const aid = a.data.user.id,
      bid = b.data.user.id;
    assert.notEqual(aid, bid);
    const get = (c) => call("workspace", "GET", c);
    const write = (c, id, state, version = 0) =>
      call("workspace", "PUT", c, { state, version }, id);
    assert.deepEqual((await get(a.cookie)).data.state, backup);
    const fresh = (await get(b.cookie)).data.state;
    assert.deepEqual(fresh.marks, {});
    assert.equal(fresh.name, "Friend");
    assert.equal((await write(b.cookie, aid, backup)).status, 403);
    fresh.lessons = [];
    fresh.subjects = [fresh.subjects[0]];
    assert.equal((await write(b.cookie, bid, fresh)).status, 200);
    assert.deepEqual((await get(a.cookie)).data.state, backup);
    backup.dark = true;
    const pair = await Promise.all([
      write(a.cookie, aid, backup),
      write(a.cookie, aid, backup),
    ]);
    assert.deepEqual(pair.map((x) => x.status).sort(), [200, 409]);
    assert.equal(
      (await call("auth/signout", "POST", a.cookie, {})).status,
      204,
    );
    assert.equal((await get(a.cookie)).status, 401);
    assert.equal(
      (
        await call("auth/signin", "POST", "", {
          ...user,
          password: "a wrong long password",
        })
      ).status,
      401,
    );
    const again = await call("auth/signin", "POST", "", user);
    assert.equal(again.status, 200);
    assert.deepEqual((await get(again.cookie)).data.state, backup);
    assert.deepEqual((await get(b.cookie)).data.state, fresh);
    const pastHash = "d".repeat(64);
    await db.issue(pastHash, aid, Date.now() - 1000, null);
    assert.ok(!(await db.session(pastHash)));
    await db.close();
    db = await createAccounts(uri, dir);
    assert.deepEqual((await db.read(aid)).state, backup);
    assert.deepEqual((await db.read(bid)).state, fresh);
    assert.ok(
      (await db.find("test@example.com")).passwordHash !== user.password,
    );
  } finally {
    http.close();
    await db.close();
  }
}
test("File mode: authentication, import, isolation, stale saves, expiration and restart", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ascend-auth-"));
  try {
    await check("", dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
const url = process.env.TEST_DATABASE_URL;
test(
  "PostgreSQL: authentication, import, isolation, stale saves, expiration and restart",
  { skip: !url },
  async () => {
    const target = new URL(url);
    assert.ok(
      ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) &&
        !target.search,
    );
    const db = "accounts_test_" + randomUUID().replaceAll("-", "");
    const admin = new Client({ connectionString: url });
    await admin.connect();
    try {
      await admin.query("CREATE DATABASE " + db);
      target.pathname = "/" + db;
      try {
        await check(target.href);
      } finally {
        await admin.query("DROP DATABASE " + db);
      }
    } finally {
      await admin.end();
    }
  },
);
