# System-Level SDS (v3.0)

## 1. Architecture and stack
Modular monolith: Interactive Web Frontend (`GET /`, `src/server/ui.ts`) + HTTP API (Express/TypeScript) → PostgreSQL (Prisma ORM), deployed as a Docker container on Google Cloud Run with Cloud SQL.
- Frontend (`src/server/ui.ts`): Role-aware HTML/JS portal over `httpOnly` cookie session supporting all `F-01`–`F-12` organizer and participant flows (`DEF-01` resolved).
- API: authentication, authorization, validation (zod), centralized error mapper (`src/server/errors.ts`), business rules `BR-01` to `BR-09`, `Q-01`, `D-12` to `D-18`.
- Database: integrity constraints (`UNIQUE(eventId, userId)`, `CHECK capacity > 0`, foreign keys).
- Critical rules (capacity, duplicates, waiting list cap, FIFO auto-promotion on cancel) are enforced server-side inside database transactions using `SELECT ... FOR UPDATE` on the `Event` row.

## 2. Data model
| Entity | Main fields | Constraints |
|---|---|---|
| User | id, email, passwordHash, role | unique email; role in {PARTICIPANT, ORGANIZER} |
| Session | id (random token), userId, expiresAt | cascade delete with the user |
| Event | id, title, startsAt, capacity, status, registrationDeadline (nullable, Sprint 2), organizerId | capacity > 0; status in {DRAFT, PUBLISHED}; registrationDeadline <= startsAt if set; organizerId -> User |
| Registration | id, eventId, userId, status, createdAt, checkedInAt (nullable, Sprint 3) | UNIQUE(eventId, userId); status in {CONFIRMED, WAITLISTED, CANCELLED} |

```mermaid
erDiagram
  USER ||--o{ SESSION : has
  USER ||--o{ EVENT : organizes
  USER ||--o{ REGISTRATION : makes
  EVENT ||--o{ REGISTRATION : receives
```

## 3. Migrations and demo data
Prisma additive migrations (`npx prisma migrate dev` / `npx prisma migrate deploy`):
- `20261105125305_init`: Sprint 1 baseline (`User`, `Session`, `Event`, `Registration`, `capacity_positive` constraint)
- Sprint 2 additive migration: adds `WAITLISTED` and `CANCELLED` to `RegStatus`, `registrationDeadline` to `Event`, and `checkedInAt` to `Registration`.
Seed (`npm run db:seed`): idempotent in production when users exist (`FORCE_SEED=true` to reset); 2 organizers, 3 participants, 4 synthetic events.

## 4. API & Permissions (v3.0)

### 4.1 Endpoints

| Method and path | Feature | Success |
|---|---|---|
| `GET /` | Web Portal UI (`DEF-01` / `F-01`–`F-12`) | 200 HTML portal |
| `GET /api/health`, `GET /api/ready` | Cloud Ops | 200 ok / ready (503 unready) |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | F-01 | 200 / 204 / 200 |
| `POST /api/events`, `POST /api/events/:id/publish` | F-02 | 201 / 200 |
| `PATCH /api/events/:id` | F-09, F-10 | 200, updated event |
| `GET /api/events`, `GET /api/events/mine`, `GET /api/events/:id` | F-03 | 200 |
| `POST /api/events/:id/registrations` | F-04, F-10 | 201 CONFIRMED |
| `POST /api/events/:id/waitlist` | F-08, F-10 | 201 WAITLISTED |
| `GET /api/registrations`, `GET /api/registrations/:id` | F-05 | 200 |
| `POST /api/registrations/:id/cancel` | F-07, F-08 | 200 CANCELLED (+ FIFO promotion if applicable) |
| `GET /api/events/:id/registrations` | F-06 | 200 |
| `POST /api/events/:id/registrations/:regId/check-in` | F-11 | 200 checked-in registration |
| `GET /api/events/:id/attendance` | F-12 | 200 attendance summary & attendees |

### 4.2 Role and permission matrix

| Operation | Anonymous | Participant | Organizer |
|---|---|---|---|
| Auth endpoints (`login` / `logout` / `me`) | login yes; others no | yes | yes |
| List / open published events | 401 | yes | yes |
| List own events / open own draft | 401 | 403 (/mine), 404 (draft) | own only (404 otherwise) |
| Create / edit / publish event | 401 | 403 | own only (404 otherwise) |
| Register or join waitlist | 401 | yes | 403 |
| List / open / cancel own registration | 401 | own only (404 otherwise) | 403 |
| View event registrations / check-in / attendance | 401 | 403 | own event only (404 otherwise) |

## 5. Error Conventions (`D-08`)
All errors return `{ "error": { "code": "<CODE>", "message": "<Message>" } }` with no stack traces, SQL, or password hashes (`NFR-07`):
- `400 VALIDATION_ERROR`, `400 INVALID_JSON`
- `401 UNAUTHENTICATED`, `401 INVALID_CREDENTIALS`
- `403 FORBIDDEN`
- `404 NOT_FOUND`
- `409 ALREADY_PUBLISHED`, `409 EVENT_IN_PAST`, `409 EVENT_FULL`, `409 ALREADY_REGISTERED`, `409 REGISTRATION_CLOSED`, `409 CAPACITY_BELOW_CONFIRMED`, `409 ALREADY_CANCELLED`, `409 EVENT_NOT_FULL`, `409 WAITLIST_FULL`, `409 EVENT_NOT_PUBLISHED`, `409 NOT_CONFIRMED`, `409 ALREADY_CHECKED_IN`
- `500 INTERNAL_ERROR` (sanitized), `503 SERVICE_UNAVAILABLE` (Prisma `P2024`/`P1001`/`P1008` pool/connection faults, `DEF-02`)

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Sprint 1 baseline SDS |
| 2.0 | 2026-12-10 | B | Added Sprint 2 & Sprint 3 data model fields, routes (`F-07`–`F-12`), permission rows, and `409` conflict codes |
| 3.0 | 2026-12-11 | B | Added Web Portal UI (`GET /`, `DEF-01`), finalized `F-12` route, and added `400 INVALID_JSON` / `503 SERVICE_UNAVAILABLE` (`DEF-02`) |
