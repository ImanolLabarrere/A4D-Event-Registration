import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import * as http from "http";
import { PrismaClient } from "@prisma/client";
import { app } from "../src/server/app";

const prisma = new PrismaClient();
const CLOUD_URL = "https://s1ef60410-4d7hbszvwq-as.a.run.app";

async function checkCloudRunPublic(): Promise<string[]> {
  const lines: string[] = [];
  lines.push(`=== Live Cloud Run Public & NFR-01 Checks (${CLOUD_URL}) ===`);
  lines.push(`Timestamp: ${new Date().toISOString()}`);

  const checks: { name: string; method: string; path: string; expected: number }[] = [
    { name: "Health probe", method: "GET", path: "/api/health", expected: 200 },
    { name: "Readiness / Cloud SQL probe", method: "GET", path: "/api/ready", expected: 200 },
    { name: "Landing HTML", method: "GET", path: "/", expected: 200 },
    { name: "Categories smoke API", method: "GET", path: "/api/categories", expected: 200 },
    { name: "NFR-01 Anonymous GET /api/events", method: "GET", path: "/api/events", expected: 401 },
    {
      name: "NFR-01 Anonymous POST /api/events/:id/waitlist (Sprint 2)",
      method: "POST",
      path: "/api/events/00000000-0000-0000-0000-000000000001/waitlist",
      expected: 401,
    },
    {
      name: "NFR-01 Anonymous POST /check-in (Sprint 3 F-11)",
      method: "POST",
      path: "/api/events/00000000-0000-0000-0000-000000000001/registrations/00000000-0000-0000-0000-000000000002/check-in",
      expected: 401,
    },
  ];

  for (const c of checks) {
    const res = await fetch(`${CLOUD_URL}${c.path}`, { method: c.method });
    const text = await res.text();
    const preview = text.startsWith("<!DOCTYPE") ? "<HTML 200 A4D Landing Page>" : text;
    if (res.status !== c.expected) {
      throw new Error(`Cloud Run check failed for ${c.name}: expected ${c.expected}, got ${res.status} (${preview})`);
    }
    lines.push(`PASS [${res.status}] ${c.method} ${c.path} -> ${preview}`);
  }
  return lines;
}

async function reqJson(base: string, method: string, p: string, token?: string, body?: unknown) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${base}${p}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, body: json };
}

async function login(base: string, email: string) {
  const r = await reqJson(base, "POST", "/api/auth/login", undefined, {
    email,
    password: process.env.SEED_PASSWORD,
  });
  if (r.status !== 200 || !r.body?.token) throw new Error(`Login failed for ${email}: ${r.status}`);
  return r.body.token as string;
}

async function runCandidateDemos(base: string): Promise<string[]> {
  const lines: string[] = [];
  const createdEventIds: string[] = [];
  const DAY = 24 * 3600 * 1000;
  const tag = `D2-${Date.now()}`;

  try {
    const org1Tok = await login(base, "organizer1@example.test");
    const org2Tok = await login(base, "organizer2@example.test");
    const p1Tok = await login(base, "participant1@example.test");
    const p2Tok = await login(base, "participant2@example.test");
    const p3Tok = await login(base, "participant3@example.test");

    // Demo 1: Sprint 1 Continuity Journey (F-01..F-06)
    lines.push("=== DEMO 1: Sprint 1 Continuity Journey (F-01..F-06) ===");
    const ev1 = await reqJson(base, "POST", "/api/events", org1Tok, {
      title: `${tag} Sprint1 Continuity`,
      startsAt: new Date(Date.now() + 10 * DAY).toISOString(),
      capacity: 2,
    });
    createdEventIds.push(ev1.body.id);
    lines.push(`1. POST /api/events (ORG-1) -> ${ev1.status} status=${ev1.body.status}`);
    const pub1 = await reqJson(base, "POST", `/api/events/${ev1.body.id}/publish`, org1Tok);
    lines.push(`2. POST /api/events/${ev1.body.id}/publish (ORG-1) -> ${pub1.status} status=${pub1.body.status}`);
    const browse1 = await reqJson(base, "GET", `/api/events/${ev1.body.id}`, p1Tok);
    lines.push(`3. GET /api/events/${ev1.body.id} (PART-1) -> ${browse1.status} remainingPlaces=${browse1.body.remainingPlaces}`);
    const reg1 = await reqJson(base, "POST", `/api/events/${ev1.body.id}/registrations`, p1Tok);
    lines.push(`4. POST /api/events/${ev1.body.id}/registrations (PART-1) -> ${reg1.status} status=${reg1.body.status}`);
    const my1 = await reqJson(base, "GET", `/api/registrations/${reg1.body.id}`, p1Tok);
    lines.push(`5. GET /api/registrations/${reg1.body.id} (PART-1) -> ${my1.status} eventTitle="${my1.body.eventTitle}"`);
    const orgView1 = await reqJson(base, "GET", `/api/events/${ev1.body.id}/registrations`, org1Tok);
    lines.push(`6. GET /api/events/${ev1.body.id}/registrations (ORG-1) -> ${orgView1.status} confirmedCount=${orgView1.body.confirmedCount} email=${orgView1.body.registrations[0].participant.email}`);

    // Demo 2: Sprint 2 Waitlist & FIFO Promotion + BR-03 (F-07 + F-08)
    lines.push("");
    lines.push("=== DEMO 2: Sprint 2 Cancel & 20% Waitlist FIFO Promotion (F-07 + F-08) ===");
    const ev2 = await reqJson(base, "POST", "/api/events", org1Tok, {
      title: `${tag} Waitlist Lab`,
      startsAt: new Date(Date.now() + 12 * DAY).toISOString(),
      capacity: 5,
    });
    createdEventIds.push(ev2.body.id);
    await reqJson(base, "POST", `/api/events/${ev2.body.id}/publish`, org1Tok);
    // Fill 4 spots via DB synthetic users? Keep clean: use capacity 5 -> fill 4 extra via Prisma or just test capacity 5 with 3 seeded + 2 temp
    // Wait: let's keep it pure HTTP using capacity 5 with 2 temp participants via Prisma? Even simpler: let's create 2 temp participants directly and delete in finally!
    const extraUsers = await Promise.all([
      prisma.user.create({ data: { email: `${tag}-u1@example.test`, passwordHash: "x", role: "PARTICIPANT" } }),
      prisma.user.create({ data: { email: `${tag}-u2@example.test`, passwordHash: "x", role: "PARTICIPANT" } }),
      prisma.user.create({ data: { email: `${tag}-u3@example.test`, passwordHash: "x", role: "PARTICIPANT" } }),
    ]);
    await prisma.registration.createMany({
      data: extraUsers.map((u) => ({ eventId: ev2.body.id, userId: u.id, status: "CONFIRMED" as const })),
    });
    const rP1 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations`, p1Tok);
    const rP2 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations`, p2Tok);
    const rP3 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations`, p3Tok);
    lines.push(`1. P1/P2 register (4th & 5th spots) -> ${rP1.status}/${rP2.status}; P3 normal reg when full -> ${rP3.status} ${rP3.body.error.code}`);
    const wlP3 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/waitlist`, p3Tok);
    lines.push(`2. POST /api/events/${ev2.body.id}/waitlist (P3) -> ${wlP3.status} status=${wlP3.body.status}`);
    const detailFull = await reqJson(base, "GET", `/api/events/${ev2.body.id}`, p3Tok);
    lines.push(`3. GET /api/events/${ev2.body.id} -> confirmedCount=${detailFull.body.confirmedCount} waitlistedCount=${detailFull.body.waitlistedCount} waitlistCapacity=${detailFull.body.waitlistCapacity} remainingWaitlistPlaces=${detailFull.body.remainingWaitlistPlaces}`);
    const cancelP1 = await reqJson(base, "POST", `/api/registrations/${rP1.body.id}/cancel`, p1Tok);
    lines.push(`4. POST /api/registrations/${rP1.body.id}/cancel (P1) -> ${cancelP1.status} status=${cancelP1.body.status} promotedRegistrationId=${cancelP1.body.promotedRegistrationId}`);
    const p3RegAfter = await reqJson(base, "GET", `/api/registrations/${wlP3.body.id}`, p3Tok);
    lines.push(`5. GET /api/registrations/${wlP3.body.id} (P3 after FIFO promotion) -> ${p3RegAfter.status} status=${p3RegAfter.body.status}`);
    const reRegP1 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations`, p1Tok);
    lines.push(`6. BR-03 P1 re-registers after cancel -> ${reRegP1.status} ${reRegP1.body.error.code}`);

    // Demo 3: Sprint 2 Edit (Q-01), Deadline (F-10) & Backend Protection
    lines.push("");
    lines.push("=== DEMO 3: Sprint 2 Edit (Q-01), Deadline (F-10) & Backend Protection ===");
    const capFail = await reqJson(base, "PATCH", `/api/events/${ev2.body.id}`, org1Tok, { capacity: 4 });
    lines.push(`1. Q-01 PATCH capacity=4 (< confirmed 5) (ORG-1) -> ${capFail.status} ${capFail.body.error.code}`);
    const partPatch = await reqJson(base, "PATCH", `/api/events/${ev2.body.id}`, p1Tok, { title: "Hack" });
    lines.push(`2. Role protection PATCH /api/events/:id (PART-1) -> ${partPatch.status} ${partPatch.body.error.code}`);
    const org2Patch = await reqJson(base, "PATCH", `/api/events/${ev2.body.id}`, org2Tok, { title: "Hijack" });
    lines.push(`3. Ownership protection PATCH /api/events/:id (ORG-2) -> ${org2Patch.status} ${org2Patch.body.error.code}`);
    const pastDl = new Date(Date.now() - 3600 * 1000).toISOString();
    const setDl = await reqJson(base, "PATCH", `/api/events/${ev1.body.id}`, org1Tok, { registrationDeadline: pastDl });
    lines.push(`4. PATCH registrationDeadline in past (ORG-1) -> ${setDl.status} registrationDeadline=${setDl.body.registrationDeadline}`);
    const regClosed = await reqJson(base, "POST", `/api/events/${ev1.body.id}/registrations`, p2Tok);
    lines.push(`5. POST /registrations after deadline (PART-2) -> ${regClosed.status} ${regClosed.body.error.code}`);

    // Demo 4: Sprint 3 Feature F-11 Check-in
    lines.push("");
    lines.push("=== DEMO 4: Sprint 3 Participant Check-in (F-11) ===");
    const ciOk = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations/${wlP3.body.id}/check-in`, org1Tok);
    lines.push(`1. POST .../check-in on promoted CONFIRMED P3 (ORG-1) -> ${ciOk.status} checkedInAt=${ciOk.body.checkedInAt} participant=${ciOk.body.participant.email}`);
    const ciDup = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations/${wlP3.body.id}/check-in`, org1Tok);
    lines.push(`2. Duplicate check-in (ORG-1) -> ${ciDup.status} ${ciDup.body.error.code}`);
    const ciCanc = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations/${rP1.body.id}/check-in`, org1Tok);
    lines.push(`3. Check-in CANCELLED P1 (ORG-1) -> ${ciCanc.status} ${ciCanc.body.error.code}`);
    const ciPart = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations/${rP2.body.id}/check-in`, p2Tok);
    lines.push(`4. Role protection check-in (PART-2) -> ${ciPart.status} ${ciPart.body.error.code}`);
    const ciOrg2 = await reqJson(base, "POST", `/api/events/${ev2.body.id}/registrations/${rP2.body.id}/check-in`, org2Tok);
    lines.push(`5. Ownership protection check-in (ORG-2) -> ${ciOrg2.status} ${ciOrg2.body.error.code}`);

    // Clean up extra users & demo events
    await prisma.registration.deleteMany({ where: { eventId: { in: createdEventIds } } });
    await prisma.event.deleteMany({ where: { id: { in: createdEventIds } } });
    await prisma.user.deleteMany({ where: { id: { in: extraUsers.map((u) => u.id) } } });
  } finally {
    await prisma.$disconnect();
  }

  return lines;
}

async function main() {
  const cloudLines = await checkCloudRunPublic();
  const cloudOut = path.resolve(__dirname, "../docs/evidence/live-cloudrun-checks.txt");
  fs.writeFileSync(cloudOut, cloudLines.join("\n") + "\n", "utf-8");
  console.log(cloudLines.join("\n"));

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const addr = server.address() as { port: number };
  const localBase = `http://127.0.0.1:${addr.port}`;
  try {
    const demoLines = await runCandidateDemos(localBase);
    const demoOut = path.resolve(__dirname, "../docs/evidence/deliverable2-demos.txt");
    fs.writeFileSync(demoOut, demoLines.join("\n") + "\n", "utf-8");
    console.log("\n" + demoLines.join("\n"));
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
