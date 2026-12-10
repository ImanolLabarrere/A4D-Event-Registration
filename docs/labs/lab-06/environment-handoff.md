# Lab 6 — Live Environment Readiness & Safe UAT Data Setup

**Issue:** #48 (`Lab 6 [1/8]`)  
**Product Team:** Group A4D — Section 1 (Imanol Labarrere `69540460013`, Xavier Gobert `69540460003`)  
**Repository:** https://github.com/ImanolLabarrere/A4D-Event-Registration  
**Sprint 1 Baseline Commit:** `d07291a` (deployed container image digest built from `954afde`: `sha256:250f5c2ce4a80b31e18a5c01ce550af454552719cd0c7f4da2c4c309a3f2e9fa`)  
**Live Public URL:** https://s1ef60410-4d7hbszvwq-as.a.run.app  
**Cloud Run Service / Revision:** `s1ef60410` / `s1ef60410-00003-wsn` (100% traffic)  
**Cloud SQL Instance:** `s1ef60410-pg` (`cpe-se-course-2026`, region `asia-southeast1`, PostgreSQL 16)

---

## 1. Infrastructure Verification Results (2026-12-05)

After waking the Cloud SQL PostgreSQL instance (`s1ef60410-pg`), live health, readiness, and public smoke checks all passed:

| Check | Endpoint | Status | Observed Body / Result |
|---|---|---:|---|
| Liveness probe | `GET /api/health` | `200` | `{"status":"ok"}` |
| Readiness / DB probe | `GET /api/ready` | `200` | `{"status":"ready","db":"connected"}` |
| Landing page | `GET /` | `200` | HTML landing page (`A4D Event Registration API`) |
| Categories smoke endpoint | `GET /api/categories` | `200` | `[{"id":1,"name":"Conferences"},{"id":2,"name":"Workshops"},{"id":3,"name":"Hackathons"}]` |

Official smoke check command & output:
```text
$ python deploy/smoke_test.py https://s1ef60410-4d7hbszvwq-as.a.run.app
PASS /api/health
PASS /api/ready
PASS /
PASS /api/categories
SKIP login: optional smoke credentials not configured
```

---

## 2. Safe Synthetic Accounts & Roles (No Secrets Committed)

Accounts are seeded by `src/server/db/seed.ts` using the runtime secret stored in Google Secret Manager (`s1ef60410-admin-password`). **Credentials are NEVER stored in Git or the PDF** and are sent privately to the Partner UAT Team via the agreed course communication channel.

| Account Label / Email | Role | Purpose in Sprint 1 UAT |
|---|---|---|
| `organizer1@example.test` | `ORGANIZER` | Primary organizer: create drafts, publish future events, inspect own event registrations |
| `organizer2@example.test` | `ORGANIZER` | Secondary organizer: cross-ownership / 404 isolation checks against Organizer 1's events |
| `participant1@example.test` | `PARTICIPANT` | Primary participant: browse published events, register, inspect `/api/registrations` |
| `participant2@example.test` | `PARTICIPANT` | Secondary participant: boundary/capacity-full test and cross-ownership 404 isolation checks |
| `participant3@example.test` | `PARTICIPANT` | Additional participant for capacity verification (`remainingPlaces`) |

> **Product Team Private Password Retrieval (Cloud Shell only — never paste in Git/PDF/chat):**
> ```bash
> gcloud secrets versions access latest --secret=s1ef60410-admin-password --project=cpe-se-course-2026
> ```

---

## 3. Initial Seeded Sprint 1 Events

The idempotent database seed (`src/server/db/seed.ts`) initializes 4 synthetic events when the database is empty:

| Title | Status | Capacity | Owner | Expected Visibility in `GET /api/events` |
|---|---|---:|---|---|
| `Atelier Git (publie)` | `PUBLISHED` | `2` | `organizer1@example.test` | Visible to all authenticated users |
| `Conference IA (brouillon)` | `DRAFT` | `50` | `organizer1@example.test` | Hidden from participants (`404` by ID) |
| `Hackathon (publie)` | `PUBLISHED` | `30` | `organizer2@example.test` | Visible to all authenticated users |
| `Seminaire securite (brouillon)` | `DRAFT` | `20` | `organizer2@example.test` | Hidden from participants (`404` by ID) |

---

## 4. Safe Test Isolation & Reset Instructions

- **Test Isolation:** Partner UAT testers should include a unique timestamp or tag in newly created event titles (e.g., `"UAT-Partner-Workshop-01"`) so repeated runs remain independent without colliding on capacity tests.
- **Session Reset:** Any session can be cleanly terminated using `POST /api/auth/logout` with the `sid` cookie or `Authorization: Bearer <token>` header.
- **Database Reset (Product Team only if a full clean slate is requested):**
  Run the Cloud Run migration job (`s1ef60410-migrate`) with `FORCE_SEED=true` set temporarily on the job, then restore `FORCE_SEED=false` so normal deployments preserve user data.
