# Architecture: Project layout

- `src/app/` — App Router routes, route handlers (`src/app/api/`) and route-local `*.module.scss` styles.
- `src/contexts/backend/` — business logic by bounded context, split into `domain/application/infrastructure`. See [hexagonal-architecture.md](./hexagonal-architecture.md).
- `src/contexts/backend/invoices/` — purchase invoices: `Invoice` aggregate, its `InvoicePhoto`, the extracted `InvoiceData` (with the totals calculated in code) and the `InvoiceDataExtractor` port, implemented by `ExtractionModelInvoiceDataExtractor`.
- `src/contexts/backend/refunds/` — refund claims: the `RefundClaim` aggregate moves through `created → purchase_extracted → eligibility_checked → decided → resolved` (or `failed`), filling in the extracted `ClaimedPurchase`, the `RefundPolicyCheck` calculated by `RefundPolicy`, the `RefundDecision`, the reply and the time each step took. `application/` has one small use case per step (`create`, `extract-purchase`, `check-eligibility`, `decide`, `write-reply`), each next to the subscriber that starts it, plus `find` and `search-all`.
- `src/contexts/backend/shared/infrastructure/` — `PostgresConnection` and `PostgresRepository`, the base of every Postgres repository. See [../sql-database/data-model.md](../sql-database/data-model.md).
- `src/contexts/backend/shared/infrastructure/cloudflare/` — `CloudflareClairicExtractionModel`, the AI SDK extraction model for Clairic, created once in `BillingContainer`.
- `src/contexts/frontend/` — `design-system/` (the Codely design system: settings, atoms, molecules, objects, icons) and `billing/` (billing sections and UI helpers).
- `src/contexts/shared/` — domain primitives shared across contexts (value objects, domain events, `InvoicePhoto`).
- `database/schema.sql` and `compose.yml` — the Postgres schema and the Docker service.
- `public/sample-claims/` — copies of the sample invoices that the sample claim buttons on `/refunds` attach.
- `etc/sample-invoices/` — invented invoice photos to try the extraction: a British invoice, a Spanish one and a rotated receipt with missing fields.
- `tests/` — mirrors `src/contexts` (`backend/`, `frontend/`, `shared/`). See [../testing/testing-strategy.md](../testing/testing-strategy.md).
