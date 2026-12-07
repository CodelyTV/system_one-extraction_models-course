# SQL database: Data model

PostgreSQL 18 runs in Docker (see `compose.yml`, project `codely-billing-refunds`, port `55435`). The schema lives in `database/schema.sql`; `npm run db:reset` applies it to the `billing` database and `npm run db:test:reset` to `billing_test`.

## Tables

- `invoices` — one row per uploaded invoice: the photo (`photo` as `bytea` plus `photo_media_type`), every extracted field as a nullable column (`null` when the invoice does not show it) and `uploaded_at`.
- `invoice_lines` — the extracted lines of each invoice, ordered by `position`, with nullable `description`, `quantity`, `unit_price` and `amount`.

- `refund_claims` — one row per claim, saved again after every step: the claim (customer, message, `received_on`, invoice photo, `submitted_at`), its `status`, the extracted purchase, the policy check (`days_since_purchase`, `is_within_window`, `is_within_automatic_limit`, `missing_facts`), the decision (`outcome`, `reason`, `decided_by`, `confidence`), the `reply`, the milliseconds of each step, the USD cost of each model call (`extraction_cost_usd`, `decision_cost_usd`, `reply_cost_usd`; `0` when our code decides without Jev), `failed_step` and `failure_message`, and `resolved_at`. Every column a later step fills is null until that step runs. Listed newest `submitted_at` first.

Calculated amounts (subtotal, tax, total and the check against the printed total) are not stored: `InvoiceData` calculates them when the invoice is read.

## Conventions

- Schema changes go into `database/schema.sql` (there is no migrations tool); re-apply with `npm run db:reset`, which drops every invoice.
- Access goes through the repositories in each context's `infrastructure/` layer (`PostgresInvoiceRepository`, `PostgresRefundClaimRepository`), never raw SQL from `src/app/`.
