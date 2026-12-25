// API only. Start the unchanged local app with npm run dev.
import "dotenv/config";
import express from "express";
import { createAccounts } from "./accounts.js";
import { accountRoutes } from "./auth.js";

function readOrigin(value) {
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.pathname === "/" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      !url.hostname.includes("*")
    )
      return url.origin;
  } catch {}
  throw new Error(
    "Set FRONTEND_URL to your exact HTTPS site origin, without a path.",
  );
}

const origin = readOrigin(
  "https://ascend.shubhamvishwakarma.in"
);
const database = process.env.DATABASE_URL?.trim();
if (!database) throw new Error("Set DATABASE_URL on the API service.");
const port = Number(process.env.PORT || 10000);
let db;
try {
  db = await createAccounts(database);
} catch (err) {
  console.error(
    "PostgreSQL startup failed. Check DATABASE_URL and schema permissions.",
    err?.code || "CHECK_CONFIG",
  );
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  res.set("X-Content-Type-Options", "nosniff");
  const from = req.get("Origin");
  const writing = !["GET", "HEAD"].includes(req.method);
  // Vercel proxies /api/* on the page's own origin. Do not trust forwarded hosts.
  if (
    (from && from !== origin) ||
    (writing &&
      (from !== origin ||
        req.get("X-Ascend") !== "1" ||
        !req.is("application/json") ||
        (req.get("Sec-Fetch-Site") &&
          req.get("Sec-Fetch-Site") !== "same-origin")))
  )
    return res
      .status(403)
      .json({ error: "Request rejected. Check FRONTEND_URL." });
  next();
});
app.get("/api/health", (_req, res) => res.json({ ok: true }));
if (process.env.ALLOW_SIGNUP === "false") {
  app.post("/api/auth/signup", (_req, res) =>
    res.status(403).json({ error: "New account registration is closed." }),
  );
}
app.use("/api", express.json({ limit: "8mb" }));
accountRoutes(app, db, { secure: true });
app.use((_req, res) => res.status(404).json({ error: "Route not found." }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error("Ascend request failed", err?.code || err?.status || "UNKNOWN");
  const status = [400, 413, 415].includes(err?.status) ? err.status : 500;
  res
    .status(status)
    .json({
      error: status === 413 ? "Workspace is too large." : "Request failed.",
    });
});

const server = app.listen(port, "0.0.0.0", () =>
  console.log("Ascend API listening on port", port),
);
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.once(signal, () =>
    server.close(async () => {
      await db.close();
      process.exit(0);
    }),
  );
}
