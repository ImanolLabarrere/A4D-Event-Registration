import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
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
let org1: { cookie: string; id: string };
let org2: { cookie: string; id: string };
let part1: { cookie: string; id: string };
let part2Id: string;
let part3Id: string;

beforeAll(async () => {
  const o1 = await loginAs("organizer1@example.test");
  const o2 = await loginAs("organizer2@example.test");
  const p1 = await loginAs("participant1@example.test");
  org1 = { cookie: o1.cookie, id: o1.body.id };
  org2 = { cookie: o2.cookie, id: o2.body.id };
  part1 = { cookie: p1.cookie, id: p1.body.id };
  part2Id = (await prisma.user.findUniqueOrThrow({ where: { email: "participant2@example.test" } })).id;
  part3Id = (await prisma.user.findUniqueOrThrow({ where: { email: "participant3@example.test" } })).id;
});

afterAll(async () => {
  await prisma.registration.deleteMany({ where: { eventId: { in: eventIds } } });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

async function createEvent(organizerId: string, capacity = 5) {
  const ev = await prisma.event.create({
    data: {
      title: tag("f12"),
      startsAt: new Date(Date.now() + 7 * DAY),
      capacity,
      status: "PUBLISHED",
      organizerId,
    },
  });
  eventIds.push(ev.id);
  return ev;
}

describe("TEST-1202..1205 / F-12: Attendance Report", () => {
  it("TEST-1202 / AC-1201, AC-1205: owner gets accurate summary, attendee order, and privacy", async () => {
    const ev = await createEvent(org1.id, 10);
    const extra1 = await prisma.user.create({
      data: { email: `${tag("att1")}@example.test`, passwordHash: "h", role: "PARTICIPANT" },
    });
    const extra2 = await prisma.user.create({
      data: { email: `${tag("att2")}@example.test`, passwordHash: "h", role: "PARTICIPANT" },
    });
    userIds.push(extra1.id, extra2.id);

    const t0 = Date.now();
    const checkedTime = new Date(t0 - 1000);
    const r1 = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED", checkedInAt: checkedTime, createdAt: new Date(t0 - 5000) },
    });
    const r2 = await prisma.registration.create({
      data: { eventId: ev.id, userId: part2Id, status: "CONFIRMED", checkedInAt: null, createdAt: new Date(t0 - 4000) },
    });
    await prisma.registration.create({
      data: { eventId: ev.id, userId: part3Id, status: "WAITLISTED", createdAt: new Date(t0 - 3000) },
    });
    await prisma.registration.create({
      data: { eventId: ev.id, userId: extra1.id, status: "CANCELLED", createdAt: new Date(t0 - 2000) },
    });
    const r5 = await prisma.registration.create({
      data: { eventId: ev.id, userId: extra2.id, status: "CONFIRMED", checkedInAt: checkedTime, createdAt: new Date(t0 - 1000) },
    });

    const res = await request(app).get(`/api/events/${ev.id}/attendance`).set("Cookie", org1.cookie);
    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ id: ev.id, title: ev.title, capacity: 10 });
    expect(res.body.summary).toEqual({
      confirmedCount: 3,
      checkedInCount: 2,
      absentCount: 1,
      waitlistedCount: 1,
      cancelledCount: 1,
      attendanceRate: 66.67,
    });
    expect(res.body.attendees).toHaveLength(3);
    expect(res.body.attendees.map((a: any) => a.registrationId)).toEqual([r1.id, r2.id, r5.id]);
    expect(res.body.attendees[0].checkedInAt).toBeTruthy();
    expect(res.body.attendees[1].checkedInAt).toBeNull();
    expect(Object.keys(res.body.attendees[0].participant).sort()).toEqual(["email", "id"]);
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
  });

  it("TEST-1203 / AC-1202: event with zero registrations returns 0s and attendanceRate 0", async () => {
    const ev = await createEvent(org1.id, 5);
    const res = await request(app).get(`/api/events/${ev.id}/attendance`).set("Cookie", org1.cookie);
    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({
      confirmedCount: 0,
      checkedInCount: 0,
      absentCount: 0,
      waitlistedCount: 0,
      cancelledCount: 0,
      attendanceRate: 0,
    });
    expect(res.body.attendees).toEqual([]);
  });

  it("TEST-1204 / AC-1203: non-owner organizer, unknown UUID, and malformed id return identical 404", async () => {
    const ev = await createEvent(org1.id, 5);
    const rOther = await request(app).get(`/api/events/${ev.id}/attendance`).set("Cookie", org2.cookie);
    const rUnk = await request(app).get(`/api/events/${randomUUID()}/attendance`).set("Cookie", org1.cookie);
    const rBad = await request(app).get(`/api/events/not-a-uuid/attendance`).set("Cookie", org1.cookie);

    expect(rOther.status).toBe(404);
    expect(rUnk.status).toBe(404);
    expect(rBad.status).toBe(404);
    expect(rOther.body).toEqual(rUnk.body);
    expect(JSON.stringify(rOther.body)).not.toContain(ev.title);
  });

  it("TEST-1205 / AC-1204: participant gets 403, anonymous gets 401", async () => {
    const ev = await createEvent(org1.id, 5);
    expect((await request(app).get(`/api/events/${ev.id}/attendance`).set("Cookie", part1.cookie)).status).toBe(403);
    expect((await request(app).get(`/api/events/${ev.id}/attendance`)).status).toBe(401);
  });
});
