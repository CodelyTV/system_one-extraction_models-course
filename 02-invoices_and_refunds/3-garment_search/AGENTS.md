# Useful commands

```bash
npm install
npm run db:up && npm run db:reset   # Postgres in Docker (port 55436) with the schema and the seed
npm run dev          # local dev server (http://localhost:3000)
npm run typecheck    # type-check only
npm run lint         # ESLint
npm run test         # tests
npm run test:integration   # repository tests against Postgres
```

# Architecture

- Next.js 16 (App Router), Hexagonal Architecture, DDD.
- Frontend routes in `src/app/` and server actions in `src/app/actions/`.
- Backend business logic in `src/contexts/backend/`, split by bounded context, each with `domain/application/infrastructure`.
- The garment search lives in `src/contexts/backend/products/` (interpretation of the shopper query with Clairic and search by criteria) and `src/contexts/frontend/retail/sections/garment-search/`.

# Environment

`.env.local` (ignored by git):

- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_AI_GATEWAY_ID`: credentials for the Clairic extraction model.

# Documentation

- Detailed conventions with examples live in `docs/`.
- **Do NOT read all docs upfront.**

```
docs/
├── architecture/
│   └── domain-and-application-do-not-read-the-system-time.md
└── code-quality/
    └── code-reveals-its-intent.md
```
