import { describe, expect, it, vi } from "vitest";

import type { RefundClaimReplier } from "@/contexts/backend/refunds/application/write-reply/RefundClaimReplier";
import { WriteRefundClaimReplyOnRefundClaimDecided } from "@/contexts/backend/refunds/application/write-reply/WriteRefundClaimReplyOnRefundClaimDecided";
import { RefundClaimDecidedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimDecidedDomainEvent";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("WriteRefundClaimReplyOnRefundClaimDecided should", () => {
	it("start writing the reply once the claim is decided without waiting for it to finish", async () => {
		const useCase = Mock.create<RefundClaimReplier>();
		const subscriber = new WriteRefundClaimReplyOnRefundClaimDecided(
			useCase,
		);
		vi.mocked(useCase.reply).mockReturnValue(new Promise<void>(() => {}));

		await subscriber.on(
			new RefundClaimDecidedDomainEvent(
				RefundClaimMother.id,
				"approve",
				"decision_model",
			),
		);

		useCase.expectReplyToHaveBeenCalledWith(RefundClaimMother.id);
		expect(subscriber.subscribedTo()).toEqual([
			RefundClaimDecidedDomainEvent,
		]);
	});
});
