import { Router } from "express";
import { z } from "zod";
import { db } from "../db/client";
import { requireAuth, requireRole } from "../auth/middleware";
import { computeRemainingPlaces } from "./browse";
import { computeWaitlistCapacity, computeAttendanceSummary } from "../registrations/rules";

export const eventsRouter = Router();

// All event routes require authentication
eventsRouter.use(requireAuth);

// ---------------------------------------------------------------------------
// Shape helper — strips private fields
// ---------------------------------------------------------------------------
function formatEvent(event: {
  id: string;
  title: string;
  startsAt: Date;
  capacity: number;
  status: string;
  registrationDeadline: Date | null;
  registrations: { status: string }[];
}) {
  const confirmedCount = event.registrations.filter((r) => r.status === "CONFIRMED").length;
  const waitlistedCount = event.registrations.filter((r) => r.status === "WAITLISTED").length;
  const waitlistCapacity = computeWaitlistCapacity(event.capacity);
  return {
    id: event.id,
    title: event.title,
    startsAt: event.startsAt,
    capacity: event.capacity,
    status: event.status,
    registrationDeadline: event.registrationDeadline,
    confirmedCount,
    remainingPlaces: computeRemainingPlaces(event.capacity, confirmedCount),
    waitlistedCount,
    waitlistCapacity,
    remainingWaitlistPlaces: computeRemainingPlaces(waitlistCapacity, waitlistedCount),
  };
}

const withRegistrations = {
  registrations: { where: { status: { in: ["CONFIRMED", "WAITLISTED"] } }, select: { status: true } },
} as const;

// ---------------------------------------------------------------------------
// GET /api/events/mine — organizer only, all own events (draft included)
// MUST be declared before /:id to avoid being shadowed
// ---------------------------------------------------------------------------
eventsRouter.get("/mine", requireRole("ORGANIZER"), async (req, res) => {
  const events = await db.event.findMany({
    where: { organizerId: req.user!.id },
    orderBy: { startsAt: "asc" },
    include: withRegistrations,
  });
  res.json(events.map(formatEvent));
});

// ---------------------------------------------------------------------------
// GET /api/events — authenticated users, future published events only
// ---------------------------------------------------------------------------
eventsRouter.get("/", async (req, res) => {
  const events = await db.event.findMany({
    where: { status: "PUBLISHED", startsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
    include: withRegistrations,
  });
  res.json(events.map(formatEvent));
});

// ---------------------------------------------------------------------------
// GET /api/events/:id/registrations — organizer only, own event only (F-06 / BR-07)
// MUST be declared before /:id to avoid being shadowed
// ---------------------------------------------------------------------------
eventsRouter.get("/:id/registrations", requireRole("ORGANIZER"), async (req, res) => {
  const { id } = req.params;

  // Retrieve event; return 404 for unknown or malformed id
  const event = await db.event.findUnique({
    where: { id },
    include: {
      registrations: {
        where: { status: "CONFIRMED" },
        orderBy: { createdAt: "asc" },
        include: {
          user: {
            select: { id: true, email: true },
          },
        },
      },
    },
  }).catch(() => null);

  // BR-07: another organizer's event is indistinguishable from nonexistent (404)
  if (!event || event.organizerId !== req.user!.id) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Event not found." } });
    return;
  }

  const waitlistedCount = await db.registration.count({
    where: { eventId: event.id, status: "WAITLISTED" },
  });

  res.status(200).json({
    event: {
      id: event.id,
      title: event.title,
      startsAt: event.startsAt,
      capacity: event.capacity,
    },
    confirmedCount: event.registrations.length,
    waitlistedCount,
    registrations: event.registrations.map((r) => ({
      id: r.id,
      status: r.status,
      createdAt: r.createdAt,
      participant: {
        id: r.user.id,
        email: r.user.email,
      },
    })),
  });
});

// ---------------------------------------------------------------------------
// GET /api/events/:id/attendance — organizer only, own event only (F-12 / BR-07)
// MUST be declared before /:id to avoid being shadowed
// ---------------------------------------------------------------------------
eventsRouter.get("/:id/attendance", requireRole("ORGANIZER"), async (req, res, next) => {
  try {
    const idParse = z.string().uuid().safeParse(req.params.id);
    if (!idParse.success) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "Event not found." } });
      return;
    }

    const event = await db.event.findUnique({
      where: { id: idParse.data },
      include: {
        registrations: {
          orderBy: { createdAt: "asc" },
          include: {
            user: {
              select: { id: true, email: true },
            },
          },
        },
      },
    });

    if (!event || event.organizerId !== req.user!.id) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "Event not found." } });
      return;
    }

    const summary = computeAttendanceSummary(event.registrations);
    const attendees = event.registrations
      .filter((r) => r.status === "CONFIRMED")
      .map((r) => ({
        registrationId: r.id,
        checkedInAt: r.checkedInAt,
        participant: {
          id: r.user.id,
          email: r.user.email,
        },
      }));

    res.status(200).json({
      event: {
        id: event.id,
        title: event.title,
        startsAt: event.startsAt,
        capacity: event.capacity,
      },
      summary,
      attendees,
    });
  } catch (e) {
    next(e);
  }
});

// ---------------------------------------------------------------------------
// GET /api/events/:id — authenticated users
// Draft: visible only to its owner organizer; anyone else gets 404 (BR-06)
// ---------------------------------------------------------------------------
eventsRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  const event = await db.event.findUnique({ where: { id }, include: withRegistrations }).catch(() => null);

  if (!event) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Event not found." } });
    return;
  }

  if (event.status === "DRAFT") {
    // A draft is only visible to its own organizer
    if (req.user!.role !== "ORGANIZER" || event.organizerId !== req.user!.id) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "Event not found." } });
      return;
    }
  }

  res.json(formatEvent(event));
});
