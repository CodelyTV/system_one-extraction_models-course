import { describe, expect, it, vi } from "vitest";

import { DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked } from "@/contexts/backend/refunds/application/decide/DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked";
import type { RefundClaimOutcomeDecider } from "@/contexts/backend/refunds/application/decide/RefundClaimOutcomeDecider";
import { RefundClaimEligibilityCheckedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimEligibilityCheckedDomainEvent";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked should", () => {
	it("start deciding once the policy is checked without waiting for it to finish", async () => {
		const useCase = Mock.create<RefundClaimOutcomeDecider>();
		const subscriber =
			new DecideRefundClaimOutcomeOnRefundClaimEligibilityChecked(
				useCase,
			);
		vi.mocked(useCase.decide).mockReturnValue(new Promise<void>(() => {}));

		await subscriber.on(
			new RefundClaimEligibilityCheckedDomainEvent(RefundClaimMother.id),
		);

		useCase.expectDecideToHaveBeenCalledWith(RefundClaimMother.id);
		expect(subscriber.subscribedTo()).toEqual([
			RefundClaimEligibilityCheckedDomainEvent,
		]);
	});
});
