import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

export type RefundClaimEligibilityCheckedDomainEventPrimitives = {
	id: string;
};

export class RefundClaimEligibilityCheckedDomainEvent extends DomainEvent {
	static readonly eventName =
		"codely.billing.refund_claim.eligibility_checked";

	constructor(
		readonly id: string,
		eventId?: string,
		occurredOn?: string,
	) {
		super(
			RefundClaimEligibilityCheckedDomainEvent.eventName,
			id,
			eventId,
			occurredOn,
		);
	}

	toPrimitives(): RefundClaimEligibilityCheckedDomainEventPrimitives {
		return { id: this.id };
	}
}
