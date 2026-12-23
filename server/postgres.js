import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import { schema } from "../src/model.js";

const sql = (name) =>
  readFile(new URL("./sql/" + name + ".sql", import.meta.url), "utf8");
const writeSql =
  "SELECT ascend.save_workspace($1::integer, $2::jsonb) AS saved";

export async function createPostgresStore(uri, initial) {
  const address = new URL(uri);
  if (!["postgres:", "postgresql:"].includes(address.protocol)) {
    throw new Error("Expected a Postgres URI");
  }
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
      "PostgreSQL closed an idle connection. The next request will reconnect.",
    ),
  );

  let readSql;
  try {
    const [tables, saveFunction, select] = await Promise.all(
      ["schema", "save", "read"].map(sql),
    );
    readSql = select;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // Serialize first-time setup if two local processes start simultaneously.
      await client.query("SELECT pg_advisory_xact_lock(41651801)");
      await client.query(tables);
      await client.query(saveFunction);
      await client.query(writeSql, [null, JSON.stringify(initial)]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    await pool.end();
    throw error;
  }
  return {
    mode: "PostgreSQL",
    async read() {
      const { rows } = await pool.query(readSql);
      if (!rows.length) throw new Error("Missing Ascend profile");
      return { version: rows[0].version, state: schema.parse(rows[0].state) };
    },
    async save(version, state) {
      const { rows } = await pool.query(writeSql, [
        version,
        JSON.stringify(schema.parse(state)),
      ]);
      return rows[0].saved;
    },
    close: () => pool.end(),
  };
}
