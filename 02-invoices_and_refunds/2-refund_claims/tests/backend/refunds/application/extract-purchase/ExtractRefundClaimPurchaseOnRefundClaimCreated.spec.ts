import { describe, expect, it, vi } from "vitest";

import { ExtractRefundClaimPurchaseOnRefundClaimCreated } from "@/contexts/backend/refunds/application/extract-purchase/ExtractRefundClaimPurchaseOnRefundClaimCreated";
import type { RefundClaimPurchaseExtractor } from "@/contexts/backend/refunds/application/extract-purchase/RefundClaimPurchaseExtractor";
import { RefundClaimCreatedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimCreatedDomainEvent";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("ExtractRefundClaimPurchaseOnRefundClaimCreated should", () => {
	it("start extracting the purchase of a submitted claim without waiting for it to finish", async () => {
		const useCase = Mock.create<RefundClaimPurchaseExtractor>();
		const subscriber = new ExtractRefundClaimPurchaseOnRefundClaimCreated(
			useCase,
		);
		vi.mocked(useCase.extract).mockReturnValue(new Promise<void>(() => {}));

		await subscriber.on(
			new RefundClaimCreatedDomainEvent(RefundClaimMother.id),
		);

		useCase.expectExtractToHaveBeenCalledWith(RefundClaimMother.id);
		expect(subscriber.subscribedTo()).toEqual([
			RefundClaimCreatedDomainEvent,
		]);
	});
});
