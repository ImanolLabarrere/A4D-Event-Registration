# Product Definition of Done — Sprint 2 (v2.0)

A Sprint 2 feature is done only when all points below are met and supported by verifiable evidence:
1. Complete contract (FR/BR/NFR, SDS, UI/API/data, validation/permissions, AC, STS, DoD) was authored and versioned BEFORE implementation.
2. Required behavior is implemented as specified across API and PostgreSQL database constraints/transactions.
3. Every planned test of the STS is implemented and executed; negative, boundary, concurrency (`SELECT ... FOR UPDATE`), and role/ownership cases are included.
4. Meaningful TDD evidence (intended-behavior test failing **RED** before implementation, then passing **GREEN** after) is saved in `docs/evidence/`.
5. Authorization (`requireAuth`, `requireRole`, ownership checks) is enforced server-side; zero client-selected user ID or role is trusted (`R-01`).
6. Error responses follow `D-08` (`{ error: { code, message } }`) and contain zero stack traces, SQL, or password hashes (`NFR-07`).
7. Sprint 1 tests (`TEST-101..610`) and CI checks continue to pass without weakening or disabling existing tests.
8. Changes are implemented on feature branches from `staging`, reviewed by the teammate in Pull Requests, merged into `staging`, and deployed as an integrated release candidate on `main` / Cloud Run.
9. Traceability (`docs/traceability.md`), SRS, SDS, and `.env.example` are current, with zero secrets committed.
