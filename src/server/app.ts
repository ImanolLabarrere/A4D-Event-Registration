import express from "express";
import cookieParser from "cookie-parser";
import { db } from "./db/client";
import { authRouter } from "./auth/router";
import { eventsRouter } from "./events/router";
import { manageRouter } from "./events/manage";
import { registrationsRouter } from "./registrations/router";
import { myRegistrationsRouter } from "./registrations/my";
import { mapUnhandledError } from "./errors";
import { renderHomePage } from "./ui";

export const app = express();

app.use(express.json());
app.use(cookieParser());

// ---------------------------------------------------------------------------
// Health and Readiness probes (Cloud Run / Smoke tests)
// ---------------------------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/ready", async (_req, res) => {
  try {
    await db.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ready", db: "connected" });
  } catch (err) {
    res.status(503).json({
      status: "unready",
      db: "disconnected",
      error: err instanceof Error ? err.message : String(err),
    });
  }
});

app.get("/api/categories", (_req, res) => {
  res.status(200).json([
    { id: 1, name: "Conferences" },
    { id: 2, name: "Workshops" },
    { id: 3, name: "Hackathons" },
  ]);
});

app.get("/", (_req, res) => {
  res.status(200).type("html").send(renderHomePage());
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use("/api/auth", authRouter);
app.use("/api/events", eventsRouter);
app.use("/api/events", manageRouter);
app.use("/api/events", registrationsRouter);
app.use("/api/registrations", myRegistrationsRouter);

// ---------------------------------------------------------------------------
// Generic error handler (used by next(err) calls)
// ---------------------------------------------------------------------------
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const mapped = mapUnhandledError(err);
    res.status(mapped.status).json({ error: { code: mapped.code, message: mapped.message } });
  },
);
