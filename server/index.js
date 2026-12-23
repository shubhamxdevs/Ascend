import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { createAccounts } from "./accounts.js";
import { accountRoutes } from "./auth.js";

const port = Number(process.env.PORT || 5173);
const app = express();
const http = createServer(app);
const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl && process.env.MONGODB_URI) {
  console.error(
    "This edition uses PostgreSQL. Set DATABASE_URL in .env or remove MONGODB_URI for local file mode.",
  );
  process.exit(1);
}
let store;
try {
  store = await createAccounts(databaseUrl);
} catch (err) {
  const code = /^[A-Z0-9_]+$/.test(err.code || "") ? err.code : "CHECK_CONFIG";
  console.error(
    databaseUrl
      ? "PostgreSQL startup failed (" +
          code +
          "). Check DATABASE_URL, network access and permission to create the ascend schema. See README.md."
      : "Cannot read local storage. Check data/accounts.json and folder permissions.",
  );
  process.exit(1);
}
app.disable("x-powered-by");
app.use((req, res, next) => {
  const host = req.headers.host;
  if (
    !["localhost:" + port, "127.0.0.1:" + port].includes(host) ||
    (req.headers.origin && req.headers.origin !== "http://" + host)
  )
    return res.sendStatus(403);
  next();
});
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (
    !["GET", "HEAD"].includes(req.method) &&
    (req.get("X-Ascend") !== "1" ||
      !req.is("application/json") ||
      (req.get("Sec-Fetch-Site") &&
        req.get("Sec-Fetch-Site") !== "same-origin"))
  )
    return res.sendStatus(403);
  next();
});
app.use("/api", express.json({ limit: "8mb" }));
accountRoutes(app, store);
app.use("/api", (req, res) => res.sendStatus(404));
if (process.argv.includes("--dev")) {
  const { createServer: createVite } = await import("vite");
  const vite = await createVite({
    server: {
      middlewareMode: true,
      hmr: { server: http },
      fs: { deny: [".env", ".env.*", "**/.git/**", "**/data/**", "**/*.pem"] },
    },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else app.use(express.static("dist"));
app.use((err, req, res, next) => {
  console.error("Workspace request failed.", err.code || err.status || 500);
  res.sendStatus(err.status || 500);
});
http.listen(port, "127.0.0.1", () =>
  console.log("Ascend · " + store.mode + " · http://localhost:" + port),
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    http.close(async () => {
      await store.close();
      process.exit(0);
    });
  });
}
