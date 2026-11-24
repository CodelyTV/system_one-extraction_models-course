import type { DomainEventClass } from "@/contexts/shared/domain/event/DomainEvent";
import type { DomainEventSubscriber } from "@/contexts/shared/domain/event/DomainEventSubscriber";

import { RefundClaimCreatedDomainEvent } from "../../domain/RefundClaimCreatedDomainEvent";

import type { RefundClaimPurchaseExtractor } from "./RefundClaimPurchaseExtractor";

export class ExtractRefundClaimPurchaseOnRefundClaimCreated implements DomainEventSubscriber<RefundClaimCreatedDomainEvent> {
	constructor(private readonly extractor: RefundClaimPurchaseExtractor) {}

	subscribedTo(): DomainEventClass[] {
		return [RefundClaimCreatedDomainEvent];
	}

	async on(event: RefundClaimCreatedDomainEvent): Promise<void> {
		void this.extractor.extract(event.id);
	}
}
