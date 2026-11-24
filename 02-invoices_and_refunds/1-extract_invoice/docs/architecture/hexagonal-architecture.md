# Architecture: Hexagonal architecture (DDD)

Each backend bounded context under `src/contexts/backend/<context>/` has three layers:

- `domain/` — entities, value objects, repository interfaces and domain errors. No framework or database imports.
- `application/` — one use case per folder, named after the action (e.g. `application/upload/InvoiceUploader.ts`). Depends only on the domain layer.
- `infrastructure/` — adapters implementing the domain interfaces (e.g. `PostgresInvoiceRepository`, `ExtractionModelInvoiceDataExtractor`).

## AI models behind domain ports

- The domain port speaks the domain language and returns domain objects, never model answers (e.g. `InvoiceDataExtractor.extract()` returns `InvoiceData`; field names, instructions and zipping the line lists are adapter details).
- The adapter is named after the kind of model it uses (`ExtractionModel…`, `EvaluationModel…`, `Llm…`) and receives the model through the AI SDK contract (`Experimental_ExtractionModel`), so the provider can change in the container.
- The model extracts and the code calculates: subtotal, tax, total and the check against the printed total live in `InvoiceData`, never in the model.
- `shared/infrastructure/cloudflare/CloudflareClairicExtractionModel` implements the AI SDK `Experimental_ExtractionModelV4` contract for Cloudflare's Clairic over REST, through the AI Gateway set in `CLOUDFLARE_AI_GATEWAY_ID`. It is created in `BillingContainer` and injected into the adapter.

The dependency rule goes inwards: `infrastructure` → `application` → `domain`, never the other way.

## Dependency injection

Use cases are wired manually in `src/contexts/backend/shared/infrastructure/BillingContainer.ts`. Routes in `src/app/` resolve use cases through `billingContainer` instead of instantiating adapters themselves. When you add a use case, register it there.

## Domain events

- Aggregates extend `shared/domain/AggregateRoot.ts`, `record()` domain events (`shared/domain/event/DomainEvent.ts`) and use cases publish them through `EventBus` after saving: `eventBus.publish(aggregate.pullDomainEvents())`.
- Each event class exposes a static `eventName` (`codely.billing.<aggregate>.<verb>`), the `aggregateId` and its body through `toPrimitives()`.
- Subscribers live in the application layer, are named `<Action>On<Event>`, implement `DomainEventSubscriber`, and delegate to a use case.
- `backend/shared/infrastructure/event-bus/InMemoryEventBus.ts` dispatches events synchronously to the subscribers registered in `BillingContainer`. `InvoiceUploader` publishes `InvoiceUploadedDomainEvent` with the calculated total, so later steps (e.g. refunds) can subscribe to it.

## Frontend

Frontend logic follows the same context split: `src/contexts/frontend/billing/` holds the app-specific `sections/` and `ui/` code, while `src/contexts/frontend/design-system/` is app-agnostic and must not import from `billing/`.
