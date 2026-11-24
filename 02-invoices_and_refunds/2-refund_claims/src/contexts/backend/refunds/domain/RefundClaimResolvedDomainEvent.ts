import { DomainEvent } from "@/contexts/shared/domain/event/DomainEvent";

import type { RefundOutcome } from "./RefundDecision";

export type RefundClaimResolvedDomainEventPrimitives = {
	id: string;
	outcome: RefundOutcome;
	amount: number | null;
	currency: string | null;
};

export class RefundClaimResolvedDomainEvent extends DomainEvent {
	static readonly eventName = "codely.billing.refund_claim.resolved";

	constructor(
		readonly id: string,
		readonly outcome: RefundOutcome,
		readonly amount: number | null,
		readonly currency: string | null,
		eventId?: string,
		occurredOn?: string,
	) {
		super(
			RefundClaimResolvedDomainEvent.eventName,
			id,
			eventId,
			occurredOn,
		);
	}

	toPrimitives(): RefundClaimResolvedDomainEventPrimitives {
		return {
			id: this.id,
			outcome: this.outcome,
			amount: this.amount,
			currency: this.currency,
		};
	}
}
