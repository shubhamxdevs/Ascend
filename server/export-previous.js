// Local operator command only. Never expose unclaimed progress over an HTTP route.
import "dotenv/config";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { schema } from "../src/model.js";
import { connection, sqlFile } from "./accounts.js";
const url = process.env.DATABASE_URL?.trim();
const usePg = url && !process.argv.includes("--file");
async function previous() {
  if (!usePg)
    return JSON.parse(await readFile("data/study.json", "utf8")).state;
  const pool = connection(url);
  try {
    const result = await pool.query(await sqlFile("read"));
    return result.rows[0]?.state;
  } finally {
    await pool.end();
  }
}
try {
  const data = schema.parse(await previous());
  await mkdir("data", { recursive: true });
  const path = "data/previous-" + Date.now() + ".json";
  await writeFile(path, JSON.stringify(data), { flag: "wx", mode: 0o600 });
  console.log(
    "Saved your previous study data in " +
      path +
      ". Import that file during signup or in Profile and backup.",
  );
} catch (e) {
  console.error(
    "Unable to read the original " +
      (usePg
        ? "PostgreSQL workspace. Check the original branch and DATABASE_URL. Use --file for data/study.json."
        : "data/study.json. Run this command inside your original Ascend folder.") +
      " No account data was changed.",
  );
  process.exitCode = 1;
}
