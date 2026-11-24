import { describe, expect, it, vi } from "vitest";

import { CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted } from "@/contexts/backend/refunds/application/check-eligibility/CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted";
import type { RefundClaimEligibilityChecker } from "@/contexts/backend/refunds/application/check-eligibility/RefundClaimEligibilityChecker";
import { RefundClaimPurchaseExtractedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimPurchaseExtractedDomainEvent";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted should", () => {
	it("start checking the policy once the purchase is extracted without waiting for it to finish", async () => {
		const useCase = Mock.create<RefundClaimEligibilityChecker>();
		const subscriber =
			new CheckRefundClaimEligibilityOnRefundClaimPurchaseExtracted(
				useCase,
			);
		vi.mocked(useCase.check).mockReturnValue(new Promise<void>(() => {}));

		await subscriber.on(
			new RefundClaimPurchaseExtractedDomainEvent(RefundClaimMother.id),
		);

		useCase.expectCheckToHaveBeenCalledWith(RefundClaimMother.id);
		expect(subscriber.subscribedTo()).toEqual([
			RefundClaimPurchaseExtractedDomainEvent,
		]);
	});
});
