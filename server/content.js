import { z } from "zod";
import { connection } from "./accounts.js";
import { mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomUUID } from "node:crypto";
const key = z.string().regex(/^[a-z0-9-]{1,90}$/);
const item = z
  .object({
    id: key,
    kind: z.enum(["category", "product", "note", "look", "message"]),
    title: z.string().trim().min(1).max(200),
    group: z.string().max(90),
    body: z.string().max(12000),
    hidden: z.boolean(),
    image: z
      .string()
      .max(260000)
      .regex(/^(?:data:image\/webp;base64,[a-zA-Z0-9+/]+=*)?$/),
    url: z.union([
      z.literal(""),
      z
        .string()
        .url()
        .max(1500)
        .regex(/^https:\/\//i),
    ]),
  })
  .strict();
const payload = z
  .object({ version: z.number().int().min(0), rows: z.array(item).max(1500) })
  .strict();
const empty = { version: 0, rows: [] };
function local() {
  try {
    return JSON.parse(readFileSync("data/editorial.json", "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return empty;
    throw e;
  }
}
export function contentRoutes(app, db) {
  const allowed = new Set(
    (process.env.ASCEND_ADMIN_IDS || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  );
  let pool, init;
  async function sql() {
    if (!pool) {
      pool = connection(process.env.DATABASE_URL.trim());
      const close = db.close.bind(db);
      db.close = async () => {
        await pool.end();
        await close();
      };
    }
    if (!init)
      init = pool
        .query(
          "CREATE TABLE IF NOT EXISTS ascend.editorial (id integer PRIMARY KEY CHECK(id=1), version integer NOT NULL, entries jsonb NOT NULL)",
        )
        .then(() =>
          pool.query(
            "INSERT INTO ascend.editorial VALUES(1,0,'[]'::jsonb) ON CONFLICT DO NOTHING",
          ),
        )
        .catch((e) => {
          init = undefined;
          throw e;
        });
    await init;
    return pool;
  }
  const postgres = db.mode === "PostgreSQL";
  app.get("/api/editorial", async (req, res) => {
    const data = postgres
      ? (
          await (
            await sql()
          ).query(
            "SELECT version, entries AS rows FROM ascend.editorial WHERE id=1",
          )
        ).rows[0]
      : local();
    res.json({ ...data, admin: allowed.has(req.account.id) });
  });
  app.put("/api/editorial", async (req, res) => {
    if (
      !allowed.has(req.account.id) ||
      req.get("X-Ascend-Account") !== req.account.id
    )
      return res.sendStatus(403);
    const parsed = payload.safeParse(req.body);
    if (!parsed.success) return res.sendStatus(400);
    const { version, rows } = parsed.data;
    if (new Set(rows.map((r) => r.id)).size !== rows.length)
      return res.sendStatus(400);
    const encoded = JSON.stringify(rows);
    if (Buffer.byteLength(encoded) > 3500000) return res.sendStatus(413);
    if (postgres) {
      const result = await (
        await sql()
      ).query(
        "UPDATE ascend.editorial SET version=version+1,entries=$1::jsonb WHERE id=1 AND version=$2",
        [encoded, version],
      );
      if (!result.rowCount) return res.sendStatus(409);
    } else {
      if (local().version !== version) return res.sendStatus(409);
      mkdirSync("data", { recursive: true });
      const temp = "data/editorial-" + randomUUID() + ".tmp";
      writeFileSync(temp, JSON.stringify({ version: version + 1, rows }), {
        mode: 0o600,
      });
      renameSync(temp, "data/editorial.json");
    }
    res.json({ version: version + 1 });
  });
}
