import { Router, type Response } from "express";
import { z } from "zod";
import { db } from "../db/client";
import { requireAuth, requireRole } from "../auth/middleware";
import { decideCancel } from "./rules";

export const myRegistrationsRouter = Router();

myRegistrationsRouter.use(requireAuth);
myRegistrationsRouter.use(requireRole("PARTICIPANT"));

const fail = (res: Response, status: number, code: string, message: string) =>
  res.status(status).json({ error: { code, message } });

// ---------------------------------------------------------------------------
// GET /api/registrations — List the session user's registrations (newest first)
// ---------------------------------------------------------------------------
myRegistrationsRouter.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const registrations = await db.registration.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        event: {
          select: {
            title: true,
            startsAt: true,
          },
        },
      },
    });

    const result = registrations.map((r) => ({
      id: r.id,
      eventId: r.eventId,
      eventTitle: r.event.title,
      eventStartsAt: r.event.startsAt,
      status: r.status,
      createdAt: r.createdAt,
    }));

    return res.status(200).json(result);
  } catch (e) {
    return next(e);
  }
});

// ---------------------------------------------------------------------------
// GET /api/registrations/:id — Detail of a specific registration owned by user
// ---------------------------------------------------------------------------
myRegistrationsRouter.get("/:id", async (req, res, next) => {
  try {
    const idParse = z.string().uuid().safeParse(req.params.id);
    if (!idParse.success) {
      return fail(res, 404, "NOT_FOUND", "Registration not found");
    }

    const regId = idParse.data;
    const userId = req.user!.id;

    const reg = await db.registration.findUnique({
      where: { id: regId },
      include: {
        event: {
          select: {
            title: true,
            startsAt: true,
          },
        },
      },
    });

    // BR-09: A registration belonging to someone else is indistinguishable from 404
    if (!reg || reg.userId !== userId) {
      return fail(res, 404, "NOT_FOUND", "Registration not found");
    }

    return res.status(200).json({
      id: reg.id,
      eventId: reg.eventId,
      eventTitle: reg.event.title,
      eventStartsAt: reg.event.startsAt,
      status: reg.status,
      createdAt: reg.createdAt,
    });
  } catch (e) {
    return next(e);
  }
});

// ---------------------------------------------------------------------------
// POST /api/registrations/:id/cancel — Cancel own registration (F-07)
// ---------------------------------------------------------------------------
myRegistrationsRouter.post("/:id/cancel", async (req, res, next) => {
  try {
    const idParse = z.string().uuid().safeParse(req.params.id);
    if (!idParse.success) {
      return fail(res, 404, "NOT_FOUND", "Registration not found");
    }

    const regId = idParse.data;
    const userId = req.user!.id;

    const initial = await db.registration.findUnique({ where: { id: regId } });
    if (!initial || initial.userId !== userId) {
      return fail(res, 404, "NOT_FOUND", "Registration not found");
    }

    const outcome = await db.$transaction(
      async (tx) => {
        await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Event" WHERE "id" = ${initial.eventId} FOR UPDATE`;

        const current = await tx.registration.findUnique({
          where: { id: regId },
          include: { event: true },
        });
        if (!current || current.userId !== userId) return { kind: "NOT_FOUND" as const };

        const decision = decideCancel({
          status: current.status,
          startsAt: current.event.startsAt,
          now: new Date(),
        });
        if (decision === "ALREADY_CANCELLED") return { kind: "ALREADY_CANCELLED" as const };
        if (decision === "PAST") return { kind: "PAST" as const };

        const wasConfirmed = current.status === "CONFIRMED";
        const updated = await tx.registration.update({
          where: { id: regId },
          data: { status: "CANCELLED" },
        });

        let promotedRegistrationId: string | null = null;
        if (wasConfirmed) {
          const remainingConfirmed = await tx.registration.count({
            where: { eventId: current.eventId, status: "CONFIRMED" },
          });
          if (remainingConfirmed < current.event.capacity) {
            const nextWaitlisted = await tx.registration.findFirst({
              where: { eventId: current.eventId, status: "WAITLISTED" },
              orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            });
            if (nextWaitlisted) {
              await tx.registration.update({
                where: { id: nextWaitlisted.id },
                data: { status: "CONFIRMED" },
              });
              promotedRegistrationId = nextWaitlisted.id;
            }
          }
        }
        return { kind: "OK" as const, updated, promotedRegistrationId };
      },
      { maxWait: 10000, timeout: 10000 },
    );

    if (outcome.kind === "NOT_FOUND") return fail(res, 404, "NOT_FOUND", "Registration not found");
    if (outcome.kind === "ALREADY_CANCELLED") {
      return fail(res, 409, "ALREADY_CANCELLED", "Registration is already cancelled");
    }
    if (outcome.kind === "PAST") {
      return fail(res, 409, "EVENT_IN_PAST", "Cannot cancel registration after the event has started");
    }

    return res.status(200).json({
      id: outcome.updated.id,
      eventId: outcome.updated.eventId,
      status: outcome.updated.status,
      createdAt: outcome.updated.createdAt,
      promotedRegistrationId: outcome.promotedRegistrationId,
    });
  } catch (e) {
    return next(e);
  }
});
