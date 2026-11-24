import type { RefundClaimPrimitives } from "../../domain/RefundClaim";
import type { RefundClaimRepository } from "../../domain/RefundClaimRepository";

export class AllRefundClaimsSearcher {
	constructor(private readonly repository: RefundClaimRepository) {}

	async searchAll(): Promise<RefundClaimPrimitives[]> {
		const claims = await this.repository.searchAll();

		return claims.map((claim) => claim.toPrimitives());
	}
}
