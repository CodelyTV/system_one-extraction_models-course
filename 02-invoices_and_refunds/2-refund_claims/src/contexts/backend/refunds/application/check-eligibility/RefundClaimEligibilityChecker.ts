import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { RefundClaimNotFoundError } from "../../domain/errors/RefundClaimNotFoundError";
import { RefundClaimId } from "../../domain/RefundClaimId";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";
import { RefundPolicy } from "../../domain/RefundPolicy";

export class RefundClaimEligibilityChecker {
	private readonly policy = new RefundPolicy();

	constructor(
		private readonly repository: RefundClaimRepository,
		private readonly eventBus: EventBus,
	) {}

	async check(id: string): Promise<void> {
		const claim = await this.repository.search(new RefundClaimId(id));

		if (claim === null) {
			throw new RefundClaimNotFoundError(id);
		}

		claim.recordPolicyCheck(
			this.policy.check(claim.extractedPurchase(), claim.receivedOn),
		);

		await this.repository.save(claim);
		await this.eventBus.publish(claim.pullDomainEvents());
	}
}
