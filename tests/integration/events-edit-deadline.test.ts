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

const createdEventIds: string[] = [];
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
  await prisma.registration.deleteMany({ where: { eventId: { in: createdEventIds } } });
  await prisma.event.deleteMany({ where: { id: { in: createdEventIds } } });
  await prisma.$disconnect();
});

describe("TEST-902..906 / F-09: Edit event", () => {
  it("TEST-902 / AC-901: owner edits title, startsAt and capacity", async () => {
    const ev = await prisma.event.create({
      data: {
        title: tag("orig"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 10,
        status: "DRAFT",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(ev.id);

    const newTitle = tag("edited");
    const newStartsAt = new Date(Date.now() + 20 * DAY).toISOString();
    const res = await request(app)
      .patch(`/api/events/${ev.id}`)
      .set("Cookie", org1.cookie)
      .send({ title: newTitle, startsAt: newStartsAt, capacity: 25 });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe(newTitle);
    expect(res.body.capacity).toBe(25);
    const row = await prisma.event.findUniqueOrThrow({ where: { id: ev.id } });
    expect(row.title).toBe(newTitle);
    expect(row.capacity).toBe(25);
  });

  it("TEST-903 / AC-902, AC-903 (Q-01): accepts capacity == confirmedCount, rejects capacity < confirmedCount", async () => {
    const ev = await prisma.event.create({
      data: {
        title: tag("q01"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 5,
        status: "PUBLISHED",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(ev.id);

    await prisma.registration.createMany({
      data: [part1.id, part2Id, part3Id].map((userId) => ({
        eventId: ev.id,
        userId,
        status: "CONFIRMED" as const,
      })),
    });

    const okRes = await request(app)
      .patch(`/api/events/${ev.id}`)
      .set("Cookie", org1.cookie)
      .send({ capacity: 3 });
    expect(okRes.status).toBe(200);
    expect(okRes.body.capacity).toBe(3);

    const failRes = await request(app)
      .patch(`/api/events/${ev.id}`)
      .set("Cookie", org1.cookie)
      .send({ capacity: 2 });
    expect(failRes.status).toBe(409);
    expect(failRes.body.error.code).toBe("CAPACITY_BELOW_CONFIRMED");
    expect((await prisma.event.findUniqueOrThrow({ where: { id: ev.id } })).capacity).toBe(3);
  });

  it("TEST-904 / AC-904: rejects moving PUBLISHED event into past; allows on DRAFT", async () => {
    const pub = await prisma.event.create({
      data: {
        title: tag("pub"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 5,
        status: "PUBLISHED",
        organizerId: org1.id,
      },
    });
    const draft = await prisma.event.create({
      data: {
        title: tag("drf"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 5,
        status: "DRAFT",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(pub.id, draft.id);

    const pastDate = new Date(Date.now() - 2 * DAY).toISOString();
    const resPub = await request(app).patch(`/api/events/${pub.id}`).set("Cookie", org1.cookie).send({ startsAt: pastDate });
    expect(resPub.status).toBe(409);
    expect(resPub.body.error.code).toBe("EVENT_IN_PAST");

    const resDraft = await request(app).patch(`/api/events/${draft.id}`).set("Cookie", org1.cookie).send({ startsAt: pastDate });
    expect(resDraft.status).toBe(200);
  });

  it("TEST-905 / AC-906: other organizer or unknown/malformed id returns 404", async () => {
    const ev = await prisma.event.create({
      data: {
        title: tag("own"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 5,
        status: "DRAFT",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(ev.id);

    const r1 = await request(app).patch(`/api/events/${ev.id}`).set("Cookie", org2.cookie).send({ title: "Hijack" });
    const r2 = await request(app).patch(`/api/events/${randomUUID()}`).set("Cookie", org1.cookie).send({ title: "None" });
    const r3 = await request(app).patch(`/api/events/not-a-uuid`).set("Cookie", org1.cookie).send({ title: "Bad" });
    expect(r1.status).toBe(404);
    expect(r2.status).toBe(404);
    expect(r3.status).toBe(404);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: ev.id } })).title).toBe(ev.title);
  });

  it("TEST-906 / AC-907, AC-908: participant 403, anonymous 401, ignores server-owned status/organizerId", async () => {
    const ev = await prisma.event.create({
      data: {
        title: tag("perm"),
        startsAt: new Date(Date.now() + 10 * DAY),
        capacity: 5,
        status: "DRAFT",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(ev.id);

    expect((await request(app).patch(`/api/events/${ev.id}`).set("Cookie", part1.cookie).send({ title: "X" })).status).toBe(403);
    expect((await request(app).patch(`/api/events/${ev.id}`).send({ title: "X" })).status).toBe(401);

    const res = await request(app)
      .patch(`/api/events/${ev.id}`)
      .set("Cookie", org1.cookie)
      .send({ title: tag("safe"), status: "PUBLISHED", organizerId: org2.id });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("DRAFT");
    expect(res.body.organizerId).toBe(org1.id);
  });
});

describe("TEST-1002..1006 / F-10: Registration deadline", () => {
  it("TEST-1002 / AC-1001, AC-1002: creates event with valid deadline, rejects deadline > startsAt", async () => {
    const startsAt = new Date(Date.now() + 20 * DAY).toISOString();
    const validDeadline = new Date(Date.now() + 10 * DAY).toISOString();
    const invalidDeadline = new Date(Date.now() + 25 * DAY).toISOString();

    const ok = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({ title: tag("dl-ok"), startsAt, capacity: 10, registrationDeadline: validDeadline });
    expect(ok.status).toBe(201);
    createdEventIds.push(ok.body.id);
    expect(ok.body.registrationDeadline).toBeTruthy();

    const bad = await request(app)
      .post("/api/events")
      .set("Cookie", org1.cookie)
      .send({ title: tag("dl-bad"), startsAt, capacity: 10, registrationDeadline: invalidDeadline });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("TEST-1003 & TEST-1004 / AC-1003, AC-1004: allows before deadline, rejects 409 REGISTRATION_CLOSED after", async () => {
    const openEv = await prisma.event.create({
      data: {
        title: tag("dl-open"),
        startsAt: new Date(Date.now() + 10 * DAY),
        registrationDeadline: new Date(Date.now() + 5 * DAY),
        capacity: 5,
        status: "PUBLISHED",
        organizerId: org1.id,
      },
    });
    const closedEv = await prisma.event.create({
      data: {
        title: tag("dl-closed"),
        startsAt: new Date(Date.now() + 10 * DAY),
        registrationDeadline: new Date(Date.now() - 3600 * 1000),
        capacity: 5,
        status: "PUBLISHED",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(openEv.id, closedEv.id);

    const okReg = await request(app).post(`/api/events/${openEv.id}/registrations`).set("Cookie", part1.cookie);
    expect(okReg.status).toBe(201);

    const closedReg = await request(app).post(`/api/events/${closedEv.id}/registrations`).set("Cookie", part1.cookie);
    expect(closedReg.status).toBe(409);
    expect(closedReg.body.error.code).toBe("REGISTRATION_CLOSED");
  });

  it("TEST-1005 & TEST-1006 / AC-1005, AC-1007: organizer clears deadline then registration succeeds", async () => {
    const ev = await prisma.event.create({
      data: {
        title: tag("dl-clear"),
        startsAt: new Date(Date.now() + 10 * DAY),
        registrationDeadline: new Date(Date.now() - 3600 * 1000),
        capacity: 5,
        status: "PUBLISHED",
        organizerId: org1.id,
      },
    });
    createdEventIds.push(ev.id);

    expect((await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie)).status).toBe(409);

    const orgRegs = await request(app).get(`/api/events/${ev.id}/registrations`).set("Cookie", org1.cookie);
    expect(orgRegs.status).toBe(200);

    const patchRes = await request(app)
      .patch(`/api/events/${ev.id}`)
      .set("Cookie", org1.cookie)
      .send({ registrationDeadline: null });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.registrationDeadline).toBeNull();

    const regAfter = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(regAfter.status).toBe(201);
  });
});
