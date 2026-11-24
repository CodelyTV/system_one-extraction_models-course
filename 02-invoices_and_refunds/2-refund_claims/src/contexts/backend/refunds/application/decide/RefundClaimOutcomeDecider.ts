import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { RefundClaimNotFoundError } from "../../domain/errors/RefundClaimNotFoundError";
import type { RefundClaim } from "../../domain/RefundClaim";
import { RefundClaimFailure } from "../../domain/RefundClaimFailure";
import { RefundClaimId } from "../../domain/RefundClaimId";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";
import { RefundClaimTimings } from "../../domain/RefundClaimTimings";
import { RefundDecision } from "../../domain/RefundDecision";
import type { RefundOutcomeDecider } from "../../domain/RefundOutcomeDecider";

export class RefundClaimOutcomeDecider {
	constructor(
		private readonly repository: RefundClaimRepository,
		private readonly decider: RefundOutcomeDecider,
		private readonly clock: Clock,
		private readonly eventBus: EventBus,
	) {}

	async decide(id: string): Promise<void> {
		const claim = await this.repository.search(new RefundClaimId(id));

		if (claim === null) {
			throw new RefundClaimNotFoundError(id);
		}

		const startedAt = this.clock.now();

		try {
			const decision = await this.decisionFor(claim);

			claim.recordDecision(
				decision,
				RefundClaimTimings.elapsedMs(startedAt, this.clock.now()),
			);
		} catch (error) {
			claim.fail(RefundClaimFailure.of("decide", error));
		}

		await this.repository.save(claim);
		await this.eventBus.publish(claim.pullDomainEvents());
	}

	private async decisionFor(claim: RefundClaim): Promise<RefundDecision> {
		const policyCheck = claim.checkedPolicy();

		if (policyCheck.hasMissingFacts()) {
			return RefundDecision.escalateForMissingFacts();
		}

		return this.decider.decide(
			claim.message,
			claim.extractedPurchase(),
			policyCheck,
		);
	}
}
