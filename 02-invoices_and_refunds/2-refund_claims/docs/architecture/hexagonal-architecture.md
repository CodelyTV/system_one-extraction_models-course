# Architecture: Hexagonal architecture (DDD)

Each backend bounded context under `src/contexts/backend/<context>/` has three layers:

- `domain/` — entities, value objects, repository interfaces and domain errors. No framework or database imports.
- `application/` — one use case per folder, named after the action (e.g. `application/upload/InvoiceUploader.ts`). Depends only on the domain layer.
- `infrastructure/` — adapters implementing the domain interfaces (e.g. `PostgresInvoiceRepository`, `ExtractionModelInvoiceDataExtractor`, `DecisionModelRefundOutcomeDecider`).

## AI models behind domain ports

- The domain port speaks the domain language and returns domain objects, never model answers (e.g. `InvoiceDataExtractor.extract()` returns `InvoiceData`; field names, instructions and zipping the line lists are adapter details).
- The adapter is named after the kind of model it uses (`ExtractionModel…`, `EvaluationModel…`, `Llm…`) and receives the model through the AI SDK contract (`Experimental_ExtractionModel`), so the provider can change in the container.
- The model extracts and the code calculates: in `refunds`, `RefundPolicy` calculates the days since purchase and both limits before the decision model sees the claim, and escalates on its own when the extraction misses the product, the amount or the date.
- In `invoices`, the code calculates subtotal, tax, total and the check against the printed total live in `InvoiceData`, never in the model.
- `shared/infrastructure/cloudflare/CloudflareClairicExtractionModel` implements the AI SDK `Experimental_ExtractionModelV4` contract for Cloudflare's Clairic over REST, through the AI Gateway set in `CLOUDFLARE_AI_GATEWAY_ID`. It is created in `BillingContainer` and injected into the adapter.

## Refund claims: one model per step, one event per step

A claim is resolved by small use cases chained through domain events, each with the cheapest model that can do its step:

1. `RefundClaimCreator` validates the claim, saves it as `created` and publishes `RefundClaimCreatedDomainEvent`. The route answers right away.
2. `ExtractRefundClaimPurchaseOnRefundClaimCreated` → `RefundClaimPurchaseExtractor` → `ClaimedPurchaseExtractor` → `ExtractionModelClaimedPurchaseExtractor` (Clairic): product, amount, currency, purchase date, invoice number and language from the claim message and the invoice photo. Publishes `RefundClaimPurchaseExtractedDomainEvent`.
3. `CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted` → `RefundClaimEligibilityChecker`: `RefundPolicy` calculates the days since purchase, both limits and the missing facts in code. Publishes `RefundClaimEligibilityCheckedDomainEvent`.
4. `DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked` → `RefundClaimOutcomeDecider` → `RefundOutcomeDecider` → `DecisionModelRefundOutcomeDecider` (Jev through Vercel AI Gateway, `experimental_decide`): applies `RefundPolicy.rules` to the calculated facts with two choice questions, outcome and reason. When facts are missing it escalates in code without calling Jev. Publishes `RefundClaimDecidedDomainEvent`.
5. `WriteRefundClaimReplyOnRefundClaimDecided` → `RefundClaimReplier` → `RefundReplyWriter` → `LlmRefundReplyWriter` (GPT-6 Luna, `generateText`): writes the email from the decision and the facts. Its port does not receive the customer's message, so the LLM can neither be steered by it nor change the decision. Publishes `RefundClaimResolvedDomainEvent`.

Each model port returns a `CostedResult` with the domain object and the USD cost of the call, which the claim keeps in `RefundClaimCosts` next to its timings. The cost comes from `providerMetadata` (`modelCostUsd`): the Vercel AI Gateway reports `gateway.gatewayCost`, and `CloudflareClairicExtractionModel` calculates `cloudflare.costUsd` from the input tokens at USD 0.24 per million.

Each step loads the claim, does its one thing, saves it and publishes the next event. Subscribers start their use case without awaiting it (`void useCase.run(id)`), so the in-memory bus never chains the whole cascade inside the request. A model failure is caught in its step and saved on the claim as `failed` with the step and the message; no further event is published.

The decision and language models come from one `createGateway()` in `BillingContainer`.

The dependency rule goes inwards: `infrastructure` → `application` → `domain`, never the other way.

## Dependency injection

Use cases are wired manually in `src/contexts/backend/shared/infrastructure/BillingContainer.ts`. Routes in `src/app/` resolve use cases through `billingContainer` instead of instantiating adapters themselves. When you add a use case, register it there.

## Domain events

- Aggregates extend `shared/domain/AggregateRoot.ts`, `record()` domain events (`shared/domain/event/DomainEvent.ts`) and use cases publish them through `EventBus` after saving: `eventBus.publish(aggregate.pullDomainEvents())`.
- Each event class exposes a static `eventName` (`codely.billing.<aggregate>.<verb>`), the `aggregateId` and its body through `toPrimitives()`.
- Subscribers live in the application layer, are named `<Action>On<Event>`, implement `DomainEventSubscriber`, and delegate to a use case.
- `backend/shared/infrastructure/event-bus/InMemoryEventBus.ts` dispatches events synchronously to the subscribers registered in `BillingContainer`. `InvoiceUploader` publishes `InvoiceUploadedDomainEvent` with the calculated total, so later steps can subscribe to it. The refund claim steps publish one event each (see above); `RefundClaimResolvedDomainEvent` carries the final outcome and amount.

## Frontend

Frontend logic follows the same context split: `src/contexts/frontend/billing/` holds the app-specific `sections/` and `ui/` code, while `src/contexts/frontend/design-system/` is app-agnostic and must not import from `billing/`.
