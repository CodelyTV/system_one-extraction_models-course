# Architecture: Screens

- `/` — Purchase invoices: upload zone, list of uploaded invoices and the selected invoice with its photo, every extracted field labelled with its extraction type (`text`, `date`, `number`, `list`), `null` for what the invoice does not show, and the totals calculated in code.
- `/api/invoices` — `POST` with a `photo` form field (PNG, JPEG or WebP, up to 4 MiB). Runs `InvoiceUploader` and answers `201` with the invoice, `400` for an invalid photo and `502` when the extraction model fails.
