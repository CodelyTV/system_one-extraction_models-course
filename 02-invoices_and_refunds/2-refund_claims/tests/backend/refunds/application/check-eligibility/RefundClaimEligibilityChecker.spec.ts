import { describe, it } from "vitest";

import { RefundClaimEligibilityChecker } from "@/contexts/backend/refunds/application/check-eligibility/RefundClaimEligibilityChecker";
import { ClaimedPurchase } from "@/contexts/backend/refunds/domain/ClaimedPurchase";
import { RefundClaimEligibilityCheckedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimEligibilityCheckedDomainEvent";
import type { RefundClaimRepository } from "@/contexts/backend/refunds/domain/RefundClaimRepository";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("RefundClaimEligibilityChecker should", () => {
	const repository = Mock.create<RefundClaimRepository>();
	const eventBus = Mock.create<EventBus>();
	const checker = new RefundClaimEligibilityChecker(repository, eventBus);

	it("calculate the days since purchase and both policy limits in code", async () => {
		const desk = new ClaimedPurchase(
			"Standing desk 140x70",
			349.5,
			"GBP",
			"2026-10-03",
			"NW-2026-0418",
			"en",
		);
		repository.searchShouldReturn(
			RefundClaimMother.purchaseExtracted({
				receivedOn: "2026-11-12",
				purchase: desk,
			}),
		);

		await checker.check(RefundClaimMother.id);

		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.eligibilityChecked({
				receivedOn: "2026-11-12",
				purchase: desk,
				policyCheck: new RefundPolicyCheck(40, false, false, []),
			}),
		);
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimEligibilityCheckedDomainEvent(RefundClaimMother.id),
		]);
	});
});
