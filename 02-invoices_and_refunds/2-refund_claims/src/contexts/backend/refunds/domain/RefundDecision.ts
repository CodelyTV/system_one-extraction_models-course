export const refundOutcomes = ["approve", "deny", "escalate"] as const;

export type RefundOutcome = (typeof refundOutcomes)[number];

export const refundReasons = [
	"defective",
	"not_delivered",
	"wrong_item",
	"changed_mind",
	"other",
] as const;

export type RefundReason = (typeof refundReasons)[number];

export type RefundDecider = "policy" | "decision_model";

export type RefundDecisionPrimitives = {
	outcome: RefundOutcome;
	reason: RefundReason;
	decidedBy: RefundDecider;
	confidence: number | null;
};

export class RefundDecision {
	constructor(
		readonly outcome: RefundOutcome,
		readonly reason: RefundReason,
		readonly decidedBy: RefundDecider,
		readonly confidence: number | null,
	) {}

	static escalateForMissingFacts(): RefundDecision {
		return new RefundDecision("escalate", "other", "policy", null);
	}

	static fromPrimitives(
		primitives: RefundDecisionPrimitives,
	): RefundDecision {
		return new RefundDecision(
			primitives.outcome,
			primitives.reason,
			primitives.decidedBy,
			primitives.confidence,
		);
	}

	toPrimitives(): RefundDecisionPrimitives {
		return {
			outcome: this.outcome,
			reason: this.reason,
			decidedBy: this.decidedBy,
			confidence: this.confidence,
		};
	}
}
