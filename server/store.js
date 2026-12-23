import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { createPostgresStore } from "./postgres.js";
import { schema } from "../src/model.js";
import { seed } from "../src/lessons.js";

export async function createStore(uri, dir = "data") {
  const initial = { version: 0, state: schema.parse(seed) };
  if (uri) return createPostgresStore(uri, initial.state);
  await mkdir(dir, { recursive: true });
  const path = join(dir, "study.json");
  let current = initial;
  try {
    current = JSON.parse(await readFile(path, "utf8"));
    schema.parse(current.state);
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  let busy = false;
  return {
    mode: "Local file",
    read: async () => current,
    async save(version, state) {
      if (busy || current.version !== version) return false;
      busy = true;
      try {
        const updated = { version: version + 1, state };
        await writeFile(path + ".tmp", JSON.stringify(updated));
        await rename(path + ".tmp", path);
        current = updated;
        return true;
      } finally {
        busy = false;
      }
    },
    close: async () => {},
  };
}
