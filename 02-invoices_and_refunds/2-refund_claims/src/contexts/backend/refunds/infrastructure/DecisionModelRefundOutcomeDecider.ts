import {
	experimental_decide as decide,
	type Experimental_DecisionModel as DecisionModel,
} from "ai";

import { modelCostUsd } from "@/contexts/backend/shared/infrastructure/modelCostUsd";

import type { ClaimedPurchase } from "../domain/ClaimedPurchase";
import type { CostedResult } from "../domain/CostedResult";
import { RefundDecision } from "../domain/RefundDecision";
import { RefundOutcomeDecider } from "../domain/RefundOutcomeDecider";
import { RefundPolicy } from "../domain/RefundPolicy";
import type { RefundPolicyCheck } from "../domain/RefundPolicyCheck";

export const refundQuestions = {
	outcome: {
		type: "choice",
		instructions:
			"Apply the refund policy to this claim, using the facts our system calculated. What should we do?",
		criteria: {
			approve: "The claim meets every rule of the policy.",
			deny: "The claim breaks a rule of the policy.",
			escalate:
				"The policy asks for a human, or the claim is unclear or does not match the invoice.",
		},
	},
	reason: {
		type: "choice",
		instructions: "Why does the customer ask for a refund?",
		criteria: {
			defective: "The product is broken, damaged or does not work.",
			not_delivered: "The product never arrived.",
			wrong_item: "The customer received a different product.",
			changed_mind: "The customer no longer wants it.",
			other: "Any other reason, or no reason given.",
		},
	},
} as const;

function yesNo(value: boolean | null): string {
	if (value === null) {
		return "unknown";
	}

	return value ? "yes" : "no";
}

export class DecisionModelRefundOutcomeDecider extends RefundOutcomeDecider {
	constructor(private readonly model: DecisionModel) {
		super();
	}

	async decide(
		message: string,
		purchase: ClaimedPurchase,
		policyCheck: RefundPolicyCheck,
	): Promise<CostedResult<RefundDecision>> {
		const { answers, providerMetadata } = await decide({
			model: this.model,
			state: `Refund policy:
${RefundPolicy.rules.map((rule) => `- ${rule}`).join("\n")}

Facts calculated by our system from the invoice:
- Claimed product: ${purchase.productName}
- Amount: ${purchase.amount} ${purchase.currency ?? ""}
- Days since purchase: ${policyCheck.daysSincePurchase}
- Within the ${RefundPolicy.windowDays}-day window: ${yesNo(policyCheck.isWithinWindow)}
- At most ${RefundPolicy.maxAutomaticAmount}: ${yesNo(policyCheck.isWithinAutomaticLimit)}

Customer claim:
${message}`,
			questions: refundQuestions,
			maxRetries: 0,
		});

		return {
			result: new RefundDecision(
				answers.outcome.choice,
				answers.reason.choice,
				"decision_model",
				answers.outcome.probabilities?.[answers.outcome.choice] ?? null,
			),
			costUsd: modelCostUsd(providerMetadata),
		};
	}
}
