# Laos Geo API (Hono.js)

Hono.js API for Laos provinces, districts, and villages. It preserves the former Go API contract.

## Project structure

```text
src/
├── config/       # Environment configuration
├── database/     # PostgreSQL client setup
├── docs/         # OpenAPI and Scalar documentation routes
├── middleware/   # Cross-cutting HTTP middleware
├── modules/geo/  # Geo feature: routes, service, repository
└── shared/       # Reusable response helpers
```

## Configure Supabase

Create a Supabase project, then run [`db/seeds/supabase_seed.sql`](db/seeds/supabase_seed.sql) in the Supabase SQL Editor once. Copy `.env.example` to `.env` and set `DATABASE_URL` to the PostgreSQL URI from **Supabase Dashboard → Connect**. Do not commit this URI.

## Run

```sh
cp .env.example .env
docker compose up --build
```

The API connects directly to Supabase PostgreSQL and is available at `http://localhost:3005`.

## API

- `GET /api/v1/provinces?page=1&limit=10`
- `GET /api/v1/provinces/:id/districts?page=1&limit=10`
- `GET /api/v1/districts/:id/villages?page=1&limit=10`

`limit` defaults to 10 and is capped at 100. Each endpoint returns the existing `{ status, data, error }` response envelope.

## Commands

```sh
npm install
npm run dev
npm test
npm run geocode
```

This project requires `DATABASE_URL` for Supabase PostgreSQL.
