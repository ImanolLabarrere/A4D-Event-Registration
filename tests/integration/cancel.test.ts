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
let org1: { cookie: string; id: string };
let part1: { cookie: string; id: string };
let part2: { cookie: string; id: string };

beforeAll(async () => {
  const o1 = await loginAs("organizer1@example.test");
  const p1 = await loginAs("participant1@example.test");
  const p2 = await loginAs("participant2@example.test");
  org1 = { cookie: o1.cookie, id: o1.body.id };
  part1 = { cookie: p1.cookie, id: p1.body.id };
  part2 = { cookie: p2.cookie, id: p2.body.id };
});

afterAll(async () => {
  await prisma.registration.deleteMany({ where: { eventId: { in: eventIds } } });
  await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
  await prisma.$disconnect();
});

async function createPublishedEvent(capacity = 2, startsAt = new Date(Date.now() + 10 * DAY)) {
  const ev = await prisma.event.create({
    data: {
      title: tag("f07"),
      startsAt,
      capacity,
      status: "PUBLISHED",
      organizerId: org1.id,
    },
  });
  eventIds.push(ev.id);
  return ev;
}

describe("TEST-702..708 / F-07: Cancel registration", () => {
  it("TEST-702 / AC-701: participant cancels own CONFIRMED registration and releases spot", async () => {
    const ev = await createPublishedEvent(1);
    const regRes = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(regRes.status).toBe(201);
    const regId = regRes.body.id;

    // Capacity is 1 -> P2 blocked before cancel
    expect((await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part2.cookie)).status).toBe(409);

    const cancelRes = await request(app).post(`/api/registrations/${regId}/cancel`).set("Cookie", part1.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
    expect(cancelRes.body.promotedRegistrationId).toBeNull();
    expect(JSON.stringify(cancelRes.body)).not.toContain("email");
    expect(JSON.stringify(cancelRes.body)).not.toContain("userId");

    // Spot released -> P2 can now register!
    const p2Reg = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part2.cookie);
    expect(p2Reg.status).toBe(201);
  });

  it("TEST-703 / AC-702: participant cancels own WAITLISTED registration", async () => {
    const ev = await createPublishedEvent(5);
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "WAITLISTED" },
    });

    const cancelRes = await request(app).post(`/api/registrations/${reg.id}/cancel`).set("Cookie", part1.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
    expect(cancelRes.body.promotedRegistrationId).toBeNull();
  });

  it("TEST-704 / AC-703: rejects cancelling already CANCELLED registration with 409 ALREADY_CANCELLED", async () => {
    const ev = await createPublishedEvent(5);
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CANCELLED" },
    });

    const res = await request(app).post(`/api/registrations/${reg.id}/cancel`).set("Cookie", part1.cookie);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("ALREADY_CANCELLED");
  });

  it("TEST-705 / AC-704: rejects cancelling past event with 409 EVENT_IN_PAST", async () => {
    const ev = await createPublishedEvent(5, new Date(Date.now() - 2 * DAY));
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED" },
    });

    const res = await request(app).post(`/api/registrations/${reg.id}/cancel`).set("Cookie", part1.cookie);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_IN_PAST");
    expect((await prisma.registration.findUniqueOrThrow({ where: { id: reg.id } })).status).toBe("CONFIRMED");
  });

  it("TEST-706 / AC-705 (BR-03): prevents re-registration after cancellation", async () => {
    const ev = await createPublishedEvent(5);
    const regRes = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(regRes.status).toBe(201);

    expect((await request(app).post(`/api/registrations/${regRes.body.id}/cancel`).set("Cookie", part1.cookie)).status).toBe(200);

    const reReg = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(reReg.status).toBe(409);
    expect(reReg.body.error.code).toBe("ALREADY_REGISTERED");
    expect(await prisma.registration.count({ where: { eventId: ev.id, userId: part1.id } })).toBe(1);
  });

  it("TEST-707 / AC-706, AC-708: another participant or unknown/malformed id gets identical 404", async () => {
    const ev = await createPublishedEvent(5);
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part2.id, status: "CONFIRMED" },
    });

    const otherRes = await request(app).post(`/api/registrations/${reg.id}/cancel`).set("Cookie", part1.cookie);
    const unkRes = await request(app).post(`/api/registrations/${randomUUID()}/cancel`).set("Cookie", part1.cookie);
    const badRes = await request(app).post(`/api/registrations/not-a-uuid/cancel`).set("Cookie", part1.cookie);

    expect(otherRes.status).toBe(404);
    expect(unkRes.status).toBe(404);
    expect(badRes.status).toBe(404);
    expect(otherRes.body).toEqual(unkRes.body);
    expect((await prisma.registration.findUniqueOrThrow({ where: { id: reg.id } })).status).toBe("CONFIRMED");
  });

  it("TEST-708 / AC-707: organizer gets 403, anonymous gets 401", async () => {
    const ev = await createPublishedEvent(5);
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED" },
    });

    expect((await request(app).post(`/api/registrations/${reg.id}/cancel`).set("Cookie", org1.cookie)).status).toBe(403);
    expect((await request(app).post(`/api/registrations/${reg.id}/cancel`)).status).toBe(401);
  });
});
