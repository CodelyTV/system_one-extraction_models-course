import type { RefundClaim } from "./RefundClaim";
import type { RefundClaimId } from "./RefundClaimId";

export abstract class RefundClaimRepository {
	abstract save(claim: RefundClaim): Promise<void>;

	abstract search(id: RefundClaimId): Promise<RefundClaim | null>;

	abstract searchAll(): Promise<RefundClaim[]>;
}
