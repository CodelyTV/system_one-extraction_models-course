# Testing: Testing strategy

Tests live in `tests/`, mirroring `src/contexts` (`backend/`, `frontend/`, `shared/`). All files are `*.spec.ts`, run with Vitest.

- Command: `npm run test`.
- Scope: everything under `tests/` except the Postgres repository tests (see `vitest.config.ts`).
- Integration: `npm run test:integration` runs `tests/**/Postgres*.spec.ts` against the `billing_test` database (`npm run db:test:reset` first). `BillingEnvironmentArranger` truncates the tables before each test.
- Test use cases through their public API with mocked ports (`tests/shared/Mock.ts`); don't test domain classes in isolation if a use case covers them.
- Adapters that call a model are tested with a fake model that implements the AI SDK contract (`ExtractionModelInvoiceDataExtractor`) or with an injected `fetch` (`CloudflareClairicExtractionModel`); tests never call Clairic. `DecisionModelRefundOutcomeDecider` uses a fake `Experimental_DecisionModelV4` and `LlmRefundReplyWriter` uses `MockLanguageModelV4` from `ai/test`, so no test calls Jev or GPT-6 Luna either.
