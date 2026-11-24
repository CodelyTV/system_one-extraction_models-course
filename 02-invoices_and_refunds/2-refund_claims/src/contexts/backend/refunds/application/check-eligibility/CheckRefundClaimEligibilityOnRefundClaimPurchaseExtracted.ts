import type { DomainEventClass } from "@/contexts/shared/domain/event/DomainEvent";
import type { DomainEventSubscriber } from "@/contexts/shared/domain/event/DomainEventSubscriber";

import { RefundClaimPurchaseExtractedDomainEvent } from "../../domain/RefundClaimPurchaseExtractedDomainEvent";

import type { RefundClaimEligibilityChecker } from "./RefundClaimEligibilityChecker";

export class CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted implements DomainEventSubscriber<RefundClaimPurchaseExtractedDomainEvent> {
	constructor(private readonly checker: RefundClaimEligibilityChecker) {}

	subscribedTo(): DomainEventClass[] {
		return [RefundClaimPurchaseExtractedDomainEvent];
	}

	async on(event: RefundClaimPurchaseExtractedDomainEvent): Promise<void> {
		void this.checker.check(event.id);
	}
}
