import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { RefundClaimNotFoundError } from "../../domain/errors/RefundClaimNotFoundError";
import { RefundClaimFailure } from "../../domain/RefundClaimFailure";
import { RefundClaimId } from "../../domain/RefundClaimId";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";
import { RefundClaimTimings } from "../../domain/RefundClaimTimings";
import type { RefundReplyWriter } from "../../domain/RefundReplyWriter";

export class RefundClaimReplier {
	constructor(
		private readonly repository: RefundClaimRepository,
		private readonly writer: RefundReplyWriter,
		private readonly clock: Clock,
		private readonly eventBus: EventBus,
	) {}

	async reply(id: string): Promise<void> {
		const claim = await this.repository.search(new RefundClaimId(id));

		if (claim === null) {
			throw new RefundClaimNotFoundError(id);
		}

		const startedAt = this.clock.now();

		try {
			const { result: reply, costUsd } = await this.writer.write(
				claim.customerName,
				claim.extractedPurchase(),
				claim.checkedPolicy(),
				claim.takenDecision(),
			);
			const resolvedAt = this.clock.now();

			claim.resolve(
				reply,
				RefundClaimTimings.elapsedMs(startedAt, resolvedAt),
				costUsd,
				resolvedAt,
			);
		} catch (error) {
			claim.fail(RefundClaimFailure.of("write", error));
		}

		await this.repository.save(claim);
		await this.eventBus.publish(claim.pullDomainEvents());
	}
}
