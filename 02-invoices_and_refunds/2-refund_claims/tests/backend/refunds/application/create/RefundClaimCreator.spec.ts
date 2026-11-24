import { describe, expect, it } from "vitest";

import { RefundClaimCreator } from "@/contexts/backend/refunds/application/create/RefundClaimCreator";
import { InvalidRefundClaimError } from "@/contexts/backend/refunds/domain/errors/InvalidRefundClaimError";
import { RefundClaimCreatedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimCreatedDomainEvent";
import type { RefundClaimRepository } from "@/contexts/backend/refunds/domain/RefundClaimRepository";
import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { InvoicePhotoMother } from "../../../../shared/domain/InvoicePhotoMother";
import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("RefundClaimCreator should", () => {
	const repository = Mock.create<RefundClaimRepository>();
	const clock = Mock.create<Clock>();
	const eventBus = Mock.create<EventBus>();
	const creator = new RefundClaimCreator(repository, clock, eventBus);

	it("save the claim as submitted and publish it without calling any model", async () => {
		clock.nowShouldReturn("2026-11-25T10:00:00.000Z");

		await creator.create(
			RefundClaimMother.id,
			"Marta López",
			"  Both USB-C cables stopped charging after two days.  ",
			"2026-11-25",
			"image/png",
			InvoicePhotoMother.pngBytes(),
		);

		repository.expectSaveToHaveBeenCalledWith(RefundClaimMother.created());
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimCreatedDomainEvent(RefundClaimMother.id),
		]);
	});

	it("reject a claim without message before saving it", async () => {
		clock.nowShouldReturn("2026-11-25T10:00:00.000Z");

		await expect(
			creator.create(
				RefundClaimMother.id,
				"Marta López",
				"   ",
				"2026-11-25",
				"image/png",
				InvoicePhotoMother.pngBytes(),
			),
		).rejects.toThrow(InvalidRefundClaimError);

		repository.expectSaveNotToHaveBeenCalled();
	});
});
