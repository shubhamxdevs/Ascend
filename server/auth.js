import {
  randomBytes,
  randomUUID,
  timingSafeEqual,
  scrypt,
  createHash,
} from "node:crypto";

import { promisify } from "node:util";
import { z } from "zod";
import { schema } from "../src/model.js";
import { seed } from "../src/lessons.js";

const stretch = promisify(scrypt);

// ===============================
// VALIDATION
// ===============================

const credentials = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(15).max(256),
  remember: z.boolean().optional(),
});

const registration = credentials.extend({
  name: z.string().trim().min(1).max(100),
  backup: schema.optional(),
});

const payload = z.object({
  version: z.number().int().nonnegative(),
  state: schema,
});

// ===============================
// SESSION CONFIGURATION
// ===============================

const oneDay = 86400000;

const options = {
  httpOnly: true,
  sameSite: "strict",
  path: "/api",
};

const cookie = "ascend_session";

const digest = (token) =>
  createHash("sha256").update(token).digest("hex");

function tokenHash(req) {
  const token = (req.headers.cookie || "")
    .split(";")
    .map((t) => t.trim())
    .find((t) => t.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);

  return token && /^[a-f0-9]{64}$/.test(token)
    ? digest(token)
    : null;
}

// ===============================
// PASSWORD HASHING
// ===============================

async function derive(password, salt) {
  return stretch(password, Buffer.from(salt, "hex"), 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 192 * 1024 * 1024,
  });
}

async function encode(password) {
  const salt = randomBytes(16).toString("hex");

  return (
    salt + ":" + (await derive(password, salt)).toString("hex")
  );
}

async function matches(password, encoded) {
  const [salt, expected] = (encoded || "").split(":");

  const actual = await derive(
    password,
    salt || "00".repeat(16)
  );

  return (
    timingSafeEqual(
      actual,
      Buffer.from(expected || "00".repeat(64), "hex")
    ) && !!encoded
  );
}

// ===============================
// ERROR RESPONSE
// ===============================

function fail(res, code, error) {
  return res.status(code).json({ error });
}

// ===============================
// RETRY TEMPORARY DNS FAILURES
// ===============================

async function onDnsFailureRetryOnce(action) {
  try {
    return await action();
  } catch (e) {
    if (
      e?.syscall !== "getaddrinfo" ||
      !["ENOTFOUND", "EAI_AGAIN"].includes(e.code)
    ) {
      throw e;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 800)
    );

    return action();
  }
}

// ===============================
// DETAILED ERROR HANDLING
// ===============================

function reportFailure(res, err, stage, registered) {
  const raw = err?.code ?? err?.cause?.code;

  const code =
    typeof raw === "string" &&
    /^[A-Z0-9_]{2,65}$/.test(raw)
      ? raw
      : /timeout|timed out/i.test(err?.message || "")
        ? "TIMEOUT"
        : "UNKNOWN";

  let hint = "Check the server terminal for the failing step.";
  let status = 500;

  if (["ENOTFOUND", "EAI_AGAIN"].includes(code)) {
    status = 503;

    hint =
      "Cannot resolve the database hostname. Check the network and the Neon URL in .env.";
  } else if (
    [
      "ECONNRESET",
      "ETIMEDOUT",
      "ECONNREFUSED",
      "ENETUNREACH",
      "TIMEOUT",
      "EHOSTUNREACH",
      "57P01",
      "57P03",
      "08006",
      "53300",
    ].includes(code)
  ) {
    status = 503;

    hint =
      "Database connection unavailable. Check Neon and your network, then retry.";
  } else if (code === "42501") {
    hint =
      "The database role lacks permission. Check that .env uses the role that created the Ascend tables.";
  } else if (["28P01", "28000"].includes(code)) {
    hint =
      "Check the role and credentials in DATABASE_URL.";
  } else if (
    ["42P01", "42883", "42703", "3F000"].includes(code)
  ) {
    hint =
      "Check that this Neon branch has the Ascend account tables and save function.";
  } else if (
    ["EPERM", "EACCES", "EROFS"].includes(code)
  ) {
    hint =
      "Check write permissions on the project data folder.";
  } else if (code === "ENOSPC") {
    hint = "The disk is out of free space.";
  } else if (
    code.startsWith("ERR_CRYPTO") ||
    code === "ENOMEM"
  ) {
    hint =
      "Check available memory and the installed Node.js version.";
  }

  const message =
    (registered ? "Account created. Try Sign in. " : "") +
    stage +
    " failed (" +
    code +
    "). " +
    hint;

  console.error("Ascend:", stage, code);

  return fail(res, status, message);
}

// ===============================
// AUTHENTICATION ROUTES
// ===============================

export function accountRoutes(app, db) {
  let requests = [];
  let running = 0;

  const authenticate = (signup) => async (req, res) => {
    // Basic rate limiting

    requests = requests.filter(
      (t) => Date.now() - t < 60000
    );

    if (requests.length >= 20 || running >= 2) {
      return fail(
        res,
        429,
        "Too many attempts. Try again in a minute."
      );
    }

    requests.push(Date.now());

    // Validate incoming request

    const parsed = (
      signup ? registration : credentials
    ).safeParse(req.body);

    if (!parsed.success) {
      return fail(
        res,
        400,
        signup
          ? "Check your name, email, password (15–256 characters) and optional backup."
          : "Check your email and password."
      );
    }

    const {
      name,
      email,
      password,
      backup,
      remember,
    } = parsed.data;

    running++;

    let stage = signup
      ? "Prepare lessons"
      : "Find account";

    let registered = false;

    try {
      let user;

      // ===============================
      // SIGNUP
      // ===============================

      if (signup) {
        const state = schema.parse({
          ...(backup ?? seed),
          name,
        });

        if (
          Buffer.byteLength(JSON.stringify(state)) >
          7950000
        ) {
          return fail(
            res,
            413,
            "This backup is too large to save."
          );
        }

        user = {
          id: randomUUID(),
          email,
        };

        stage = "Password setup";

        const passwordHash = await encode(password);

        stage = "Save account and lessons";

        const created = await onDnsFailureRetryOnce(
          () =>
            db.register(
              {
                ...user,
                passwordHash,
              },
              state
            )
        );

        registered = created;

        if (!created) {
          return fail(
            res,
            409,
            "Could not create this account. If you already have one, sign in."
          );
        }
      }

      // ===============================
      // SIGNIN
      // ===============================

      else {
        const record = await onDnsFailureRetryOnce(
          () => db.find(email)
        );

        stage = "Password check";

        const validPassword = await matches(
          password,
          record?.passwordHash
        );

        if (!validPassword) {
          return fail(
            res,
            401,
            "Incorrect email or password."
          );
        }

        user = {
          id: record.id,
          email: record.email,
        };
      }

      // ===============================
      // CREATE SESSION
      // ===============================

      stage = "Start session";

      const raw = randomBytes(32).toString("hex");

      const ttl = remember
        ? 30 * oneDay
        : oneDay;

      await onDnsFailureRetryOnce(() =>
        db.issue(
          digest(raw),
          user.id,
          Date.now() + ttl,
          tokenHash(req)
        )
      );

      // ===============================
      // SET COOKIE
      // ===============================

      stage = "Set session cookie";

      res.cookie(cookie, raw, {
        ...options,
        ...(remember ? { maxAge: ttl } : {}),
      });

      return res.status(signup ? 201 : 200).json({
        user,
      });
    } catch (err) {
      return reportFailure(
        res,
        err,
        stage,
        registered
      );
    } finally {
      running--;
    }
  };

  // Signup API

  app.post(
    "/api/auth/signup",
    authenticate(true)
  );

  // Signin API

  app.post(
    "/api/auth/signin",
    authenticate(false)
  );

  // ===============================
  // LOGOUT
  // ===============================

  app.post("/api/auth/signout", async (req, res) => {
    const token = tokenHash(req);

    if (token) {
      await db.revoke(token);
    }

    res.clearCookie(cookie, options);

    res.sendStatus(204);
  });

  // ===============================
  // AUTHENTICATION MIDDLEWARE
  // ===============================

  app.use("/api", async (req, res, next) => {
    const token = tokenHash(req);

    const account =
      token && (await db.session(token));

    if (!account) {
      return fail(
        res,
        401,
        "Sign in to continue."
      );
    }

    req.account = account;

    next();
  });

  // ===============================
  // GET CURRENT USER
  // ===============================

  app.get("/api/auth/me", (req, res) => {
    res.json({
      user: req.account,
    });
  });

  // ===============================
  // GET USER WORKSPACE
  // ===============================

  app.get("/api/workspace", async (req, res) => {
    const record = await db.read(req.account.id);

    res.json({
      ...record,
      mode: db.mode,
      user: req.account,
    });
  });

  // ===============================
  // SAVE USER WORKSPACE
  // ===============================

  app.put("/api/workspace", async (req, res) => {
    // Prevent stale tabs from saving into another account.

    if (
      req.get("X-Ascend-Account") !== req.account.id
    ) {
      return fail(
        res,
        403,
        "Account changed."
      );
    }

    const parsed = payload.safeParse(req.body);

    if (!parsed.success) {
      return fail(
        res,
        400,
        "Invalid study data"
      );
    }

    const { version, state } = parsed.data;

    const saved = await db.save(
      req.account.id,
      version,
      state
    );

    if (!saved) {
      return fail(
        res,
        409,
        "A newer version exists"
      );
    }

    res.json({
      version: version + 1,
    });
  });
}