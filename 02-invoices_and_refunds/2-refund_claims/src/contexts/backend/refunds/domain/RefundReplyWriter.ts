import type { ClaimedPurchase } from "./ClaimedPurchase";
import type { CostedResult } from "./CostedResult";
import type { RefundDecision } from "./RefundDecision";
import type { RefundPolicyCheck } from "./RefundPolicyCheck";

export abstract class RefundReplyWriter {
	abstract write(
		customerName: string,
		purchase: ClaimedPurchase,
		policyCheck: RefundPolicyCheck,
		decision: RefundDecision,
	): Promise<CostedResult<string>>;
}
