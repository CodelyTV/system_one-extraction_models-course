import { AllInvoicesSearcher } from "@/contexts/backend/invoices/application/search-all/AllInvoicesSearcher";
import { InvoiceUploader } from "@/contexts/backend/invoices/application/upload/InvoiceUploader";
import { ExtractionModelInvoiceDataExtractor } from "@/contexts/backend/invoices/infrastructure/ExtractionModelInvoiceDataExtractor";
import { PostgresInvoiceRepository } from "@/contexts/backend/invoices/infrastructure/PostgresInvoiceRepository";
import type { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";
import type { DomainEventSubscriber } from "@/contexts/shared/domain/event/DomainEventSubscriber";

import { CloudflareClairicExtractionModel } from "./cloudflare/CloudflareClairicExtractionModel";
import { InMemoryEventBus } from "./event-bus/InMemoryEventBus";
import { PostgresConnection } from "./PostgresConnection";
import { SystemClock } from "./SystemClock";

class BillingContainer {
	private readonly clock = new SystemClock();

	private readonly clairic = new CloudflareClairicExtractionModel({
		accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? "",
		apiToken: process.env.CLOUDFLARE_API_TOKEN ?? "",
		gatewayId: process.env.CLOUDFLARE_AI_GATEWAY_ID ?? "",
	});

	private readonly domainEventSubscribers: DomainEventSubscriber<DomainEvent>[] =
		[];

	private readonly eventBus = new InMemoryEventBus(
		this.domainEventSubscribers,
	);

	private readonly connection = new PostgresConnection();

	private readonly invoiceRepository = new PostgresInvoiceRepository(
		this.connection,
	);

	get invoiceUploader(): InvoiceUploader {
		return new InvoiceUploader(
			this.invoiceRepository,
			new ExtractionModelInvoiceDataExtractor(this.clairic),
			this.clock,
			this.eventBus,
		);
	}

	get allInvoicesSearcher(): AllInvoicesSearcher {
		return new AllInvoicesSearcher(this.invoiceRepository);
	}
}

const globalForBillingContainer = globalThis as typeof globalThis & {
	billingContainer?: BillingContainer;
};

export const billingContainer = (globalForBillingContainer.billingContainer ??=
	new BillingContainer());
