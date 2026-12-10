import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import { app } from "../../src/server/app";

const prisma = new PrismaClient();
const DAY = 24 * 3600 * 1000;
const tag = (n: string) => `${n}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

async function loginAs(email: string) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: process.env.SEED_PASSWORD });
  const cookie = (res.headers["set-cookie"] as string[] | undefined)?.[0] ?? "";
  return { cookie, body: res.body };
}

const eventIds: string[] = [];
let org1: { cookie: string; id: string };
let org2: { cookie: string; id: string };
let part1: { cookie: string; id: string; email: string };
let part2: { cookie: string; id: string; email: string };
let part3: { cookie: string; id: string; email: string };

async function insertEvent(o: {
  organizerId?: string;
  status?: "DRAFT" | "PUBLISHED";
  capacity?: number;
} = {}) {
  const ev = await prisma.event.create({
    data: {
      title: tag("f11"),
      startsAt: new Date(Date.now() + 7 * DAY),
      capacity: o.capacity ?? 10,
      status: o.status ?? "PUBLISHED",
      organizerId: o.organizerId ?? org1.id,
    },
  });
  eventIds.push(ev.id);
  return ev;
}

beforeAll(async () => {
  const o1 = await loginAs("organizer1@example.test");
  const o2 = await loginAs("organizer2@example.test");
  const p1 = await loginAs("participant1@example.test");
  const p2 = await loginAs("participant2@example.test");
  const p3 = await loginAs("participant3@example.test");
  org1 = { cookie: o1.cookie, id: o1.body.id };
  org2 = { cookie: o2.cookie, id: o2.body.id };
  part1 = { cookie: p1.cookie, id: p1.body.id, email: p1.body.email };
  part2 = { cookie: p2.cookie, id: p2.body.id, email: p2.body.email };
  part3 = { cookie: p3.cookie, id: p3.body.id, email: p3.body.email };
});

afterAll(async () => {
  await prisma.registration.deleteMany({ where: { eventId: { in: eventIds } } });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.$disconnect();
});

describe("TEST-1102..1107 / F-11: Participant check-in", () => {
  it("TEST-1102 / AC-1101, AC-1107: owner checks in CONFIRMED registration, persists checkedInAt, enforces privacy", async () => {
    const ev = await insertEvent();
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED" },
    });

    const res = await request(app)
      .post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", org1.cookie);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(reg.id);
    expect(res.body.eventId).toBe(ev.id);
    expect(res.body.status).toBe("CONFIRMED");
    expect(typeof res.body.checkedInAt).toBe("string");
    expect(Number.isNaN(Date.parse(res.body.checkedInAt))).toBe(false);
    expect(Object.keys(res.body.participant).sort()).toEqual(["email", "id"]);
    expect(res.body.participant).toEqual({ id: part1.id, email: part1.email });

    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain("PARTICIPANT");
    expect(serialized).not.toContain("SELECT ");

    const row = await prisma.registration.findUniqueOrThrow({ where: { id: reg.id } });
    expect(row.checkedInAt).not.toBeNull();
  });

  it("TEST-1103 / AC-1102: rejects duplicate check-in with 409 ALREADY_CHECKED_IN and preserves timestamp", async () => {
    const ev = await insertEvent();
    const firstTime = new Date("2026-12-10T09:00:00.000Z");
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED", checkedInAt: firstTime },
    });

    const res = await request(app)
      .post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", org1.cookie);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("ALREADY_CHECKED_IN");

    const row = await prisma.registration.findUniqueOrThrow({ where: { id: reg.id } });
    expect(row.checkedInAt?.toISOString()).toBe(firstTime.toISOString());
  });

  it("TEST-1104 / AC-1103: rejects WAITLISTED and CANCELLED registrations with 409 NOT_CONFIRMED", async () => {
    const ev = await insertEvent();
    const wlReg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "WAITLISTED" },
    });
    const cancReg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part2.id, status: "CANCELLED" },
    });

    const r1 = await request(app)
      .post(`/api/events/${ev.id}/registrations/${wlReg.id}/check-in`)
      .set("Cookie", org1.cookie);
    expect(r1.status).toBe(409);
    expect(r1.body.error.code).toBe("NOT_CONFIRMED");

    const r2 = await request(app)
      .post(`/api/events/${ev.id}/registrations/${cancReg.id}/check-in`)
      .set("Cookie", org1.cookie);
    expect(r2.status).toBe(409);
    expect(r2.body.error.code).toBe("NOT_CONFIRMED");

    const wlRow = await prisma.registration.findUniqueOrThrow({ where: { id: wlReg.id } });
    const cancRow = await prisma.registration.findUniqueOrThrow({ where: { id: cancReg.id } });
    expect(wlRow.checkedInAt).toBeNull();
    expect(cancRow.checkedInAt).toBeNull();
  });

  it("TEST-1105 / AC-1104: rejects check-in on DRAFT event with 409 EVENT_NOT_PUBLISHED", async () => {
    const draft = await insertEvent({ status: "DRAFT" });
    const reg = await prisma.registration.create({
      data: { eventId: draft.id, userId: part1.id, status: "CONFIRMED" },
    });

    const res = await request(app)
      .post(`/api/events/${draft.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", org1.cookie);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_NOT_PUBLISHED");
    const row = await prisma.registration.findUniqueOrThrow({ where: { id: reg.id } });
    expect(row.checkedInAt).toBeNull();
  });

  it("TEST-1106 / AC-1105: returns identical 404 NOT_FOUND for non-owner organizer, mismatched event/reg, unknown UUID, and malformed ID", async () => {
    const ev1 = await insertEvent({ organizerId: org1.id });
    const ev2 = await insertEvent({ organizerId: org1.id });
    const reg1 = await prisma.registration.create({
      data: { eventId: ev1.id, userId: part1.id, status: "CONFIRMED" },
    });
    const reg2 = await prisma.registration.create({
      data: { eventId: ev2.id, userId: part3.id, status: "CONFIRMED" },
    });

    const nonOwner = await request(app)
      .post(`/api/events/${ev1.id}/registrations/${reg1.id}/check-in`)
      .set("Cookie", org2.cookie);
    const mismatchedReg = await request(app)
      .post(`/api/events/${ev1.id}/registrations/${reg2.id}/check-in`)
      .set("Cookie", org1.cookie);
    const unknownEvent = await request(app)
      .post(`/api/events/00000000-0000-0000-0000-000000000000/registrations/${reg1.id}/check-in`)
      .set("Cookie", org1.cookie);
    const unknownReg = await request(app)
      .post(`/api/events/${ev1.id}/registrations/00000000-0000-0000-0000-000000000000/check-in`)
      .set("Cookie", org1.cookie);
    const malformed = await request(app)
      .post("/api/events/not-a-uuid/registrations/bad-id/check-in")
      .set("Cookie", org1.cookie);

    for (const res of [nonOwner, mismatchedReg, unknownEvent, unknownReg, malformed]) {
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe("NOT_FOUND");
      expect(JSON.stringify(res.body)).not.toContain("@example.test");
    }
    expect(nonOwner.body).toEqual(unknownEvent.body);
    expect(mismatchedReg.body).toEqual(unknownReg.body);
  });

  it("TEST-1107 / AC-1106: participant receives 403 FORBIDDEN and anonymous receives 401 UNAUTHENTICATED", async () => {
    const ev = await insertEvent();
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED" },
    });

    const partRes = await request(app)
      .post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", part1.cookie);
    expect(partRes.status).toBe(403);
    expect(partRes.body.error.code).toBe("FORBIDDEN");

    const anonRes = await request(app).post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`);
    expect(anonRes.status).toBe(401);
    expect(anonRes.body.error.code).toBe("UNAUTHENTICATED");
  });
});
