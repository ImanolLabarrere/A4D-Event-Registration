# Feature Inventory (v3.0)

Every functional requirement (FR), business rule (BR) and non-functional requirement (NFR) of the SRS is allocated to a feature or to a named system responsibility.

## 1. Features

| ID | Feature | Description | Requirements | Depends on | Sprint |
|---|---|---|---|---|---|
| F-01 | Authentication | Login with email and password, logout, current user, server-side role checks | FR-01, NFR-01, NFR-02, NFR-06 | none | 1 |
| F-02 | Create and publish an event | An organizer creates a draft (title, date, capacity, optional deadline) and publishes their own event if its date is in the future | FR-02, FR-03, BR-01, BR-02, BR-07 | F-01 | 1 (extended 2) |
| F-03 | Browse published events | An authenticated user lists and opens published events; drafts are invisible to participants; exposes remaining places & waitlist counts | FR-04, BR-06 | F-01, F-02 | 1 (extended 2) |
| F-04 | Register for an event | A participant registers for a published event; capacity, duplicate, deadline and past-event rules; safe under concurrent requests | FR-05, BR-03, BR-04, BR-05, NFR-03 | F-01, F-02, F-03 | 1 (extended 2) |
| F-05 | My registrations | A participant lists and opens their own registrations only | FR-06, BR-09 | F-04 | 1 |
| F-06 | Organizer view of registrations | An organizer lists the registrations of their own event | FR-06, BR-07 | F-02, F-04 | 1 |
| F-07 | Cancel a registration | A participant cancels their own confirmed or waitlisted registration; triggers FIFO promotion if confirmed; blocks re-registration (`BR-03`) | FR-07, BR-03, BR-09 | F-04 | 2 |
| F-08 | Waiting list | When an event is full, a participant joins a waiting list limited to floor(20% of capacity); FIFO promotion when confirmed registration cancels | FR-08, BR-04, BR-08, NFR-03 | F-04, F-07 | 2 |
| F-09 | Edit an event | An organizer edits title, date, capacity and deadline of their own event (`Q-01` rejects capacity < confirmedCount) | FR-09, BR-01, BR-02, BR-07 | F-02 | 2 |
| F-10 | Registration deadline | An organizer sets an optional deadline per event (`<= startsAt`); registration and waitlist after deadline are rejected (`409 REGISTRATION_CLOSED`) | FR-10, D-15 | F-02, F-04 | 2 |
| F-11 | Check-in | An organizer records the check-in (`checkedInAt`) of a confirmed participant for their own published event | FR-11, BR-07, D-16 | F-04 | 3 |
| F-12 | Attendance report | An organizer views the attendance summary (confirmed, checked-in, absent, rate) and attendee list of their own event | FR-12, BR-07 | F-11 | 3 |

## 2. Cross-cutting system responsibilities

| ID | Responsibility | Requirements | Established and verified |
|---|---|---|---|
| R-01 | Backend authorization (session check, role check, ownership check) applied to all 15 protected endpoints | NFR-01, BR-07, BR-09 | Established in F-01 (Sprint 1), verified across Sprint 2 & Sprint 3 (`REG-S3-01`) |
| R-02 | Database integrity: constraints and migrations | BR-01, BR-03, BR-04 | Sprint 1, additive migration in Sprint 2, verified Sprint 3 |
| R-03 | Reproducible setup, interactive web UI (`GET /`), seed data, environment configuration, Docker, Cloud Run deploy, no secrets in Git | NFR-04, NFR-05 | Sprint 1, Lab 5, Sprint 2, Sprint 3 (`E2E-05`) |
| R-04 | Safe error handling: uniform `D-08` error format, `503` pool timeout mapping (`DEF-02`), no internal details leaked | NFR-07 | Sprint 1, Sprint 2, Sprint 3 (`REG-S3-02`, `REG-S3-03`) |

## 3. Coverage check

| Requirement | Covered by |
|---|---|
| FR-01 | F-01 |
| FR-02, FR-03 | F-02 |
| FR-04 | F-03 |
| FR-05 | F-04 |
| FR-06 | F-05 (participant), F-06 (organizer) |
| FR-07 | F-07 |
| FR-08 | F-08 |
| FR-09 | F-09 |
| FR-10 | F-10 |
| FR-11 | F-11 |
| FR-12 | F-12 |
| BR-01 | F-02, F-09, R-02 |
| BR-02 | F-02, F-09 |
| BR-03 | F-04, F-07, R-02 |
| BR-04 | F-04, F-08, R-02 |
| BR-05 | F-04, F-08 |
| BR-06 | F-03 |
| BR-07 | F-02, F-06, F-09, F-11, F-12, R-01 |
| BR-08 | F-08 |
| BR-09 | F-05, F-07, R-01 |
| NFR-01..NFR-07 | R-01..R-04 and feature contracts |

Uncovered requirements: none.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Sprint 1 feature inventory |
| 2.0 | 2026-12-10 | B | Updated dependencies, BR linkages, and Sprint 2/3 feature descriptions before Sprint 2 implementation |
| 3.0 | 2026-12-11 | B | Final Sprint 3 inventory: verified all `F-01`..`F-12` and `R-01`..`R-04` including `DEF-01` UI and `DEF-02` error resilience |
