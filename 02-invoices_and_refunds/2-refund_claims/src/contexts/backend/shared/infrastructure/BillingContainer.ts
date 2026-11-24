import { createGateway } from "@ai-sdk/gateway";

import { AllInvoicesSearcher } from "@/contexts/backend/invoices/application/search-all/AllInvoicesSearcher";
import { InvoiceUploader } from "@/contexts/backend/invoices/application/upload/InvoiceUploader";
import { ExtractionModelInvoiceDataExtractor } from "@/contexts/backend/invoices/infrastructure/ExtractionModelInvoiceDataExtractor";
import { PostgresInvoiceRepository } from "@/contexts/backend/invoices/infrastructure/PostgresInvoiceRepository";
import { CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted } from "@/contexts/backend/refunds/application/check-eligibility/CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted";
import { RefundClaimEligibilityChecker } from "@/contexts/backend/refunds/application/check-eligibility/RefundClaimEligibilityChecker";
import { RefundClaimCreator } from "@/contexts/backend/refunds/application/create/RefundClaimCreator";
import { DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked } from "@/contexts/backend/refunds/application/decide/DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked";
import { RefundClaimOutcomeDecider } from "@/contexts/backend/refunds/application/decide/RefundClaimOutcomeDecider";
import { ExtractRefundClaimPurchaseOnRefundClaimCreated } from "@/contexts/backend/refunds/application/extract-purchase/ExtractRefundClaimPurchaseOnRefundClaimCreated";
import { RefundClaimPurchaseExtractor } from "@/contexts/backend/refunds/application/extract-purchase/RefundClaimPurchaseExtractor";
import { RefundClaimFinder } from "@/contexts/backend/refunds/application/find/RefundClaimFinder";
import { AllRefundClaimsSearcher } from "@/contexts/backend/refunds/application/search-all/AllRefundClaimsSearcher";
import { RefundClaimReplier } from "@/contexts/backend/refunds/application/write-reply/RefundClaimReplier";
import { WriteRefundClaimReplyOnRefundClaimDecided } from "@/contexts/backend/refunds/application/write-reply/WriteRefundClaimReplyOnRefundClaimDecided";
import { DecisionModelRefundOutcomeDecider } from "@/contexts/backend/refunds/infrastructure/DecisionModelRefundOutcomeDecider";
import { ExtractionModelClaimedPurchaseExtractor } from "@/contexts/backend/refunds/infrastructure/ExtractionModelClaimedPurchaseExtractor";
import { LlmRefundReplyWriter } from "@/contexts/backend/refunds/infrastructure/LlmRefundReplyWriter";
import { PostgresRefundClaimRepository } from "@/contexts/backend/refunds/infrastructure/PostgresRefundClaimRepository";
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

	private readonly gateway = createGateway({
		apiKey: process.env.AI_GATEWAY_API_KEY,
	});

	private readonly jev = this.gateway.decisionModel("typesafe-ai/jev");

	private readonly luna = this.gateway.languageModel("openai/gpt-6-luna");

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

	private readonly refundClaimRepository = new PostgresRefundClaimRepository(
		this.connection,
	);

	constructor() {
		this.domainEventSubscribers.push(
			new ExtractRefundClaimPurchaseOnRefundClaimCreated(
				new RefundClaimPurchaseExtractor(
					this.refundClaimRepository,
					new ExtractionModelClaimedPurchaseExtractor(this.clairic),
					this.clock,
					this.eventBus,
				),
			),
			new CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted(
				new RefundClaimEligibilityChecker(
					this.refundClaimRepository,
					this.eventBus,
				),
			),
			new DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked(
				new RefundClaimOutcomeDecider(
					this.refundClaimRepository,
					new DecisionModelRefundOutcomeDecider(this.jev),
					this.clock,
					this.eventBus,
				),
			),
			new WriteRefundClaimReplyOnRefundClaimDecided(
				new RefundClaimReplier(
					this.refundClaimRepository,
					new LlmRefundReplyWriter(this.luna),
					this.clock,
					this.eventBus,
				),
			),
		);
	}

	get refundClaimCreator(): RefundClaimCreator {
		return new RefundClaimCreator(
			this.refundClaimRepository,
			this.clock,
			this.eventBus,
		);
	}

	get refundClaimFinder(): RefundClaimFinder {
		return new RefundClaimFinder(this.refundClaimRepository);
	}

	get allRefundClaimsSearcher(): AllRefundClaimsSearcher {
		return new AllRefundClaimsSearcher(this.refundClaimRepository);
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
