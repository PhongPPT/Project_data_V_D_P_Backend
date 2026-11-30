# Laos Geo API (Hono.js on Cloudflare Workers)

Hono.js API for Laos provinces, districts, and villages. It preserves the former Go API contract.

## Project structure

```text
src/
├── app.js        # Hono application setup
├── worker.js     # Cloudflare Worker entry point
├── database/     # PostgreSQL type configuration
├── modules/geo/  # Geo feature: routes, service, repository
└── shared/       # Reusable response helpers
```

## Configure Supabase

Create a Supabase project and import the local seed data once through Supabase SQL Editor. This project connects to Supabase through a Cloudflare Hyperdrive binding; never commit the Supabase connection URI.

## Deploy to Cloudflare Workers

```sh
npm install
npx wrangler login
read -s SUPABASE_DATABASE_URL
npx wrangler hyperdrive create laos-geo-supabase --connection-string="$SUPABASE_DATABASE_URL"
unset SUPABASE_DATABASE_URL
```

Copy the generated Hyperdrive ID into `wrangler.jsonc`, then run:

```sh
npm run dev
npm run deploy
```

## API

- `GET /api/v1/provinces?page=1&limit=10`
- `GET /api/v1/provinces/:id/districts?page=1&limit=10`
- `GET /api/v1/districts/:id/villages?page=1&limit=10`

`limit` defaults to 10 and is capped at 100. Each endpoint returns the existing `{ status, data, error }` response envelope.

## Commands

```sh
npm install
npm run dev
npm run deploy
npm test
```

Workers Free includes limited daily Workers and Hyperdrive usage. See Cloudflare's current limits before production use.
