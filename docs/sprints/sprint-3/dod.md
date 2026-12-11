# Product Definition of Done — Sprint 3 / Final Delivery (v3.0)

A Sprint 3 feature or hardening item is complete only when all criteria below are satisfied with verifiable evidence:

1. **Full Scope Complete (`F-01`..`F-12`):** Every planned functional requirement (`FR-01`..`FR-12`), business rule (`BR-01`..`BR-09`), decision (`D-01`..`D-18`, `Q-01`), and non-functional requirement (`NFR-01`..`NFR-07`) is implemented and traced in `docs/traceability.md` (`v3.0`) with zero `PLANNED` features remaining.
2. **TDD Evidence:** Genuine intended-behavior **RED** and post-implementation **GREEN** outputs are saved under `docs/evidence/` (`F-11-*`, `F-12-*`, `DEF-02-*`).
3. **Interactive Web Frontend (`DEF-01` Resolved):** Browser UI at `GET /` exposes all Participant (`F-03`, `F-04`, `F-05`, `F-07`, `F-08`) and Organizer (`F-02`, `F-06`, `F-09`, `F-10`, `F-11`, `F-12`) workflows without leaking secrets or relying on client-supplied identity, verified via Playwright browser automation (`tests/e2e/journey.spec.ts` `E2E-05`).
4. **Resilience & Error Privacy (`DEF-02` & `NFR-07` Resolved):** Prisma connection/pool timeouts (`P2024`, `P1001`, etc.) map cleanly to `503 SERVICE_UNAVAILABLE`; unhandled internal errors return `500 INTERNAL_ERROR` with zero SQL, Prisma, or stack-trace leaks (`tests/integration/regression-sprint3.test.ts` `REG-S3-01..04`).
5. **Security & Authorization (`NFR-01`, `NFR-02`, `NFR-05`, `NFR-06`):** All 15 protected endpoints enforce authentication/role/ownership server-side (`401`/`403`/`404`), passwords are `$argon2id$` only, and zero `.env` or credential secrets are committed to Git.
6. **Zero Regression:** Full Vitest unit + integration suite (`24/24` files, `161/161` tests) and Playwright E2E suite (`5/5` tests) pass without disabling or weakening any Sprint 1–2 test.
7. **Peer Review & Cloud Run Release:** Stacked feature PRs (`#89`–`#92`) targeting `staging` are peer-reviewed and merged by `@hoshiiiix`, followed by `staging -> main` release, live Cloud Run deployment (`s1ef60410`), persistence verification (`NFR-04`), ≤4-minute joint demo video, and Final Project PDF submission.
