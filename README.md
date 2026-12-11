# A4D-Event-Registration

University Department Workshop & Event Registration System (`CPE 334`, Group A4D — Section 1).

- **Live Cloud Run URL:** https://s1ef60410-4d7hbszvwq-as.a.run.app
- **Deployment Guide:** [docs/deployment.md](docs/deployment.md)
- **Requirements, SDS & Traceability:** [docs/srs.md](docs/srs.md), [docs/system-sds.md](docs/system-sds.md), [docs/traceability.md](docs/traceability.md)

## Requirements

- Node.js `22.12+` (`nvm use 22`)
- Docker & Docker Compose (PostgreSQL 16)

## Local Setup

```bash
cp .env.example .env            # Configure DATABASE_URL, DATABASE_URL_TEST, SEED_PASSWORD (never commit .env)
docker compose up -d db         # Starts PostgreSQL 16 (port 5432 in docker-compose.yml; adjust .env port if needed)
npm ci
npx prisma generate
npx prisma migrate deploy       # Applies Sprint 1 + Sprint 2/3 migrations
npm run db:seed                 # Seeds 2 organizers, 3 participants, 4 synthetic events
npm start                       # Starts API server on PORT (default 3000)
```

## Automated Test Suite (Unit, Integration & Playwright E2E)

Integration tests run against `DATABASE_URL_TEST` (`a4d_test`):

```bash
# Create and migrate test database once
psql "$DATABASE_URL" -c "CREATE DATABASE a4d_test;"
DATABASE_URL="$DATABASE_URL_TEST" npx prisma migrate deploy
DATABASE_URL="$DATABASE_URL_TEST" FORCE_SEED=true npm run db:seed

# Run Vitest suite (21 files / 150 tests covering F-01..F-11 + cross-feature regression)
npm test

# Run Playwright E2E journeys (4 end-to-end API scenarios)
npm run test:e2e
```

## Production Docker & GCP Cloud Run Deployment

See [docs/deployment.md](docs/deployment.md) and [.github/workflows/deploy.yml](.github/workflows/deploy.yml) for the automated WIF-authenticated CI/CD pipeline (`test-and-docker` -> Artifact Registry -> `s1ef60410-migrate` -> Cloud Run `s1ef60410` -> `deploy/smoke_test.py`).
