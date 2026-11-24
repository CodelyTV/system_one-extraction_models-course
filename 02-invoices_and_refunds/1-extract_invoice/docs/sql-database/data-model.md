# SQL database: Data model

PostgreSQL 18 runs in Docker (see `compose.yml`, project `codely-billing`, port `55433`). The schema lives in `database/schema.sql`; `npm run db:reset` applies it to the `billing` database and `npm run db:test:reset` to `billing_test`.

## Tables

- `invoices` — one row per uploaded invoice: the photo (`photo` as `bytea` plus `photo_media_type`), every extracted field as a nullable column (`null` when the invoice does not show it) and `uploaded_at`.
- `invoice_lines` — the extracted lines of each invoice, ordered by `position`, with nullable `description`, `quantity`, `unit_price` and `amount`.

Calculated amounts (subtotal, tax, total and the check against the printed total) are not stored: `InvoiceData` calculates them when the invoice is read.

## Conventions

- Schema changes go into `database/schema.sql` (there is no migrations tool); re-apply with `npm run db:reset`, which drops every invoice.
- Access goes through the repositories in each context's `infrastructure/` layer (`PostgresInvoiceRepository`), never raw SQL from `src/app/`.
