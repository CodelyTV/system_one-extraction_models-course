import { beforeEach, describe, it, vi } from "vitest";

import { RefundClaimPurchaseExtractor } from "@/contexts/backend/refunds/application/extract-purchase/RefundClaimPurchaseExtractor";
import type { ClaimedPurchaseExtractor } from "@/contexts/backend/refunds/domain/ClaimedPurchaseExtractor";
import { RefundClaimFailure } from "@/contexts/backend/refunds/domain/RefundClaimFailure";
import { RefundClaimPurchaseExtractedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimPurchaseExtractedDomainEvent";
import type { RefundClaimRepository } from "@/contexts/backend/refunds/domain/RefundClaimRepository";
import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { InvoicePhotoMother } from "../../../../shared/domain/InvoicePhotoMother";
import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("RefundClaimPurchaseExtractor should", () => {
	const repository = Mock.create<RefundClaimRepository>();
	const extractor = Mock.create<ClaimedPurchaseExtractor>();
	const clock = Mock.create<Clock>();
	const eventBus = Mock.create<EventBus>();
	const purchaseExtractor = new RefundClaimPurchaseExtractor(
		repository,
		extractor,
		clock,
		eventBus,
	);

	beforeEach(() => {
		repository.searchShouldReturn(RefundClaimMother.created());
		vi.mocked(clock.now)
			.mockReturnValueOnce("2026-11-25T10:00:00.000Z")
			.mockReturnValueOnce("2026-11-25T10:00:01.700Z");
	});

	it("extract the purchase from the claim and its invoice and publish it", async () => {
		extractor.extractShouldReturn({
			result: RefundClaimMother.brokenCablesPurchase(),
			costUsd: 0.004,
		});

		await purchaseExtractor.extract(RefundClaimMother.id);

		extractor.expectExtractToHaveBeenCalledWith(
			"Both USB-C cables stopped charging after two days.",
			InvoicePhotoMother.png(),
			"2026-11-25",
		);
		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.purchaseExtracted(),
		);
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimPurchaseExtractedDomainEvent(RefundClaimMother.id),
		]);
	});

	it("save the claim as failed and stop when the extraction model fails", async () => {
		vi.mocked(extractor.extract).mockRejectedValue(
			new Error("Clairic is unavailable"),
		);

		await purchaseExtractor.extract(RefundClaimMother.id);

		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.created({
				status: "failed",
				failure: new RefundClaimFailure(
					"extract",
					"Clairic is unavailable",
				),
			}),
		);
		eventBus.expectPublishToHaveBeenCalledWith([]);
	});
});
