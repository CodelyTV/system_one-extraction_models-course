import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

export type RefundClaimPurchaseExtractedDomainEventPrimitives = {
	id: string;
};

export class RefundClaimPurchaseExtractedDomainEvent extends DomainEvent {
	static readonly eventName =
		"codely.billing.refund_claim.purchase_extracted";

	constructor(
		readonly id: string,
		eventId?: string,
		occurredOn?: string,
	) {
		super(
			RefundClaimPurchaseExtractedDomainEvent.eventName,
			id,
			eventId,
			occurredOn,
		);
	}

	toPrimitives(): RefundClaimPurchaseExtractedDomainEventPrimitives {
		return { id: this.id };
	}
}
