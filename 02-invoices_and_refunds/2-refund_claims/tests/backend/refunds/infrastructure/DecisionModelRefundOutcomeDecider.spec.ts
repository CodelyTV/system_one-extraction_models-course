import type {
	Experimental_DecisionModelV4 as DecisionModelV4,
	Experimental_DecisionModelV4CallOptions as DecisionCallOptions,
	Experimental_DecisionModelV4Result as DecisionResult,
} from "@ai-sdk/provider";
import { describe, expect, it } from "vitest";

import { RefundDecision } from "@/contexts/backend/refunds/domain/RefundDecision";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import { DecisionModelRefundOutcomeDecider } from "@/contexts/backend/refunds/infrastructure/DecisionModelRefundOutcomeDecider";

import { RefundClaimMother } from "../domain/RefundClaimMother";

class FakeDecisionModel implements DecisionModelV4 {
	readonly specificationVersion = "v4";
	readonly provider = "fake";
	readonly modelId = "fake-decision";
	readonly supportedQuestionTypes = ["choice", "boolean"] as const;
	lastCall: DecisionCallOptions | null = null;

	constructor(private readonly result: DecisionResult["answers"]) {}

	async doDecide(options: DecisionCallOptions): Promise<DecisionResult> {
		this.lastCall = options;

		return {
			answers: this.result,
			warnings: [],
			providerMetadata: { gateway: { gatewayCost: "0.000112936" } },
		};
	}
}

describe("DecisionModelRefundOutcomeDecider should", () => {
	it("give the decision model the policy, the facts our code calculated and the claim", async () => {
		const model = new FakeDecisionModel({
			outcome: {
				type: "choice",
				choice: "approve",
				probabilities: { approve: 0.96, deny: 0.01, escalate: 0.03 },
			},
			reason: { type: "choice", choice: "defective" },
		});

		const decision = await new DecisionModelRefundOutcomeDecider(
			model,
		).decide(
			"Both USB-C cables stopped charging.",
			RefundClaimMother.brokenCablesPurchase(),
			new RefundPolicyCheck(4, true, true, []),
		);

		const state = JSON.stringify(model.lastCall?.state);
		expect(state).toContain("Days since purchase: 4");
		expect(state).toContain("Within the 30-day window: yes");
		expect(state).toContain("Both USB-C cables stopped charging.");
		expect(Object.keys(model.lastCall?.questions ?? {})).toEqual([
			"outcome",
			"reason",
		]);
		expect(decision).toEqual({
			result: new RefundDecision(
				"approve",
				"defective",
				"decision_model",
				0.96,
			),
			costUsd: 0.000112936,
		});
	});
});
