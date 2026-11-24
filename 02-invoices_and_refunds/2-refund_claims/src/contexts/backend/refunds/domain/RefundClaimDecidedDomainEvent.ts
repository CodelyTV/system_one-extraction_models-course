import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

import type { RefundDecider, RefundOutcome } from "./RefundDecision";

export type RefundClaimDecidedDomainEventPrimitives = {
	id: string;
	outcome: RefundOutcome;
	decidedBy: RefundDecider;
};

export class RefundClaimDecidedDomainEvent extends DomainEvent {
	static readonly eventName = "codely.billing.refund_claim.decided";

	constructor(
		readonly id: string,
		readonly outcome: RefundOutcome,
		readonly decidedBy: RefundDecider,
		eventId?: string,
		occurredOn?: string,
	) {
		super(RefundClaimDecidedDomainEvent.eventName, id, eventId, occurredOn);
	}

	toPrimitives(): RefundClaimDecidedDomainEventPrimitives {
		return {
			id: this.id,
			outcome: this.outcome,
			decidedBy: this.decidedBy,
		};
	}
}
