import { Router, type Response, type NextFunction } from "express";
import { z } from "zod";
import { db as prisma } from "../db/client";
import { requireAuth, requireRole } from "../auth/middleware";
import {
  createEventSchema,
  updateEventSchema,
  canPublish,
  isDeadlineValid,
  canReduceCapacity,
} from "./rules";

export const manageRouter = Router();
manageRouter.use(requireAuth);

const fail = (res: Response, status: number, code: string, message: string) =>
  res.status(status).json({ error: { code, message } });

const toDto = (e: {
  id: string;
  title: string;
  startsAt: Date;
  capacity: number;
  status: string;
  registrationDeadline: Date | null;
  organizerId: string;
}) => ({
  id: e.id,
  title: e.title,
  startsAt: e.startsAt,
  capacity: e.capacity,
  status: e.status,
  registrationDeadline: e.registrationDeadline,
  organizerId: e.organizerId,
});

// FR-02 / BR-01 / F-10: organizer creates a DRAFT event. Owner always comes from the session.
manageRouter.post("/", requireRole("ORGANIZER"), async (req, res, next: NextFunction) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, "VALIDATION_ERROR", "Invalid event data");

    const startsAt = new Date(parsed.data.startsAt);
    const registrationDeadline =
      parsed.data.registrationDeadline !== undefined && parsed.data.registrationDeadline !== null
        ? new Date(parsed.data.registrationDeadline)
        : null;

    if (!isDeadlineValid(startsAt, registrationDeadline)) {
      return fail(res, 400, "VALIDATION_ERROR", "Registration deadline cannot be after event start time");
    }

    const ev = await prisma.event.create({
      data: {
        title: parsed.data.title,
        startsAt,
        capacity: parsed.data.capacity,
        registrationDeadline,
        status: "DRAFT",
        organizerId: req.user!.id,
      },
    });
    return res.status(201).json(toDto(ev));
  } catch (e) {
    return next(e);
  }
});

// FR-09 / F-10 / Q-01 / BR-07: owner edits own event (title, startsAt, capacity, registrationDeadline).
manageRouter.patch("/:id", requireRole("ORGANIZER"), async (req, res, next: NextFunction) => {
  try {
    const idParse = z.string().uuid().safeParse(req.params.id);
    if (!idParse.success) return fail(res, 404, "NOT_FOUND", "Event not found");

    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, "VALIDATION_ERROR", "Invalid event update data");

    const eventId = idParse.data;
    const organizerId = req.user!.id;

    const outcome = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Event" WHERE "id" = ${eventId} FOR UPDATE`;
      if (locked.length === 0) return { kind: "NOT_FOUND" as const };

      const ev = await tx.event.findUnique({ where: { id: eventId } });
      if (!ev || ev.organizerId !== organizerId) return { kind: "NOT_FOUND" as const };

      const nextStartsAt = parsed.data.startsAt ? new Date(parsed.data.startsAt) : ev.startsAt;
      const nextCapacity = parsed.data.capacity ?? ev.capacity;
      const nextDeadline =
        parsed.data.registrationDeadline === undefined
          ? ev.registrationDeadline
          : parsed.data.registrationDeadline === null
            ? null
            : new Date(parsed.data.registrationDeadline);

      if (ev.status === "PUBLISHED" && !canPublish({ startsAt: nextStartsAt }, new Date())) {
        return { kind: "EVENT_IN_PAST" as const };
      }

      const confirmedCount = await tx.registration.count({
        where: { eventId, status: "CONFIRMED" },
      });
      if (!canReduceCapacity(nextCapacity, confirmedCount)) {
        return { kind: "CAPACITY_BELOW_CONFIRMED" as const };
      }

      if (!isDeadlineValid(nextStartsAt, nextDeadline)) {
        return { kind: "INVALID_DEADLINE" as const };
      }

      const updated = await tx.event.update({
        where: { id: eventId },
        data: {
          title: parsed.data.title ?? ev.title,
          startsAt: nextStartsAt,
          capacity: nextCapacity,
          registrationDeadline: nextDeadline,
        },
      });
      return { kind: "OK" as const, updated };
    });

    if (outcome.kind === "NOT_FOUND") return fail(res, 404, "NOT_FOUND", "Event not found");
    if (outcome.kind === "EVENT_IN_PAST") return fail(res, 409, "EVENT_IN_PAST", "Published event date must be in the future");
    if (outcome.kind === "CAPACITY_BELOW_CONFIRMED") {
      return fail(res, 409, "CAPACITY_BELOW_CONFIRMED", "Capacity cannot be reduced below current confirmed registrations");
    }
    if (outcome.kind === "INVALID_DEADLINE") {
      return fail(res, 400, "VALIDATION_ERROR", "Registration deadline cannot be after event start time");
    }
    return res.json(toDto(outcome.updated));
  } catch (e) {
    return next(e);
  }
});

// FR-03 / BR-02 / BR-07: owner publishes a DRAFT event whose date is in the future.
manageRouter.post("/:id/publish", requireRole("ORGANIZER"), async (req, res, next: NextFunction) => {
  try {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return fail(res, 404, "NOT_FOUND", "Event not found");
    const ev = await prisma.event.findFirst({ where: { id: id.data, organizerId: req.user!.id } });
    if (!ev) return fail(res, 404, "NOT_FOUND", "Event not found");
    if (ev.status !== "DRAFT") return fail(res, 409, "ALREADY_PUBLISHED", "The event is already published");
    if (!canPublish(ev, new Date())) return fail(res, 409, "EVENT_IN_PAST", "The event date is not in the future");
    const updated = await prisma.event.update({ where: { id: ev.id }, data: { status: "PUBLISHED" } });
    return res.json(toDto(updated));
  } catch (e) {
    return next(e);
  }
});
