# Dev tooling: Development commands

## Getting started

```bash
npm install
npm run db:up        # Postgres in Docker (port 55433)
npm run db:reset     # applies database/schema.sql
npm run dev          # http://localhost:3000
```

`make start` starts Postgres, waits for it and runs the dev server in the foreground, stopping Postgres on exit. It fails before starting anything if port 3000 is already in use.

## Scripts

- `npm run dev` — dev server on http://localhost:3000.
- `npm run build` / `npm run typecheck` — production build / type-check only.
- `npm run lint` / `npm run lint:fix` — ESLint with the Codely config.
- `npm run db:up` / `npm run db:reset` / `npm run db:test:reset` — start Postgres, (re)create the schema in `billing`, and in `billing_test`.
- `npm run test` / `npm run test:integration` — unit tests / repository tests against `billing_test`; see [../testing/testing-strategy.md](../testing/testing-strategy.md).
- `npm run prep` — typecheck, lint and tests.

## Environment

`.env.local` (ignored by git):

- `DATABASE_URL` — optional; defaults to `postgres://billing:billing@localhost:55433/billing`.
- `CLOUDFLARE_ACCOUNT_ID` — the account ID shown in the Cloudflare dashboard URL.
- `CLOUDFLARE_API_TOKEN` — an API token with Workers AI and AI Gateway permissions.
- `CLOUDFLARE_AI_GATEWAY_ID` — the AI Gateway every Clairic call goes through, so its spend limit and logs apply.

Each invoice costs about USD 0.012 with the promotional price (USD 0.10 per million input tokens until December 1, 2026; USD 0.24 afterwards): Clairic answers in several passes and bills the image in every pass (about 125K input tokens per invoice). An extraction takes around 14 seconds.

## Invoices in development

Uploaded invoices and their photos are stored in Postgres, so they survive dev server restarts; `npm run db:reset` empties them. `BillingContainer` is kept in `globalThis`, so restart the dev server after changing the infrastructure it creates. Try the photos in `etc/sample-invoices/`.
