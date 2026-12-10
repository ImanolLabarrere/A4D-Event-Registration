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
let org2: { cookie: string; id: string };

async function makeParticipants(n: number) {
  const created: { id: string; email: string; cookie: string }[] = [];
  for (let i = 0; i < n; i++) {
    const email = `${tag(`regp${i}`)}@example.test`;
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
  expect(raw).not.toContain("at /");
}

beforeAll(async () => {
  passwordHash = await argon2.hash(process.env.SEED_PASSWORD!);
  const o1 = await loginAs("organizer1@example.test");
  const o2 = await loginAs("organizer2@example.test");
  org1 = { cookie: o1.cookie, id: o1.body.id };
  org2 = { cookie: o2.cookie, id: o2.body.id };
});

afterAll(async () => {
  await prisma.registration.deleteMany({
    where: { OR: [{ eventId: { in: eventIds } }, { userId: { in: userIds } }] },
  });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.session.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

describe("Cross-feature regression: Sprint 1 (F-01..F-06), Sprint 2 (F-07..F-10), Sprint 3 (F-11)", () => {
  it("REG-01 / NFR-01: every protected Sprint 1, 2, and 3 endpoint rejects anonymous requests with 401 and zero data leak", async () => {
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
    ];

    const responses = await Promise.all(calls);
    for (const res of responses) {
      assertSafeError(res, 401, "UNAUTHENTICATED");
    }
  });

  it("REG-02 / NFR-07 / R-04: Sprint 2 and Sprint 3 endpoints emit uniform D-08 errors with zero sensitive leaks", async () => {
    const [p1] = await makeParticipants(1);
    const ev = await prisma.event.create({
      data: {
        title: tag("reg-err"),
        startsAt: new Date(Date.now() + 5 * DAY),
        capacity: 5,
        status: "DRAFT",
        organizerId: org1.id,
      },
    });
    eventIds.push(ev.id);

    const badPatch = await request(app).patch(`/api/events/${ev.id}`).set("Cookie", org1.cookie).send({});
    assertSafeError(badPatch, 400, "VALIDATION_ERROR");

    const nonOwnerPatch = await request(app).patch(`/api/events/${ev.id}`).set("Cookie", org2.cookie).send({ title: "hijack" });
    assertSafeError(nonOwnerPatch, 404, "NOT_FOUND");

    const partWaitlistDraft = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", p1!.cookie);
    assertSafeError(partWaitlistDraft, 404, "NOT_FOUND");

    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: p1!.id, status: "CONFIRMED" },
    });
    const checkInDraft = await request(app)
      .post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", org1.cookie);
    assertSafeError(checkInDraft, 409, "EVENT_NOT_PUBLISHED");

    const orgCancelForbidden = await request(app)
      .post(`/api/registrations/${reg.id}/cancel`)
      .set("Cookie", org1.cookie);
    assertSafeError(orgCancelForbidden, 403, "FORBIDDEN");
  });

  it("REG-03 / Cross-feature lifecycle: F-02 + F-03 + F-04 + F-07 + F-08 + F-09 + F-10 + F-11", async () => {
    const parts = await makeParticipants(6);

    // 1. Organizer creates & publishes event with capacity 5 and future deadline (F-02, F-10)
    const startsAt = new Date(Date.now() + 10 * DAY).toISOString();
    const deadline = new Date(Date.now() + 5 * DAY).toISOString();
    const createRes = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({ title: tag("cross-life"), startsAt, capacity: 5, registrationDeadline: deadline });
    expect(createRes.status).toBe(201);
    const evId = createRes.body.id as string;
    eventIds.push(evId);

    const pubRes = await request(app).post(`/api/events/${evId}/publish`).set("Cookie", org1.cookie);
    expect(pubRes.status).toBe(200);

    // 2. 5 participants fill capacity (F-04); 6th joins waitlist (F-08, cap = floor(5*0.2) = 1)
    const regIds: string[] = [];
    for (let i = 0; i < 5; i++) {
      const r = await request(app).post(`/api/events/${evId}/registrations`).set("Cookie", parts[i]!.cookie);
      expect(r.status).toBe(201);
      regIds.push(r.body.id);
    }
    const wlRes = await request(app).post(`/api/events/${evId}/waitlist`).set("Cookie", parts[5]!.cookie);
    expect(wlRes.status).toBe(201);
    expect(wlRes.body.status).toBe("WAITLISTED");
    const wlRegId = wlRes.body.id as string;

    // 3. F-03 reflects 0 remaining places and 0 remaining waitlist places
    const browseRes = await request(app).get(`/api/events/${evId}`).set("Cookie", parts[0]!.cookie);
    expect(browseRes.status).toBe(200);
    expect(browseRes.body.confirmedCount).toBe(5);
    expect(browseRes.body.remainingPlaces).toBe(0);
    expect(browseRes.body.waitlistedCount).toBe(1);
    expect(browseRes.body.waitlistCapacity).toBe(1);
    expect(browseRes.body.remainingWaitlistPlaces).toBe(0);

    // 4. Q-01 / F-09: reducing capacity below 5 rejected; equal to 5 allowed
    const capFail = await request(app).patch(`/api/events/${evId}`).set("Cookie", org1.cookie).send({ capacity: 4 });
    assertSafeError(capFail, 409, "CAPACITY_BELOW_CONFIRMED");
    const capExact = await request(app).patch(`/api/events/${evId}`).set("Cookie", org1.cookie).send({ capacity: 5 });
    expect(capExact.status).toBe(200);

    // 5. F-11: checking in WAITLISTED participant rejected with 409 NOT_CONFIRMED
    const checkWl = await request(app)
      .post(`/api/events/${evId}/registrations/${wlRegId}/check-in`)
      .set("Cookie", org1.cookie);
    assertSafeError(checkWl, 409, "NOT_CONFIRMED");

    // 6. F-07 + F-08: P0 cancels -> P5 promoted atomically to CONFIRMED
    const cancelRes = await request(app).post(`/api/registrations/${regIds[0]}/cancel`).set("Cookie", parts[0]!.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
    expect(cancelRes.body.promotedRegistrationId).toBe(wlRegId);

    // 7. F-11: checking in CANCELLED P0 rejected; checking in promoted P5 succeeds
    const checkCanc = await request(app)
      .post(`/api/events/${evId}/registrations/${regIds[0]}/check-in`)
      .set("Cookie", org1.cookie);
    assertSafeError(checkCanc, 409, "NOT_CONFIRMED");

    const checkPromoted = await request(app)
      .post(`/api/events/${evId}/registrations/${wlRegId}/check-in`)
      .set("Cookie", org1.cookie);
    expect(checkPromoted.status).toBe(200);
    expect(checkPromoted.body.status).toBe("CONFIRMED");
    expect(checkPromoted.body.checkedInAt).not.toBeNull();
    expect(checkPromoted.body.participant.email).toBe(parts[5]!.email);

    // 8. BR-03: cancelled P0 cannot re-register
    const reReg = await request(app).post(`/api/events/${evId}/registrations`).set("Cookie", parts[0]!.cookie);
    assertSafeError(reReg, 409, "ALREADY_REGISTERED");

    // 9. F-10 / D-15: organizer expires registrationDeadline -> new ops blocked, organizer check-in still works
    const pastDeadline = new Date(Date.now() - 3600 * 1000).toISOString();
    const closeRes = await request(app)
      .patch(`/api/events/${evId}`)
      .set("Cookie", org1.cookie)
      .send({ registrationDeadline: pastDeadline });
    expect(closeRes.status).toBe(200);

    const extra = await makeParticipants(1);
    const closedReg = await request(app).post(`/api/events/${evId}/registrations`).set("Cookie", extra[0]!.cookie);
    assertSafeError(closedReg, 409, "REGISTRATION_CLOSED");

    const checkRemaining = await request(app)
      .post(`/api/events/${evId}/registrations/${regIds[1]}/check-in`)
      .set("Cookie", org1.cookie);
    expect(checkRemaining.status).toBe(200);
    expect(checkRemaining.body.checkedInAt).not.toBeNull();

    // 10. F-06: organizer view reflects 5 confirmed, 0 waitlisted
    const orgView = await request(app).get(`/api/events/${evId}/registrations`).set("Cookie", org1.cookie);
    expect(orgView.status).toBe(200);
    expect(orgView.body.confirmedCount).toBe(5);
    expect(orgView.body.waitlistedCount).toBe(0);
  });
});
