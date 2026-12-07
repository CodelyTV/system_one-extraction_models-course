import type { ClaimedPurchase } from "./ClaimedPurchase";
import type { CostedResult } from "./CostedResult";
import type { RefundDecision } from "./RefundDecision";
import type { RefundPolicyCheck } from "./RefundPolicyCheck";

export abstract class RefundOutcomeDecider {
	abstract decide(
		message: string,
		purchase: ClaimedPurchase,
		policyCheck: RefundPolicyCheck,
	): Promise<CostedResult<RefundDecision>>;
}
