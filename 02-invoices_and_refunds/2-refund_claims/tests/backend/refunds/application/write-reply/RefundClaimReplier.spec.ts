import { beforeEach, describe, it, vi } from "vitest";

import { RefundClaimReplier } from "@/contexts/backend/refunds/application/write-reply/RefundClaimReplier";
import { RefundClaimFailure } from "@/contexts/backend/refunds/domain/RefundClaimFailure";
import type { RefundClaimRepository } from "@/contexts/backend/refunds/domain/RefundClaimRepository";
import { RefundClaimResolvedDomainEvent } from "@/contexts/backend/refunds/domain/RefundClaimResolvedDomainEvent";
import type { RefundReplyWriter } from "@/contexts/backend/refunds/domain/RefundReplyWriter";
import type { Clock } from "@/contexts/shared/domain/Clock";
import type { EventBus } from "@/contexts/shared/domain/event/EventBus";

import { Mock } from "../../../../shared/Mock";
import { RefundClaimMother } from "../../domain/RefundClaimMother";

describe("RefundClaimReplier should", () => {
	const repository = Mock.create<RefundClaimRepository>();
	const writer = Mock.create<RefundReplyWriter>();
	const clock = Mock.create<Clock>();
	const eventBus = Mock.create<EventBus>();
	const replier = new RefundClaimReplier(repository, writer, clock, eventBus);

	beforeEach(() => {
		repository.searchShouldReturn(RefundClaimMother.decided());
		vi.mocked(clock.now)
			.mockReturnValueOnce("2026-11-25T10:00:03.200Z")
			.mockReturnValueOnce("2026-11-25T10:00:05.000Z");
	});

	it("write the reply from the decision and the facts only and resolve the claim", async () => {
		writer.writeShouldReturn({
			result: "Hi Marta, your refund is approved.",
			costUsd: 0.0002,
		});

		await replier.reply(RefundClaimMother.id);

		writer.expectWriteToHaveBeenCalledWith(
			"Marta López",
			RefundClaimMother.brokenCablesPurchase(),
			RefundClaimMother.brokenCablesPolicyCheck(),
			RefundClaimMother.approvedDecision(),
		);
		repository.expectSaveToHaveBeenCalledWith(RefundClaimMother.resolved());
		eventBus.expectPublishToHaveBeenCalledWith([
			new RefundClaimResolvedDomainEvent(
				RefundClaimMother.id,
				"approve",
				25,
				"USD",
			),
		]);
	});

	it("save the claim as failed and stop when the language model fails", async () => {
		vi.mocked(writer.write).mockRejectedValue(
			new Error("Luna is overloaded"),
		);

		await replier.reply(RefundClaimMother.id);

		repository.expectSaveToHaveBeenCalledWith(
			RefundClaimMother.decided({
				status: "failed",
				failure: new RefundClaimFailure("write", "Luna is overloaded"),
			}),
		);
		eventBus.expectPublishToHaveBeenCalledWith([]);
	});
});
