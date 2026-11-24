import type { DomainEventClass } from "@/contexts/shared/domain/event/DomainEvent";
import type { DomainEventSubscriber } from "@/contexts/shared/domain/event/DomainEventSubscriber";

import { RefundClaimDecidedDomainEvent } from "../../domain/RefundClaimDecidedDomainEvent";

import type { RefundClaimReplier } from "./RefundClaimReplier";

export class WriteRefundClaimReplyOnRefundClaimDecided implements DomainEventSubscriber<RefundClaimDecidedDomainEvent> {
	constructor(private readonly replier: RefundClaimReplier) {}

	subscribedTo(): DomainEventClass[] {
		return [RefundClaimDecidedDomainEvent];
	}

	async on(event: RefundClaimDecidedDomainEvent): Promise<void> {
		void this.replier.reply(event.id);
	}
}
