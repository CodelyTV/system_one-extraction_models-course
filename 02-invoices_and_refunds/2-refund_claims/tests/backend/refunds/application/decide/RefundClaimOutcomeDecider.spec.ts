import { beforeEach, describe, it, vi } from "vitest";

import { RefundClaimOutcomeDecider } from "@/contexts/backend/refunds/application/decide/RefundClaimOutcomeDecider";
import { ClaimedPurchase } from "@/contexts/backend/refunds/domain/ClaimedPurchase";
import { RefundClaimCosts } from "@/contexts/backend/refunds/domain/RefundClaimCosts";
import { RefundClaimDecidedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimDecidedDomainEvent";
import { RefundClaimFailure } from "@/contexts/backend/refunds/domain/RefundClaimFailure";
import type { RefundClaimRepository } from "@/contexts/backend/refunds/domain/RefundClaimRepository";
import { RefundDecision } from "@/contexts/backend/refunds/domain/RefundDecision";
import type { RefundOutcomeDecider } from "@/contexts/backend/refunds/domain/RefundOutcomeDecider";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("RefundClaimOutcomeDecider should", () => {
	const repository = Mock.create<RefundClaimRepository>();
	const decider = Mock.create<RefundOutcomeDecider>();
	const clock = Mock.create<Clock>();
	const eventBus = Mock.create<EventBus>();
	const outcomeDecider = new RefundClaimOutcomeDecider(
		repository,
		decider,
		clock,
		eventBus,
	);

	beforeEach(() => {
		vi.mocked(clock.now)
			.mockReturnValueOnce("2026-11-25T10:00:02.000Z")
			.mockReturnValueOnce("2026-11-25T10:00:02.280Z");
	});

	it("let the decision model apply the policy to the calculated facts", async () => {
		repository.searchShouldReturn(RefundClaimMother.eligibilityChecked());
		decider.decideShouldReturn({
			result: RefundClaimMother.approvedDecision(),
			costUsd: 0.0001,
		});

		await outcomeDecider.decide(RefundClaimMother.id);

		decider.expectDecideToHaveBeenCalledWith(
			"Both USB-C cables stopped charging after two days.",
			RefundClaimMother.brokenCablesPurchase(),
			RefundClaimMother.brokenCablesPolicyCheck(),
		);
		repository.expectSaveToHaveBeenCalledWith(RefundClaimMother.decided());
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimDecidedDomainEvent(
				RefundClaimMother.id,
				"approve",
				"decision_model",
			),
		]);
	});

	it("escalate without asking the decision model when the invoice does not show the claimed product", async () => {
		const phoneCase = new ClaimedPurchase(
			null,
			25,
			null,
			"2026-11-21",
			"PF-88213",
			"en",
		);
		const missingProduct = new RefundPolicyCheck(4, true, true, [
			"product",
		]);
		repository.searchShouldReturn(
			RefundClaimMother.eligibilityChecked({
				purchase: phoneCase,
				policyCheck: missingProduct,
			}),
		);

		await outcomeDecider.decide(RefundClaimMother.id);

		decider.expectDecideNotToHaveBeenCalled();
		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.decided({
				purchase: phoneCase,
				policyCheck: missingProduct,
				decision: RefundDecision.escalateForMissingFacts(),
				costs: new RefundClaimCosts(0.004, 0, null),
			}),
		);
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimDecidedDomainEvent(
				RefundClaimMother.id,
				"escalate",
				"policy",
			),
		]);
	});

	it("save the claim as failed and stop when the decision model fails", async () => {
		repository.searchShouldReturn(RefundClaimMother.eligibilityChecked());
		vi.mocked(decider.decide).mockRejectedValue(new Error("Jev timed out"));

		await outcomeDecider.decide(RefundClaimMother.id);

		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.eligibilityChecked({
				status: "failed",
				failure: new RefundClaimFailure("decide", "Jev timed out"),
			}),
		);
		eventBus.expectPublishToHaveBeenCalledWith([]);
	});
});
