# Lab 5: Cloud Deployment and CI/CD Pipeline on GCP

**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Semester:** 1/2026  
**Group:** A4D (Section 1)  
**Public Repository:** [https://github.com/ImanolLabarrere/A4D-Event-Registration](https://github.com/ImanolLabarrere/A4D-Event-Registration)  
**Public Cloud Run URL:** [https://s1ef60410-4d7hbszvwq-as.a.run.app](https://s1ef60410-4d7hbszvwq-as.a.run.app)  
**GCP Project ID:** `cpe-se-course-2026` | **Region:** `asia-southeast1` | **Team Prefix:** `s1ef60410`  

---

## Team Members

| Name | Student ID | GitHub Username | Role / Contribution |
|------|------------|-----------------|---------------------|
| **Xavier Gobert** | `69540460003` | [`hoshiiiix`](https://github.com/hoshiiiix) | GCP provisioning, Cloud Run deployment, database persistence testing, release verification |
| **Imanol Labarrere** | `69540460013` | [`ImanolLabarrere`](https://github.com/ImanolLabarrere) | Health/readiness probes, Dockerization, CI workflow, branch rulesets, automated test verification |

---

## Answer Part 0: Team and Evidence Index

This index lists the six required completion checks (C-01 to C-06) as specified in Lab 5 Section 8 and Section 12.

| Check ID | Requirement | Artifact / Direct Link | IDs / Version | Verification Result |
|:--------:|:-----------:|:-----------------------|:-------------:|:-------------------:|
| **C-01** | R-05 (CI on PRs) | [PR #44](https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/44) & [Actions Run 44687694164](https://github.com/ImanolLabarrere/A4D-Event-Registration/actions/runs/44687694164) | Commit `dd04a09` | **PASS** — Build & Vitest test suite green in 1m17s |
| **C-02** | R-06 (Quality Gate) | [PR #45](https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/45) (`test/prove-gate`) | Commit `da3afd1` | **PASS** — Test failure blocked merge via `protect-main` ruleset |
| **C-03** | R-01, R-02 (Docker & Config) | [`Dockerfile`](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/Dockerfile) & [`.env.example`](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/.env.example) | Node 22 Alpine Multi-stage | **PASS** — Clean clone build; zero committed secrets |
| **C-04** | R-03 (Public Deployment) | [https://s1ef60410-4d7hbszvwq-as.a.run.app](https://s1ef60410-4d7hbszvwq-as.a.run.app) | Revision `s1ef60410-00002-ptn` | **PASS** — Domain workflow, `/api/health`, `/api/ready`, `/api/categories` 200 OK |
| **C-05** | R-04 (Database Persistence) | Cloud SQL `s1ef60410-pg` | Revision `s1ef60410-00003-wsn` | **PASS** — Data intact across Cloud Run restart & redeploy |
| **C-06** | R-07..R-10 (Repeatable Release) | [Artifact Registry Digest](https://asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s1ef60410/s1ef60410) | Commit `954afde` / `sha256:250f5c2c...` | **PASS** — Deployed revision strictly matched commit SHA |

---

## Answer Part 1: CI and Quality Gate

### C-01: Automated Build and Tests on Pull Request (Requirement R-05)
Every Pull Request targeting `main` or `staging` automatically triggers the `.github/workflows/ci-docker.yml` workflow (job name: `test-and-docker`). The pipeline starts an isolated PostgreSQL 16 container, applies Prisma migrations, seeds the test database, and runs the entire automated test suite before verifying the production Docker container build.

- **Pull Request Link:** [https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/44](https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/44)
- **CI Run Link:** [https://github.com/ImanolLabarrere/A4D-Event-Registration/actions/runs/44687694164](https://github.com/ImanolLabarrere/A4D-Event-Registration/actions/runs/44687694164)
- **Execution Time:** 1m 17s (All unit, integration, and stub checks passing)

![Figure 1.1: PR #44 showing passing test-and-docker status checks](./evidence/screenshots/C-01-pr-passing-checks.png)
*Figure 1.1: Pull Request #44 showing the mandatory `test-and-docker` check passing.*

![Figure 1.2: Actions run 44687694164 detail](./evidence/screenshots/C-01-ci-run-success.png)
*Figure 1.2: GitHub Actions run showing successful migration, Vitest execution, and Docker build.*

### C-02: Quality Gate — Broken Test Blocks Merge (Requirement R-06)
To prove that a broken change can never enter `main`, branch ruleset `protect-main` was configured on GitHub. We created a temporary branch `test/prove-gate` with an intentional failure in `tests/integration/health.test.ts` (expecting status `999` instead of `200`) and opened Pull Request #45.

- **Proof PR Link:** [https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/45](https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/45)
- **CI Outcome:** The `test-and-docker` check failed with an assertion error.
- **Merge State:** The merge button was strictly disabled and blocked (`mergeStateStatus: BLOCKED`).

![Figure 1.3: Evidence C-02 — PR #45 blocked by failing required check](./evidence/screenshots/C-02-merge-gate-blocked.png)
*Figure 1.3: Quality gate evidence: GitHub refuses to merge PR #45 because required check `test-and-docker` failed.*

---

## Answer Part 2: Docker and Reproducible Configuration

### C-03: Container Packaging and Environment Configuration (Requirements R-01, R-02)
The application is packaged with a multi-stage Docker build (`Dockerfile`) based on `node:22-alpine`:
1. **Stage 1 (`builder`):** Installs production dependencies and generates the Prisma ORM client.
2. **Stage 2 (`production`):** Copies compiled assets, sets `ENV NODE_ENV=production`, binds to `0.0.0.0`, and runs as non-root user `node`.
3. **Local Testing:** Supported via `docker-compose.yml` with a dedicated PostgreSQL 16 service.

#### Clean Clone Reproduction Commands
```bash
git clone https://github.com/ImanolLabarrere/A4D-Event-Registration.git
cd A4D-Event-Registration
cp .env.example .env
docker compose up --build -d
curl http://localhost:3000/api/health
```

#### Environment Variables Configuration (no committed secrets)
All configuration is read exclusively from the environment. Real values are managed securely via Google Cloud Secret Manager.

| Variable Name | Purpose | Production Source | Secret? |
|---------------|---------|-------------------|:-------:|
| `DATABASE_URL` | PostgreSQL connection string with Cloud SQL socket | Secret Manager (`s1ef60410-database-url`) | **Yes** |
| `ADMIN_PASSWORD` | Seed password for default admin account | Secret Manager (`s1ef60410-admin-password`) | **Yes** |
| `PORT` | Container HTTP listen port (default `8080` / `3000`) | Injected by Cloud Run environment | No |
| `NODE_ENV` | Application environment mode (`production`) | Set in Dockerfile / Cloud Run | No |
| `TZ` | Container timezone (`Asia/Bangkok`) | Set in Cloud Run environment | No |

---

## Answer Part 3: GCP Deployment and Persistence

### C-04: Public Cloud Run Deployment and Domain Workflow (Requirement R-03)
The application is deployed on Google Cloud Run and serves traffic over public HTTPS without requiring Google authentication:

- **Public Service URL:** [https://s1ef60410-4d7hbszvwq-as.a.run.app](https://s1ef60410-4d7hbszvwq-as.a.run.app)
- **Liveness Probe (`/api/health`):** Returns `200 {"status":"ok"}`.
- **Readiness Probe (`/api/ready`):** Returns `200 {"status":"ready","db":"connected"}` confirming active Cloud SQL database connectivity.
- **Domain API (`/api/categories`):** Returns the seeded categories list `[{"id":1,"name":"Conferences"}, ...]`.

![Figure 3.1: Live Landing Page on Cloud Run](./evidence/screenshots/C-04-live-landing-page.png)
*Figure 3.1: A4D Event Registration API live landing page served over public HTTPS on Cloud Run.*

![Figure 3.2: Live Readiness Probe confirming PostgreSQL connectivity](./evidence/screenshots/C-04-live-ready-probe.png)
*Figure 3.2: Health check `/api/ready` returning database connected on the live URL.*

### C-05: Database Persistence Across Restart and Redeployment (Requirement R-04)
The database is hosted on a persistent Cloud SQL for PostgreSQL 16 instance (`s1ef60410-pg`) with storage auto-increase disabled. Data survives container restarts and new revision rollouts.

To prove persistence:
1. Data was seeded and verified on initial revision `s1ef60410-00002-ptn`.
2. A new Cloud Run revision was deployed (`s1ef60410-00003-wsn`) forcing container termination and replacement.
3. Verification confirmed that the database remained connected and all categories/events were intact.

![Figure 3.3: Database connected after revision restart](./evidence/screenshots/C-05-persistence-after-restart.png)
*Figure 3.3: `/api/ready` returning HTTP 200 {"db":"connected"} after container revision update.*

![Figure 3.4: Seeded data intact after container restart](./evidence/screenshots/C-05-categories-persisted.png)
*Figure 3.4: Category data completely preserved after application restart and redeploy.*

---

## Answer Part 4: Repeatable Release Pipeline

### C-06: Repeatable Release Procedure and Commit Traceability (Requirements R-07, R-08, R-09, R-10)
All releases follow a strict, documented procedure ensuring that every live deployment can be traced directly to an immutable commit SHA:

1. **Commit Traceability:** Every container image is built and tagged with the commit SHA and referenced by its immutable sha256 digest in Google Artifact Registry:
   ```text
   asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s1ef60410/s1ef60410@sha256:250f5c2ce4a80b31e18a5c01ce550af454552719cd0c7f4da2c4c309a3f2e9fa
   ```
2. **Release Execution:** Database migrations (`s1ef60410-migrate`) execute as a Cloud Run Job before traffic is routed to the new service revision (`s1ef60410-00003-wsn`), guaranteeing zero downtime and transactional integrity.
3. **Smoke Verification:** Automated smoke checks (`deploy/smoke_test.py`) validate `/api/health`, `/api/ready`, `/`, and `/api/categories` immediately following deployment.
4. **Documentation:** The complete deployment and operational procedure is documented in [`docs/labs/lab-05/deployment.md`](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/docs/labs/lab-05/deployment.md).
