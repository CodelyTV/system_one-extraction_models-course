import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";
import { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { RefundClaim } from "../../domain/RefundClaim";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";

export class RefundClaimCreator {
	constructor(
		private readonly repository: RefundClaimRepository,
		private readonly clock: Clock,
		private readonly eventBus: EventBus,
	) {}

	async create(
		id: string,
		customerName: string,
		message: string,
		receivedOn: string,
		invoicePhotoMediaType: string,
		invoicePhotoBytes: Uint8Array,
	): Promise<void> {
		const claim = RefundClaim.create(
			id,
			customerName,
			message,
			receivedOn,
			new InvoicePhoto(invoicePhotoMediaType, invoicePhotoBytes),
			this.clock.now(),
		);

		await this.repository.save(claim);
		await this.eventBus.publish(claim.pullDomainEvents());
	}
}
