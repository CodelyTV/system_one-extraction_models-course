# Useful commands

```bash
npm install
npm run db:up && npm run db:reset   # Postgres in Docker with the schema
npm run dev          # local dev server (http://localhost:3000)
npm run build        # production build
npm run typecheck    # type-check only
npm run lint         # ESLint
npm run test         # tests
npm run test:integration   # repository tests against Postgres
```

# Architecture

- Next.js 16 (App Router), Hexagonal Architecture, DDD.
- Frontend routes in `src/app/` and route handlers in `src/app/api/`.
- Backend business logic in `src/contexts/backend/`, split by bounded context (`invoices`, `refunds`), each with `domain/application/infrastructure`.
- Shared domain primitives in `src/contexts/shared/`.

# Documentation

- Detailed conventions with examples live in `docs/`.
- **Do NOT read all docs upfront.**
- When working on a task, use this map to find and read only the docs relevant to your task:

```
docs/
├── architecture/
│   ├── hexagonal-architecture.md
│   ├── project-layout.md
│   └── screens.md
├── dev-tooling/
│   └── development-commands.md
├── documentation-guidelines.md
├── plans/
│   └── how-to-create-a-plan.md
├── sql-database/
│   └── data-model.md
└── testing/
    └── testing-strategy.md
```

# Planning

- When creating a plan (e.g. in plan mode), you MUST first read and follow `docs/plans/how-to-create-a-plan.md`.
