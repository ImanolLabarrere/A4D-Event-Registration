import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import argon2 from "argon2";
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
const userIds: string[] = [];
let passwordHash: string;
let org1: { cookie: string; id: string };
let part1: { cookie: string; id: string };
let part2: { cookie: string; id: string };
let part3: { cookie: string; id: string };

async function insertEvent(o: {
  capacity?: number;
  startsAt?: Date;
  registrationDeadline?: Date | null;
  status?: "DRAFT" | "PUBLISHED";
} = {}) {
  const ev = await prisma.event.create({
    data: {
      title: tag("f08"),
      startsAt: o.startsAt ?? new Date(Date.now() + 14 * DAY),
      registrationDeadline: o.registrationDeadline ?? null,
      capacity: o.capacity ?? 5,
      status: o.status ?? "PUBLISHED",
      organizerId: org1.id,
    },
  });
  eventIds.push(ev.id);
  return ev;
}

async function makeParticipants(n: number) {
  const users = [];
  for (let i = 0; i < n; i++) {
    const u = await prisma.user.create({
      data: { email: `${tag("wl")}@example.test`, passwordHash, role: "PARTICIPANT" },
    });
    userIds.push(u.id);
    users.push(u);
  }
  return users;
}

beforeAll(async () => {
  passwordHash = await argon2.hash(process.env.SEED_PASSWORD!);
  const o = await loginAs("organizer1@example.test");
  const p1 = await loginAs("participant1@example.test");
  const p2 = await loginAs("participant2@example.test");
  const p3 = await loginAs("participant3@example.test");
  org1 = { cookie: o.cookie, id: o.body.id };
  part1 = { cookie: p1.cookie, id: p1.body.id };
  part2 = { cookie: p2.cookie, id: p2.body.id };
  part3 = { cookie: p3.cookie, id: p3.body.id };
});

afterAll(async () => {
  await prisma.registration.deleteMany({ where: { OR: [{ eventId: { in: eventIds } }, { userId: { in: userIds } }] } });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.session.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

describe("TEST-802..807 / F-08: Waiting list & FIFO promotion", () => {
  it("TEST-802 / AC-802: event with capacity < 5 has 0 waitlist and rejects with 409 WAITLIST_FULL", async () => {
    const ev = await insertEvent({ capacity: 4 });
    const extras = await makeParticipants(4);
    await prisma.registration.createMany({
      data: extras.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    const res = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part1.cookie);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("WAITLIST_FULL");
    expect(await prisma.registration.count({ where: { eventId: ev.id, status: "WAITLISTED" } })).toBe(0);
  });

  it("TEST-803 / AC-803, AC-804: capacity 5 allows 1 WAITLISTED and rejects 2nd with 409 WAITLIST_FULL", async () => {
    const ev = await insertEvent({ capacity: 5 });
    const extras = await makeParticipants(5);
    await prisma.registration.createMany({
      data: extras.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    const wl1 = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part1.cookie);
    expect(wl1.status).toBe(201);
    expect(wl1.body.status).toBe("WAITLISTED");

    const detail = await request(app).get(`/api/events/${ev.id}`).set("Cookie", part2.cookie);
    expect(detail.status).toBe(200);
    expect(detail.body.waitlistedCount).toBe(1);
    expect(detail.body.waitlistCapacity).toBe(1);
    expect(detail.body.remainingWaitlistPlaces).toBe(0);

    const wl2 = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part2.cookie);
    expect(wl2.status).toBe(409);
    expect(wl2.body.error.code).toBe("WAITLIST_FULL");
  });

  it("TEST-804 / AC-805: rejects waitlist when event still has open places (409 EVENT_NOT_FULL)", async () => {
    const ev = await insertEvent({ capacity: 5 });
    const res = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part1.cookie);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_NOT_FULL");
  });

  it("TEST-805 / AC-806: cancelling a CONFIRMED registration promotes earliest WAITLISTED (FIFO)", async () => {
    const ev = await insertEvent({ capacity: 10 });
    const fillers = await makeParticipants(9);
    await prisma.registration.createMany({
      data: fillers.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    const p1Reg = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(p1Reg.status).toBe(201);

    const p2Wl = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part2.cookie);
    expect(p2Wl.status).toBe(201);
    const p3Wl = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part3.cookie);
    expect(p3Wl.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/registrations/${p1Reg.body.id}/cancel`)
      .set("Cookie", part1.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
    expect(cancelRes.body.promotedRegistrationId).toBe(p2Wl.body.id);

    const p2Row = await prisma.registration.findUniqueOrThrow({ where: { id: p2Wl.body.id } });
    const p3Row = await prisma.registration.findUniqueOrThrow({ where: { id: p3Wl.body.id } });
    expect(p2Row.status).toBe("CONFIRMED");
    expect(p3Row.status).toBe("WAITLISTED");
    expect(await prisma.registration.count({ where: { eventId: ev.id, status: "CONFIRMED" } })).toBe(10);
  });

  it("TEST-806 / AC-807: 20 simultaneous waitlist requests on capacity 10 -> exactly 2 WAITLISTED, 18 WAITLIST_FULL", async () => {
    const ev = await insertEvent({ capacity: 10 });
    const users = await makeParticipants(30);
    const pre = users.slice(0, 10);
    const contenders = users.slice(10);
    await prisma.registration.createMany({
      data: pre.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });
    const cookies: string[] = [];
    for (const u of contenders) cookies.push((await loginAs(u.email)).cookie);

    const results = await Promise.all(
      cookies.map((c) => request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", c)),
    );

    expect(results.filter((r) => r.status === 201)).toHaveLength(2);
    const full = results.filter((r) => r.status === 409);
    expect(full).toHaveLength(18);
    expect(full.every((r) => r.body.error.code === "WAITLIST_FULL")).toBe(true);
    expect(await prisma.registration.count({ where: { eventId: ev.id, status: "WAITLISTED" } })).toBe(2);
  }, 30000);

  it("TEST-807 / AC-808: draft 404, past 409, closed 409, duplicate 409, organizer 403, anonymous 401", async () => {
    const draft = await insertEvent({ status: "DRAFT", capacity: 5 });
    const pastEv = await insertEvent({ startsAt: new Date(Date.now() - 2 * DAY), capacity: 5 });
    const closedEv = await insertEvent({ registrationDeadline: new Date(Date.now() - 3600 * 1000), capacity: 5 });
    const openFull = await insertEvent({ capacity: 5 });
    const pre = await makeParticipants(5);
    await prisma.registration.createMany({
      data: pre.map((u) => ({ eventId: openFull.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    expect((await request(app).post(`/api/events/${draft.id}/waitlist`).set("Cookie", part1.cookie)).status).toBe(404);
    expect((await request(app).post(`/api/events/${pastEv.id}/waitlist`).set("Cookie", part1.cookie)).body.error.code).toBe("EVENT_IN_PAST");
    expect((await request(app).post(`/api/events/${closedEv.id}/waitlist`).set("Cookie", part1.cookie)).body.error.code).toBe("REGISTRATION_CLOSED");
    expect((await request(app).post(`/api/events/${openFull.id}/waitlist`).set("Cookie", org1.cookie)).status).toBe(403);
    expect((await request(app).post(`/api/events/${openFull.id}/waitlist`)).status).toBe(401);

    // Duplicate check: P1 joins waitlist once, second call returns 409 ALREADY_REGISTERED
    expect((await request(app).post(`/api/events/${openFull.id}/waitlist`).set("Cookie", part1.cookie)).status).toBe(201);
    const dup = await request(app).post(`/api/events/${openFull.id}/waitlist`).set("Cookie", part1.cookie);
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe("ALREADY_REGISTERED");
  });
});
