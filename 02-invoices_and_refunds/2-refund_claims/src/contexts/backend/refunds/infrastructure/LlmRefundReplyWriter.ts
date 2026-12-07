import { generateText, type LanguageModel } from "ai";

import { modelCostUsd } from "@/contexts/backend/shared/infrastructure/modelCostUsd";

import type { ClaimedPurchase } from "../domain/ClaimedPurchase";
import type { CostedResult } from "../domain/CostedResult";
import type { RefundDecision } from "../domain/RefundDecision";
import { RefundPolicy } from "../domain/RefundPolicy";
import type { RefundPolicyCheck } from "../domain/RefundPolicyCheck";
import { RefundReplyWriter } from "../domain/RefundReplyWriter";

const outcomeMeanings = {
	approve:
		"The refund is approved and will be paid to the original payment method within 5 business days.",
	deny: "The refund is denied.",
	escalate:
		"A person from the billing team will review the claim and answer within 2 business days.",
} as const;

export class LlmRefundReplyWriter extends RefundReplyWriter {
	constructor(private readonly model: LanguageModel) {
		super();
	}

	async write(
		customerName: string,
		purchase: ClaimedPurchase,
		policyCheck: RefundPolicyCheck,
		decision: RefundDecision,
	): Promise<CostedResult<string>> {
		const { text, providerMetadata } = await generateText({
			model: this.model,
			instructions: `You write the email that answers a customer's refund claim on behalf of the Codely billing team.
Use only the decision and the facts you are given: you never see the customer's message, so do not quote it, add promises or change the decision.
Explain the decision in plain words and, when it is denied, which rule of the policy applies.
Write in the language with ISO code "${purchase.customerLanguage ?? "en"}", in at most 120 words, and sign as "Codely Billing".`,
			prompt: JSON.stringify({
				customerName,
				decision: decision.outcome,
				meaning: outcomeMeanings[decision.outcome],
				reason: decision.reason,
				product: purchase.productName,
				amount: purchase.amount,
				currency: purchase.currency,
				invoiceNumber: purchase.invoiceNumber,
				daysSincePurchase: policyCheck.daysSincePurchase,
				missingFacts: policyCheck.missingFacts,
				policy: RefundPolicy.rules,
			}),
			maxRetries: 0,
		});

		return {
			result: text.trim(),
			costUsd: modelCostUsd(providerMetadata),
		};
	}
}
