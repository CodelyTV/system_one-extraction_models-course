import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

export type RefundClaimCreatedDomainEventPrimitives = {
	id: string;
};

export class RefundClaimCreatedDomainEvent extends DomainEvent {
	static readonly eventName = "codely.billing.refund_claim.created";

	constructor(
		readonly id: string,
		eventId?: string,
		occurredOn?: string,
	) {
		super(RefundClaimCreatedDomainEvent.eventName, id, eventId, occurredOn);
	}

	toPrimitives(): RefundClaimCreatedDomainEventPrimitives {
		return { id: this.id };
	}
}
