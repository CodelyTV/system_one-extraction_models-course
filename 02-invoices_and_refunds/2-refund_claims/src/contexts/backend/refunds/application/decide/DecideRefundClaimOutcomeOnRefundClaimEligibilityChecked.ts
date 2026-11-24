import type { DomainEventClass } from "@/contexts/shared/domain/event/DomainEvent";
import type { DomainEventSubscriber } from "@/contexts/shared/domain/event/DomainEventSubscriber";

import { RefundClaimEligibilityCheckedDomainEvent } from "../../domain/RefundClaimEligibilityCheckedDomainEvent";

import type { RefundClaimOutcomeDecider } from "./RefundClaimOutcomeDecider";

export class DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked implements DomainEventSubscriber<RefundClaimEligibilityCheckedDomainEvent> {
	constructor(private readonly outcomeDecider: RefundClaimOutcomeDecider) {}

	subscribedTo(): DomainEventClass[] {
		return [RefundClaimEligibilityCheckedDomainEvent];
	}

	async on(event: RefundClaimEligibilityCheckedDomainEvent): Promise<void> {
		void this.outcomeDecider.decide(event.id);
	}
}
