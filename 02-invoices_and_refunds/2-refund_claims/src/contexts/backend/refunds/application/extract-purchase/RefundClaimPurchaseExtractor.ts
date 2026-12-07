import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import type { ClaimedPurchaseExtractor } from "../../domain/ClaimedPurchaseExtractor";
import { RefundClaimNotFoundError } from "../../domain/errors/RefundClaimNotFoundError";
import { RefundClaimFailure } from "../../domain/RefundClaimFailure";
import { RefundClaimId } from "../../domain/RefundClaimId";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";
import { RefundClaimTimings } from "../../domain/RefundClaimTimings";

export class RefundClaimPurchaseExtractor {
	constructor(
		private readonly repository: RefundClaimRepository,
		private readonly extractor: ClaimedPurchaseExtractor,
		private readonly clock: Clock,
		private readonly eventBus: EventBus,
	) {}

	async extract(id: string): Promise<void> {
		const claim = await this.repository.search(new RefundClaimId(id));

		if (claim === null) {
			throw new RefundClaimNotFoundError(id);
		}

		const startedAt = this.clock.now();

		try {
			const { result: purchase, costUsd } = await this.extractor.extract(
				claim.message,
				claim.invoicePhoto,
				claim.receivedOn,
			);

			claim.recordPurchase(
				purchase,
				RefundClaimTimings.elapsedMs(startedAt, this.clock.now()),
				costUsd,
			);
		} catch (error) {
			claim.fail(RefundClaimFailure.of("extract", error));
		}

		await this.repository.save(claim);
		await this.eventBus.publish(claim.pullDomainEvents());
	}
}
