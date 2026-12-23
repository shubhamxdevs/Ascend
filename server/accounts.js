import { Pool } from "pg";
import { readFile, mkdir, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { schema } from "../src/model.js";

export function connection(uri) {
  const address = new URL(uri);
  if (!["postgres:", "postgresql:"].includes(address.protocol))
    throw new Error("Invalid database URL");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(address.hostname);
  if (!local) address.searchParams.set("sslmode", "verify-full");
  const pool = new Pool({
    connectionString: address.toString(),
    enableChannelBinding: !local,
    max: 4,
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 15000,
  });
  pool.on("error", () =>
    console.warn(
      "Idle database connection closed. The next request will reconnect.",
    ),
  );
  return pool;
}
export const sqlFile = (name) =>
  readFile(new URL("./sql/" + name + ".sql", import.meta.url), "utf8");
async function transaction(pool, fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const output = await fn(client);
    await client.query("COMMIT");
    return output;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
const saveSql =
  "SELECT ascend.save_account($1::uuid,$2::integer,$3::jsonb) AS saved";

export async function createAccounts(uri, dir = "data") {
  if (!uri) return fileAccounts(dir);
  const pool = connection(uri);
  let readSql;
  try {
    readSql = await sqlFile("account-read");
    const tables = await sqlFile("accounts");
    await transaction(pool, async (db) => {
      await db.query("SELECT pg_advisory_xact_lock(41651801)");
      await db.query(tables);
    });
  } catch (err) {
    await pool.end();
    throw err;
  }
  return {
    mode: "PostgreSQL",
    async register({ id, email, passwordHash }, state) {
      return transaction(pool, async (db) => {
        const result = await db.query(
          "INSERT INTO ascend.users(id,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT(email) DO NOTHING",
          [id, email, passwordHash],
        );
        if (!result.rowCount) return false;
        await db.query(saveSql, [id, null, JSON.stringify(state)]);
        return true;
      });
    },
    async find(email) {
      return (
        await pool.query(
          'SELECT id, email, password_hash AS "passwordHash" FROM ascend.users WHERE email=$1',
          [email],
        )
      ).rows[0];
    },
    async issue(token, id, until, previous) {
      await transaction(pool, async (db) => {
        await db.query(
          "DELETE FROM ascend.sessions WHERE expires_at <= now() OR token_hash=$1",
          [previous],
        );
        await db.query(
          "INSERT INTO ascend.sessions(token_hash,user_id,expires_at) VALUES ($1,$2,$3)",
          [token, id, new Date(until)],
        );
      });
    },
    async session(token) {
      return (
        await pool.query(
          "SELECT u.id, u.email FROM ascend.sessions s JOIN ascend.users u ON s.user_id=u.id WHERE s.token_hash=$1 AND s.expires_at>now()",
          [token],
        )
      ).rows[0];
    },
    async revoke(token) {
      await pool.query("DELETE FROM ascend.sessions WHERE token_hash=$1", [
        token,
      ]);
    },
    async read(id) {
      const { rows } = await pool.query(readSql, [id]);
      return { version: rows[0].version, state: schema.parse(rows[0].state) };
    },
    async save(id, version, state) {
      const result = await pool.query(saveSql, [
        id,
        version,
        JSON.stringify(state),
      ]);
      return result.rows[0].saved;
    },
    close: () => pool.end(),
  };
}

// Local storage is separate from both the old study.json and Neon. One server process only.
async function fileAccounts(dir) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, "accounts.json");
  let data = { users: [], sessions: [] };
  try {
    data = JSON.parse(await readFile(path, "utf8"));
    if (!Array.isArray(data.users) || !Array.isArray(data.sessions))
      throw new Error("Invalid accounts file");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  let queue = Promise.resolve();
  function mutate(fn) {
    const write = queue.then(async () => {
      const next = structuredClone(data);
      const result = fn(next);
      if (result === false) return false;
      await writeFile(path + ".tmp", JSON.stringify(next), { mode: 0o600 });
      await rename(path + ".tmp", path);
      data = next;
      return result;
    });
    queue = write.catch(() => {});
    return write;
  }
  return {
    mode: "Local file",
    register(user, state) {
      return mutate((d) => {
        if (d.users.some((u) => u.email === user.email)) return false;
        d.users.push({ ...user, state, version: 0 });
        return true;
      });
    },
    async find(email) {
      const user = data.users.find((u) => u.email === email);
      if (user)
        return {
          id: user.id,
          email: user.email,
          passwordHash: user.passwordHash,
        };
    },
    issue(token, id, until, previous) {
      return mutate((d) => {
        d.sessions = d.sessions.filter(
          (s) => s.token !== previous && s.until > Date.now(),
        );
        d.sessions.push({ token, id, until });
      });
    },
    async session(token) {
      const session = data.sessions.find(
        (s) => s.token === token && s.until > Date.now(),
      );
      const user = session && data.users.find((u) => u.id === session.id);
      return user ? { id: user.id, email: user.email } : undefined;
    },
    revoke(token) {
      return mutate((d) => {
        d.sessions = d.sessions.filter((s) => s.token !== token);
      });
    },
    async read(id) {
      const user = data.users.find((u) => u.id === id);
      return { version: user.version, state: schema.parse(user.state) };
    },
    save(id, version, state) {
      return mutate((d) => {
        const user = d.users.find((u) => u.id === id);
        if (!user || user.version !== version) return false;
        user.state = state;
        user.version++;
        return true;
      });
    },
    close: () => queue,
  };
}
