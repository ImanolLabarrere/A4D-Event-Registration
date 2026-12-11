import { test, expect } from "@playwright/test";

const SEED_PASSWORD = process.env.SEED_PASSWORD || "demo_seed_2026";

test.describe("E2E User Journeys (Deliverable 1 / Sprint 1)", () => {
  test("TEST-114 / E2E-01: Authentication journey (login, /me check, logout, session rejection)", async ({
    request,
  }) => {
    // 1. Unauthenticated request to /me is rejected
    const unauthMe = await request.get("/api/auth/me");
    expect(unauthMe.status()).toBe(401);
    const unauthBody = await unauthMe.json();
    expect(unauthBody.error.code).toBe("UNAUTHENTICATED");

    // 2. Successful login with seeded organizer
    const loginRes = await request.post("/api/auth/login", {
      data: {
        email: "organizer1@example.test",
        password: SEED_PASSWORD,
      },
    });
    expect(loginRes.status()).toBe(200);
    const user = await loginRes.json();
    expect(user.email).toBe("organizer1@example.test");
    expect(user.role).toBe("ORGANIZER");

    // 3. Authenticated call to /me returns current user identity
    const authMe = await request.get("/api/auth/me");
    expect(authMe.status()).toBe(200);
    const meBody = await authMe.json();
    expect(meBody.id).toBe(user.id);
    expect(meBody.email).toBe("organizer1@example.test");
    expect(meBody.role).toBe("ORGANIZER");

    // 4. Logout invalidates the session
    const logoutRes = await request.post("/api/auth/logout");
    expect(logoutRes.status()).toBe(204);

    // 5. Subsequent request to /me is now rejected (401)
    const afterLogoutMe = await request.get("/api/auth/me");
    expect(afterLogoutMe.status()).toBe(401);
  });

  test("E2E-02: Complete lifecycle (Organizer creates & publishes event, Participant registers and views it)", async ({
    request,
  }) => {
    // --- Step A: Organizer creates & publishes an event ---
    const orgLogin = await request.post("/api/auth/login", {
      data: {
        email: "organizer2@example.test",
        password: SEED_PASSWORD,
      },
    });
    expect(orgLogin.status()).toBe(200);

    const startsAt = new Date(Date.now() + 15 * 86400000).toISOString();
    const createRes = await request.post("/api/events", {
      data: {
        title: "E2E Grand Hackathon",
        startsAt,
        capacity: 2,
      },
    });
    expect(createRes.status()).toBe(201);
    const createdEvent = await createRes.json();
    expect(createdEvent.status).toBe("DRAFT");
    expect(createdEvent.title).toBe("E2E Grand Hackathon");

    // Publish event
    const publishRes = await request.post(`/api/events/${createdEvent.id}/publish`);
    expect(publishRes.status()).toBe(200);
    const publishedEvent = await publishRes.json();
    expect(publishedEvent.status).toBe("PUBLISHED");

    // Organizer logs out
    await request.post("/api/auth/logout");

    // --- Step B: Participant discovers event, registers, and views registration ---
    const partLogin = await request.post("/api/auth/login", {
      data: {
        email: "participant1@example.test",
        password: SEED_PASSWORD,
      },
    });
    expect(partLogin.status()).toBe(200);

    // List events: the published event appears
    const listRes = await request.get("/api/events");
    expect(listRes.status()).toBe(200);
    const events = await listRes.json();
    const target = events.find((e: any) => e.id === createdEvent.id);
    expect(target).toBeDefined();
    expect(target.remainingPlaces).toBe(2);

    // Participant registers (F-04)
    const regRes = await request.post(`/api/events/${createdEvent.id}/registrations`);
    expect(regRes.status()).toBe(201);
    const regData = await regRes.json();
    expect(regData.status).toBe("CONFIRMED");
    expect(regData.eventId).toBe(createdEvent.id);

    // Verify duplicate registration is rejected with 409
    const dupRes = await request.post(`/api/events/${createdEvent.id}/registrations`);
    expect(dupRes.status()).toBe(409);
    const dupBody = await dupRes.json();
    expect(dupBody.error.code).toBe("ALREADY_REGISTERED");

    // Participant views "My registrations" (F-05)
    const myRegsRes = await request.get("/api/registrations");
    expect(myRegsRes.status()).toBe(200);
    const myRegs = await myRegsRes.json();
    const myTarget = myRegs.find((r: any) => r.id === regData.id);
    expect(myTarget).toBeDefined();
    expect(myTarget.eventTitle).toBe("E2E Grand Hackathon");

    // Participant checks detail of their registration
    const detailRes = await request.get(`/api/registrations/${regData.id}`);
    expect(detailRes.status()).toBe(200);
    const detailData = await detailRes.json();
    expect(detailData.id).toBe(regData.id);
    expect(detailData.eventTitle).toBe("E2E Grand Hackathon");

    // Participant logs out
    await request.post("/api/auth/logout");

    // --- Step C: Organizer views registration list for the event (F-06 / TEST-610) ---
    await request.post("/api/auth/login", {
      data: {
        email: "organizer2@example.test",
        password: SEED_PASSWORD,
      },
    });

    const eventRegsRes = await request.get(`/api/events/${createdEvent.id}/registrations`);
    expect(eventRegsRes.status()).toBe(200);
    const eventRegs = await eventRegsRes.json();
    expect(eventRegs.confirmedCount).toBe(1);
    expect(eventRegs.registrations[0].participant.email).toBe("participant1@example.test");
  });

  test("E2E-03: Security & Role boundary enforcement", async ({ request }) => {
    // 1. Participant tries to create an event -> 403 FORBIDDEN
    await request.post("/api/auth/login", {
      data: {
        email: "participant2@example.test",
        password: SEED_PASSWORD,
      },
    });

    const forbiddenCreate = await request.post("/api/events", {
      data: {
        title: "Malicious Event",
        startsAt: new Date(Date.now() + 10 * 86400000).toISOString(),
        capacity: 10,
      },
    });
    expect(forbiddenCreate.status()).toBe(403);
    const createErr = await forbiddenCreate.json();
    expect(createErr.error.code).toBe("FORBIDDEN");

    // 2. Participant tries to list organizer's own events (/mine) -> 403
    const forbiddenMine = await request.get("/api/events/mine");
    expect(forbiddenMine.status()).toBe(403);

    // Logout
    await request.post("/api/auth/logout");

    // 3. Organizer tries to access participant's "My registrations" -> 403
    await request.post("/api/auth/login", {
      data: {
        email: "organizer1@example.test",
        password: SEED_PASSWORD,
      },
    });

    const forbiddenMyRegs = await request.get("/api/registrations");
    expect(forbiddenMyRegs.status()).toBe(403);
    const regErr = await forbiddenMyRegs.json();
    expect(regErr.error.code).toBe("FORBIDDEN");
  });

  test("E2E-04: Sprint 2 & Sprint 3 integrated workflow (F-09 edit, F-10 deadline, F-07 cancel, F-11 check-in)", async ({
    request,
  }) => {
    // Organizer 1 creates and publishes an event with capacity 2
    await request.post("/api/auth/login", {
      data: { email: "organizer1@example.test", password: SEED_PASSWORD },
    });

    const startsAt = new Date(Date.now() + 20 * 86400000).toISOString();
    const futureDeadline = new Date(Date.now() + 10 * 86400000).toISOString();
    const createRes = await request.post("/api/events", {
      data: {
        title: "E2E Sprint 2-3 Workshop",
        startsAt,
        capacity: 2,
        registrationDeadline: futureDeadline,
      },
    });
    expect(createRes.status()).toBe(201);
    const ev = await createRes.json();

    expect((await request.post(`/api/events/${ev.id}/publish`)).status()).toBe(200);

    // Edit title via F-09
    const patchRes = await request.patch(`/api/events/${ev.id}`, {
      data: { title: "E2E Sprint 2-3 Workshop Updated" },
    });
    expect(patchRes.status()).toBe(200);
    expect((await patchRes.json()).title).toBe("E2E Sprint 2-3 Workshop Updated");
    await request.post("/api/auth/logout");

    // Participant 1 and Participant 2 register (F-04)
    await request.post("/api/auth/login", {
      data: { email: "participant1@example.test", password: SEED_PASSWORD },
    });
    const r1 = await (await request.post(`/api/events/${ev.id}/registrations`)).json();
    await request.post("/api/auth/logout");

    await request.post("/api/auth/login", {
      data: { email: "participant2@example.test", password: SEED_PASSWORD },
    });
    const r2 = await (await request.post(`/api/events/${ev.id}/registrations`)).json();
    await request.post("/api/auth/logout");

    // Participant 1 cancels (F-07), releasing a spot, and cannot re-register (BR-03)
    await request.post("/api/auth/login", {
      data: { email: "participant1@example.test", password: SEED_PASSWORD },
    });
    const cancelRes = await request.post(`/api/registrations/${r1.id}/cancel`);
    expect(cancelRes.status()).toBe(200);
    expect((await cancelRes.json()).status).toBe("CANCELLED");
    expect((await request.post(`/api/events/${ev.id}/registrations`)).status()).toBe(409);
    await request.post("/api/auth/logout");

    // Organizer checks in Participant 2 (F-11) and rejects duplicate check-in
    await request.post("/api/auth/login", {
      data: { email: "organizer1@example.test", password: SEED_PASSWORD },
    });
    const ci1 = await request.post(`/api/events/${ev.id}/registrations/${r2.id}/check-in`);
    expect(ci1.status()).toBe(200);
    const ciBody = await ci1.json();
    expect(ciBody.status).toBe("CONFIRMED");
    expect(ciBody.checkedInAt).toBeTruthy();

    const ciDup = await request.post(`/api/events/${ev.id}/registrations/${r2.id}/check-in`);
    expect(ciDup.status()).toBe(409);
    expect((await ciDup.json()).error.code).toBe("ALREADY_CHECKED_IN");

    // Organizer closes deadline (F-10), Participant 3 is rejected with 409 REGISTRATION_CLOSED
    const pastDeadline = new Date(Date.now() - 3600000).toISOString();
    expect((await request.patch(`/api/events/${ev.id}`, { data: { registrationDeadline: pastDeadline } })).status()).toBe(200);
    await request.post("/api/auth/logout");

    await request.post("/api/auth/login", {
      data: { email: "participant3@example.test", password: SEED_PASSWORD },
    });
    const closedReg = await request.post(`/api/events/${ev.id}/registrations`);
    expect(closedReg.status()).toBe(409);
    expect((await closedReg.json()).error.code).toBe("REGISTRATION_CLOSED");
  });

  test("E2E-05: Browser Web UI end-to-end journey across Sprint 1-3 (DEF-01)", async ({ page }) => {
    const title = `UI Browser Workshop ${Date.now()}`;
    const updatedTitle = `${title} Edited`;
    const future = new Date(Date.now() + 15 * 86400000);
    const pad = (n: number) => String(n).padStart(2, "0");
    const startsLocal = `${future.getFullYear()}-${pad(future.getMonth() + 1)}-${pad(future.getDate())}T${pad(future.getHours())}:${pad(future.getMinutes())}`;

    // 1. Open web portal and sign in as Organizer
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "A4D Event Registration API" })).toBeVisible();
    await page.getByTestId("login-email").fill("organizer1@example.test");
    await page.getByTestId("login-password").fill(SEED_PASSWORD);
    await page.getByTestId("login-submit").click();
    await expect(page.getByTestId("organizer-view")).toBeVisible();

    // 2. Create draft event, publish, and edit title
    await page.getByTestId("create-title").fill(title);
    await page.getByTestId("create-starts").fill(startsLocal);
    await page.getByTestId("create-capacity").fill("5");
    await page.getByTestId("create-submit").click();

    const createdCard = page.locator('[data-testid^="org-event-"]', { hasText: title }).first();
    await expect(createdCard).toBeVisible();
    await createdCard.getByRole("button", { name: "Publish" }).click();
    await expect(createdCard).toContainText("PUBLISHED");

    await createdCard.getByRole("button", { name: "Edit" }).click();
    await expect(page.getByTestId("edit-panel")).toBeVisible();
    await page.getByTestId("edit-title").fill(updatedTitle);
    await page.getByTestId("edit-submit").click();
    const updatedCard = page.locator('[data-testid^="org-event-"]', { hasText: updatedTitle }).first();
    await expect(updatedCard).toBeVisible();

    // 3. Logout -> Participant 1 registers and cancels
    await page.getByTestId("logout-btn").click();
    await expect(page.getByTestId("login-view")).toBeVisible();
    await page.getByTestId("login-email").fill("participant1@example.test");
    await page.getByTestId("login-password").fill(SEED_PASSWORD);
    await page.getByTestId("login-submit").click();
    await expect(page.getByTestId("participant-view")).toBeVisible();

    await page.getByTestId("search-input").fill(updatedTitle);
    await page.getByTestId("search-submit").click();
    const pEventCard = page.locator('[data-testid^="event-card-"]', { hasText: updatedTitle }).first();
    await expect(pEventCard).toBeVisible();
    await pEventCard.getByRole("button", { name: "Register" }).click();

    const p1Row = page.locator('[data-testid^="my-reg-"]', { hasText: updatedTitle }).first();
    await expect(p1Row).toContainText("CONFIRMED");
    await p1Row.getByRole("button", { name: "Cancel" }).click();
    await expect(p1Row).toContainText("CANCELLED");

    // 4. Logout -> Participant 2 registers
    await page.getByTestId("logout-btn").click();
    await page.getByTestId("login-email").fill("participant2@example.test");
    await page.getByTestId("login-password").fill(SEED_PASSWORD);
    await page.getByTestId("login-submit").click();
    await page.getByTestId("search-input").fill(updatedTitle);
    await page.getByTestId("search-submit").click();
    const p2Card = page.locator('[data-testid^="event-card-"]', { hasText: updatedTitle }).first();
    await p2Card.getByRole("button", { name: "Register" }).click();
    await expect(page.locator('[data-testid^="my-reg-"]', { hasText: updatedTitle }).first()).toContainText("CONFIRMED");

    // 5. Logout -> Organizer opens Registrations & Report, checks in Participant 2, verifies F-12 KPIs
    await page.getByTestId("logout-btn").click();
    await page.getByTestId("login-email").fill("organizer1@example.test");
    await page.getByTestId("login-password").fill(SEED_PASSWORD);
    await page.getByTestId("login-submit").click();
    const orgCardFinal = page.locator('[data-testid^="org-event-"]', { hasText: updatedTitle }).first();
    await orgCardFinal.getByRole("button", { name: /Registrations & Report/i }).click();

    await expect(page.getByTestId("manage-panel")).toBeVisible();
    const p2Row = page.locator('[data-testid^="org-reg-"]', { hasText: "participant2@example.test" }).first();
    await p2Row.getByRole("button", { name: "Check In" }).click();
    await expect(p2Row).toContainText("Checked in");

    await expect(page.getByTestId("kpi-confirmed")).toHaveText("1");
    await expect(page.getByTestId("kpi-checked-in")).toHaveText("1");
    await expect(page.getByTestId("kpi-cancelled")).toHaveText("1");
    await expect(page.getByTestId("kpi-rate")).toHaveText("100%");
  });
});

