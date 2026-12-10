import { Router, type Response } from "express";
import { z } from "zod";
import { db } from "../db/client";
import { requireAuth, requireRole } from "../auth/middleware";
import { decideRegistration, decideWaitlist, canCheckIn } from "./rules";

export const registrationsRouter = Router();
registrationsRouter.use(requireAuth);

const fail = (res: Response, status: number, code: string, message: string) =>
  res.status(status).json({ error: { code, message } });

// FR-05 / BR-03 / BR-04 / BR-05 / BR-06: register the session user for a published event.
// The event row is locked (SELECT ... FOR UPDATE) so concurrent requests are serialized (NFR-03).
registrationsRouter.post("/:id/registrations", requireRole("PARTICIPANT"), async (req, res, next) => {
  try {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return fail(res, 404, "NOT_FOUND", "Event not found");
    const eventId = id.data;
    const userId = req.user!.id;

    const outcome = await db.$transaction(
      async (tx) => {
        const locked = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Event" WHERE "id" = ${eventId} FOR UPDATE`;
        if (locked.length === 0) return { kind: "NOT_FOUND" as const };
        const ev = await tx.event.findUnique({ where: { id: eventId } });
        if (!ev || ev.status !== "PUBLISHED") return { kind: "NOT_FOUND" as const };

        const existing = await tx.registration.findFirst({ where: { eventId, userId } });
        const confirmedCount = await tx.registration.count({ where: { eventId, status: "CONFIRMED" } });
        const decision = decideRegistration({
          capacity: ev.capacity,
          confirmedCount,
          startsAt: ev.startsAt,
          now: new Date(),
          alreadyRegistered: existing !== null,
          registrationDeadline: ev.registrationDeadline,
        });
        if (decision !== "OK") return { kind: decision };

        const reg = await tx.registration.create({ data: { eventId, userId, status: "CONFIRMED" } });
        return { kind: "OK" as const, reg };
      },
      { maxWait: 10000, timeout: 10000 },
    );

    if (outcome.kind === "OK") {
      return res.status(201).json({
        id: outcome.reg.id,
        eventId: outcome.reg.eventId,
        status: outcome.reg.status,
        createdAt: outcome.reg.createdAt,
      });
    }
    if (outcome.kind === "NOT_FOUND") return fail(res, 404, "NOT_FOUND", "Event not found");
    if (outcome.kind === "PAST") return fail(res, 409, "EVENT_IN_PAST", "The event has already started");
    if (outcome.kind === "CLOSED") return fail(res, 409, "REGISTRATION_CLOSED", "Registration deadline has passed");
    if (outcome.kind === "DUPLICATE") return fail(res, 409, "ALREADY_REGISTERED", "You are already registered for this event");
    return fail(res, 409, "EVENT_FULL", "The event is full");
  } catch (e) {
    return next(e);
  }
});

// F-08 / BR-08 / D-13: join waiting list when event is full (capped at floor(20% of capacity)).
registrationsRouter.post("/:id/waitlist", requireRole("PARTICIPANT"), async (req, res, next) => {
  try {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return fail(res, 404, "NOT_FOUND", "Event not found");
    const eventId = id.data;
    const userId = req.user!.id;

    const outcome = await db.$transaction(
      async (tx) => {
        const locked = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Event" WHERE "id" = ${eventId} FOR UPDATE`;
        if (locked.length === 0) return { kind: "NOT_FOUND" as const };
        const ev = await tx.event.findUnique({ where: { id: eventId } });
        if (!ev || ev.status !== "PUBLISHED") return { kind: "NOT_FOUND" as const };

        const existing = await tx.registration.findFirst({ where: { eventId, userId } });
        const confirmedCount = await tx.registration.count({ where: { eventId, status: "CONFIRMED" } });
        const waitlistedCount = await tx.registration.count({ where: { eventId, status: "WAITLISTED" } });

        const decision = decideWaitlist({
          capacity: ev.capacity,
          confirmedCount,
          waitlistedCount,
          startsAt: ev.startsAt,
          now: new Date(),
          alreadyRegistered: existing !== null,
          registrationDeadline: ev.registrationDeadline,
        });
        if (decision !== "OK") return { kind: decision };

        const reg = await tx.registration.create({ data: { eventId, userId, status: "WAITLISTED" } });
        return { kind: "OK" as const, reg };
      },
      { maxWait: 10000, timeout: 10000 },
    );

    if (outcome.kind === "OK") {
      return res.status(201).json({
        id: outcome.reg.id,
        eventId: outcome.reg.eventId,
        status: outcome.reg.status,
        createdAt: outcome.reg.createdAt,
      });
    }
    if (outcome.kind === "NOT_FOUND") return fail(res, 404, "NOT_FOUND", "Event not found");
    if (outcome.kind === "PAST") return fail(res, 409, "EVENT_IN_PAST", "The event has already started");
    if (outcome.kind === "CLOSED") return fail(res, 409, "REGISTRATION_CLOSED", "Registration deadline has passed");
    if (outcome.kind === "DUPLICATE") return fail(res, 409, "ALREADY_REGISTERED", "You are already registered for this event");
    if (outcome.kind === "NOT_FULL") return fail(res, 409, "EVENT_NOT_FULL", "Event still has confirmed spots available");
    return fail(res, 409, "WAITLIST_FULL", "The waiting list is full or unavailable");
  } catch (e) {
    return next(e);
  }
});

// F-11 / D-16 / BR-07: owning organizer checks in a CONFIRMED participant on a PUBLISHED event.
registrationsRouter.post("/:id/registrations/:regId/check-in", requireRole("ORGANIZER"), async (req, res, next) => {
  try {
    const idParse = z.string().uuid().safeParse(req.params.id);
    const regIdParse = z.string().uuid().safeParse(req.params.regId);
    if (!idParse.success || !regIdParse.success) {
      return fail(res, 404, "NOT_FOUND", "Event or registration not found");
    }

    const eventId = idParse.data;
    const regId = regIdParse.data;
    const organizerId = req.user!.id;

    const outcome = await db.$transaction(
      async (tx) => {
        const locked = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Event" WHERE "id" = ${eventId} FOR UPDATE`;
        if (locked.length === 0) return { kind: "NOT_FOUND" as const };

        const ev = await tx.event.findUnique({ where: { id: eventId } });
        if (!ev || ev.organizerId !== organizerId) return { kind: "NOT_FOUND" as const };
        if (ev.status !== "PUBLISHED") return { kind: "EVENT_NOT_PUBLISHED" as const };

        const reg = await tx.registration.findFirst({
          where: { id: regId, eventId: ev.id },
        });
        if (!reg) return { kind: "NOT_FOUND" as const };

        const decision = canCheckIn({
          eventStatus: ev.status,
          regStatus: reg.status,
          checkedInAt: reg.checkedInAt,
        });
        if (decision !== "OK") {
          return { kind: decision as Exclude<typeof decision, "OK"> };
        }

        const updated = await tx.registration.update({
          where: { id: reg.id },
          data: { checkedInAt: new Date() },
          include: { user: { select: { id: true, email: true } } },
        });
        return { kind: "OK" as const, updated };
      },
      { maxWait: 10000, timeout: 10000 },
    );

    if (outcome.kind === "OK") {
      return res.status(200).json({
        id: outcome.updated.id,
        eventId: outcome.updated.eventId,
        status: outcome.updated.status,
        checkedInAt: outcome.updated.checkedInAt,
        participant: {
          id: outcome.updated.user.id,
          email: outcome.updated.user.email,
        },
      });
    }
    if (outcome.kind === "NOT_FOUND") return fail(res, 404, "NOT_FOUND", "Event or registration not found");
    if (outcome.kind === "EVENT_NOT_PUBLISHED") {
      return fail(res, 409, "EVENT_NOT_PUBLISHED", "Cannot check in participants on an unpublished event");
    }
    if (outcome.kind === "NOT_CONFIRMED") {
      return fail(res, 409, "NOT_CONFIRMED", "Only confirmed registrations can be checked in");
    }
    return fail(res, 409, "ALREADY_CHECKED_IN", "Participant is already checked in");
  } catch (e) {
    return next(e);
  }
});
