import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";
import { app } from "../../src/server/app";
import { db } from "../../src/server/db/client";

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
let org2: { cookie: string; id: string };

async function makeParticipants(n: number) {
  const created: { id: string; email: string; cookie: string }[] = [];
  for (let i = 0; i < n; i++) {
    const email = `${tag(`s3p${i}`)}@example.test`;
    const u = await prisma.user.create({
      data: { email, passwordHash, role: "PARTICIPANT" },
    });
    userIds.push(u.id);
    const l = await loginAs(email);
    created.push({ id: u.id, email, cookie: l.cookie });
  }
  return created;
}

function assertSafeError(res: { status: number; body: any }, expectedStatus: number, expectedCode: string) {
  expect(res.status).toBe(expectedStatus);
  expect(res.body?.error?.code).toBe(expectedCode);
  expect(typeof res.body?.error?.message).toBe("string");
  const raw = JSON.stringify(res.body);
  expect(raw).not.toContain("passwordHash");
  expect(raw).not.toContain("$argon2id$");
  expect(raw).not.toContain("SELECT ");
  expect(raw).not.toContain("prisma");
  expect(raw).not.toContain("Prisma");
  expect(raw).not.toContain("P2024");
  expect(raw).not.toContain("at /");
  expect(raw).not.toContain("at C:\\");
}

beforeAll(async () => {
  passwordHash = await argon2.hash(process.env.SEED_PASSWORD!);
  const o1 = await loginAs("organizer1@example.test");
  const o2 = await loginAs("organizer2@example.test");
  org1 = { cookie: o1.cookie, id: o1.body.id };
  org2 = { cookie: o2.cookie, id: o2.body.id };
});

afterAll(async () => {
  vi.restoreAllMocks();
  await prisma.registration.deleteMany({
    where: { OR: [{ eventId: { in: eventIds } }, { userId: { in: userIds } }] },
  });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.session.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

describe("Sprint 3 Hardening & Cross-Feature Regression (F-01..F-12, DEF-02, NFR-01, NFR-07)", () => {
  it("REG-S3-01 / NFR-01: all 15 protected endpoints reject anonymous access with 401 UNAUTHENTICATED", async () => {
    const fakeId = "00000000-0000-0000-0000-000000000001";
    const calls = [
      request(app).get("/api/auth/me"),
      request(app).post("/api/events").send({ title: "x", startsAt: new Date(Date.now() + DAY).toISOString(), capacity: 5 }),
      request(app).patch(`/api/events/${fakeId}`).send({ title: "y" }),
      request(app).post(`/api/events/${fakeId}/publish`),
      request(app).get("/api/events"),
      request(app).get("/api/events/mine"),
      request(app).get(`/api/events/${fakeId}`),
      request(app).post(`/api/events/${fakeId}/registrations`),
      request(app).post(`/api/events/${fakeId}/waitlist`),
      request(app).get("/api/registrations"),
      request(app).get(`/api/registrations/${fakeId}`),
      request(app).post(`/api/registrations/${fakeId}/cancel`),
      request(app).get(`/api/events/${fakeId}/registrations`),
      request(app).post(`/api/events/${fakeId}/registrations/${fakeId}/check-in`),
      request(app).get(`/api/events/${fakeId}/attendance`),
    ];

    const responses = await Promise.all(calls);
    for (const res of responses) {
      assertSafeError(res, 401, "UNAUTHENTICATED");
    }
  });

  it("REG-S3-02 / DEF-02 / NFR-07: maps Prisma pool/connection errors (P2024/P1001) to 503 SERVICE_UNAVAILABLE and sanitizes internal errors", async () => {
    const [p1] = await makeParticipants(1);
    const evRes = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({
        title: tag("DEF02-Event"),
        startsAt: new Date(Date.now() + 3 * DAY).toISOString(),
        capacity: 5,
      });
    expect(evRes.status).toBe(201);
    eventIds.push(evRes.body.id);

    // 1) Simulate P2024 connection pool exhaustion during transaction
    const poolErr = Object.assign(
      new Error('Timed out fetching a new connection from the connection pool. SELECT "id" FROM "Event" at /app/src/server/db/client.ts:7'),
      { code: "P2024", name: "PrismaClientKnownRequestError" },
    );
    vi.spyOn(db, "$transaction").mockRejectedValueOnce(poolErr);
    const res503 = await request(app)
      .post(`/api/events/${evRes.body.id}/registrations`)
      .set("Cookie", p1.cookie);
    assertSafeError(res503, 503, "SERVICE_UNAVAILABLE");

    // 2) Simulate P1001 database unreachable error
    const connErr = Object.assign(
      new Error("Can't reach database server at localhost:5433 (prisma client)"),
      { code: "P1001", name: "PrismaClientKnownRequestError" },
    );
    vi.spyOn(db, "$transaction").mockRejectedValueOnce(connErr);
    const resP1001 = await request(app)
      .post(`/api/events/${evRes.body.id}/registrations`)
      .set("Cookie", p1.cookie);
    assertSafeError(resP1001, 503, "SERVICE_UNAVAILABLE");

    // 3) Simulate unexpected generic Error with SQL / stack message -> sanitized 500 INTERNAL_ERROR (NFR-07)
    const internalErr = new Error('SELECT passwordHash FROM "User" failed at C:\\app\\src\\server\\index.ts:10');
    vi.spyOn(db, "$transaction").mockRejectedValueOnce(internalErr);
    const res500 = await request(app)
      .post(`/api/events/${evRes.body.id}/registrations`)
      .set("Cookie", p1.cookie);
    assertSafeError(res500, 500, "INTERNAL_ERROR");
    expect(res500.body.error.message).toBe("An unexpected error occurred.");

    // 4) Malformed JSON payload -> safe 400 INVALID_JSON without parser/stack leak
    const badJson = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{invalid-json");
    assertSafeError(badJson, 400, "INVALID_JSON");
  });

  it("REG-S3-03 / NFR-07: Sprint 3 endpoints emit uniform D-08 errors with zero leaks", async () => {
    const [p1] = await makeParticipants(1);
    const badUuid = await request(app).get("/api/events/not-a-uuid/attendance").set("Cookie", org1.cookie);
    assertSafeError(badUuid, 404, "NOT_FOUND");

    const forbidden = await request(app)
      .get("/api/events/00000000-0000-0000-0000-000000000001/attendance")
      .set("Cookie", p1.cookie);
    assertSafeError(forbidden, 403, "FORBIDDEN");

    const ev = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({
        title: tag("Privacy-Check"),
        startsAt: new Date(Date.now() + 2 * DAY).toISOString(),
        capacity: 5,
      });
    eventIds.push(ev.body.id);

    const otherOrg = await request(app)
      .get(`/api/events/${ev.body.id}/attendance`)
      .set("Cookie", org2.cookie);
    assertSafeError(otherOrg, 404, "NOT_FOUND");
  });

  it("REG-S3-04: Full Sprint 1-3 end-to-end lifecycle (F-01..F-12)", async () => {
    const [p1, p2, p3] = await makeParticipants(3);

    // F-02: Create draft with capacity 5, edit before publish (F-10), publish
    const createRes = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({
        title: tag("S3-Lifecycle"),
        startsAt: new Date(Date.now() + 4 * DAY).toISOString(),
        capacity: 5,
      });
    expect(createRes.status).toBe(201);
    const eventId = createRes.body.id;
    eventIds.push(eventId);

    const editRes = await request(app)
      .patch(`/api/events/${eventId}`)
      .set("Cookie", org1.cookie)
      .send({ registrationDeadline: new Date(Date.now() + 3 * DAY).toISOString() });
    expect(editRes.status).toBe(200);

    const pubRes = await request(app).post(`/api/events/${eventId}/publish`).set("Cookie", org1.cookie);
    expect(pubRes.status).toBe(200);

    // Adjust event to capacity 5, fill 5 spots? Use 2 seats? Wait: waitlist requires capacity >= 5 for floor(20%) >= 1!
    // Use capacity 2? No, keep capacity 5 and create 3 extra temp participants OR keep capacity 5 and test F-04/F-07/F-11/F-12:
    // Actually add 3 more participants so 5 CONFIRMED + 1 WAITLISTED -> 1 cancels -> waitlist promotes!
    const extras = await makeParticipants(3);
    const allConfirmed = [p1, p2, ...extras];
    const regIds: string[] = [];
    for (const p of allConfirmed) {
      const r = await request(app).post(`/api/events/${eventId}/registrations`).set("Cookie", p.cookie);
      expect(r.status).toBe(201);
      regIds.push(r.body.id);
    }

    // p3 joins waitlist (F-08)
    const wlRes = await request(app).post(`/api/events/${eventId}/waitlist`).set("Cookie", p3.cookie);
    expect(wlRes.status).toBe(201);
    expect(wlRes.body.status).toBe("WAITLISTED");

    // p1 cancels (F-07) -> p3 auto-promoted (F-08)
    const cancelRes = await request(app).post(`/api/registrations/${regIds[0]}/cancel`).set("Cookie", p1.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");

    const p3Reg = await request(app).get(`/api/registrations/${wlRes.body.id}`).set("Cookie", p3.cookie);
    expect(p3Reg.status).toBe(200);
    expect(p3Reg.body.status).toBe("CONFIRMED");

    // F-11: Check-in p2 and promoted p3 (2 out of 5 confirmed)
    const c1 = await request(app).post(`/api/events/${eventId}/registrations/${regIds[1]}/check-in`).set("Cookie", org1.cookie);
    expect(c1.status).toBe(200);
    expect(c1.body.checkedInAt).toBeTruthy();

    const c2 = await request(app).post(`/api/events/${eventId}/registrations/${wlRes.body.id}/check-in`).set("Cookie", org1.cookie);
    expect(c2.status).toBe(200);

    // Duplicate check-in -> 409 ALREADY_CHECKED_IN
    const dup = await request(app).post(`/api/events/${eventId}/registrations/${regIds[1]}/check-in`).set("Cookie", org1.cookie);
    assertSafeError(dup, 409, "ALREADY_CHECKED_IN");

    // F-12: Attendance Report reflects exact summary & attendees
    const rep = await request(app).get(`/api/events/${eventId}/attendance`).set("Cookie", org1.cookie);
    expect(rep.status).toBe(200);
    expect(rep.body.summary).toEqual({
      confirmedCount: 5,
      checkedInCount: 2,
      absentCount: 3,
      waitlistedCount: 0,
      cancelledCount: 1,
      attendanceRate: 40,
    });
    expect(rep.body.attendees).toHaveLength(5);
    const checkedInAttendees = rep.body.attendees.filter((a: any) => a.checkedInAt !== null);
    expect(checkedInAttendees).toHaveLength(2);
    expect(checkedInAttendees.map((a: any) => a.participant.email).sort()).toEqual(
      [p2.email, p3.email].sort(),
    );
    expect(rep.body.attendees.filter((a: any) => a.checkedInAt === null)).toHaveLength(3);
  });
});
