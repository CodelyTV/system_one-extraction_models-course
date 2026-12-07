import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it } from "vitest";

import { RefundDecision } from "@/contexts/backend/refunds/domain/RefundDecision";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import { LlmRefundReplyWriter } from "@/contexts/backend/refunds/infrastructure/LlmRefundReplyWriter";

import { RefundClaimMother } from "../domain/RefundClaimMother";

function modelWriting(text: string): MockLanguageModelV4 {
	return new MockLanguageModelV4({
		doGenerate: {
			content: [{ type: "text", text }],
			finishReason: { unified: "stop", raw: "stop" },
			usage: {
				inputTokens: {
					total: 400,
					noCache: 400,
					cacheRead: undefined,
					cacheWrite: undefined,
				},
				outputTokens: { total: 80, text: 80, reasoning: undefined },
			},
			warnings: [],
			providerMetadata: { gateway: { gatewayCost: "0.0001038" } },
		},
	});
}

describe("LlmRefundReplyWriter should", () => {
	it("write the reply from the decision and the facts in the customer's language", async () => {
		const model = modelWriting("  Hi Marta, your refund is approved.  ");

		const reply = await new LlmRefundReplyWriter(model).write(
			"Marta López",
			RefundClaimMother.brokenCablesPurchase(),
			new RefundPolicyCheck(4, true, true, []),
			new RefundDecision("approve", "defective", "decision_model", 0.96),
		);

		const prompt = JSON.stringify(model.doGenerateCalls[0].prompt);
		expect(prompt).toContain('\\"decision\\":\\"approve\\"');
		expect(prompt).toContain('\\"product\\":\\"USB-C cable\\"');
		expect(prompt).toContain('ISO code \\"en\\"');
		expect(reply).toEqual({
			result: "Hi Marta, your refund is approved.",
			costUsd: 0.0001038,
		});
	});
});
