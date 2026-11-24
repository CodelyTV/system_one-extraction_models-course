import { RefundClaimNotFoundError } from "../../domain/errors/RefundClaimNotFoundError";
import type { RefundClaimPrimitives } from "../../domain/RefundClaim";
import { RefundClaimId } from "../../domain/RefundClaimId";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";

export class RefundClaimFinder {
	constructor(private readonly repository: RefundClaimRepository) {}

	async find(id: string): Promise<RefundClaimPrimitives> {
		const claim = await this.repository.search(new RefundClaimId(id));

		if (claim === null) {
			throw new RefundClaimNotFoundError(id);
		}

		return claim.toPrimitives();
	}
}
