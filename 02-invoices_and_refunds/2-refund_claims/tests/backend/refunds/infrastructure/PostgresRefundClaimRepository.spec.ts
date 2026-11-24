import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { ClaimedPurchase } from "@/contexts/backend/refunds/domain/ClaimedPurchase";
import { RefundClaimFailure } from "@/contexts/backend/refunds/domain/RefundClaimFailure";
import { RefundClaimId } from "@/contexts/backend/refunds/domain/RefundClaimId";
import { RefundDecision } from "@/contexts/backend/refunds/domain/RefundDecision";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import { PostgresRefundClaimRepository } from "@/contexts/backend/refunds/infrastructure/PostgresRefundClaimRepository";
import { PostgresConnection } from "@/contexts/backend/shared/infrastructure/PostgresConnection";
import { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { BillingEnvironmentArranger } from "../../shared/infrastructure/BillingEnvironmentArranger";
import { describeWithEnvironmentArranger } from "../../shared/infrastructure/describeWithEnvironmentArranger";
import { RefundClaimMother } from "../domain/RefundClaimMother";

const connection = new PostgresConnection();
const arranger = new BillingEnvironmentArranger(connection);
const repository = new PostgresRefundClaimRepository(connection);

const samplePhoto = new InvoicePhoto(
	"image/png",
	new Uint8Array(readFileSync("etc/sample-invoices/pixelfix-receipt.png")),
);

describeWithEnvironmentArranger(
	arranger,
	"PostgresRefundClaimRepository should",
	() => {
		it("save a resolved claim with its invoice photo and find it again", async () => {
			const claim = RefundClaimMother.resolved({
				invoicePhoto: samplePhoto,
			});

			await repository.save(claim);

			expect(await repository.search(claim.id)).toEqual(claim);
		});

		it("save a claim that is halfway through the steps and update it as it moves on", async () => {
			await repository.save(RefundClaimMother.created());
			const extracted = RefundClaimMother.purchaseExtracted();

			await repository.save(extracted);

			expect(await repository.search(extracted.id)).toEqual(extracted);
		});

		it("keep the nulls of an escalated claim with missing facts", async () => {
			const claim = RefundClaimMother.resolved({
				purchase: new ClaimedPurchase(
					null,
					null,
					null,
					null,
					null,
					null,
				),
				policyCheck: new RefundPolicyCheck(null, null, null, [
					"product",
					"amount",
					"purchase date",
				]),
				decision: RefundDecision.escalateForMissingFacts(),
				reply: "We will review it.",
			});

			await repository.save(claim);

			expect(await repository.search(claim.id)).toEqual(claim);
		});

		it("keep the step that failed and its message", async () => {
			const claim = RefundClaimMother.created({
				status: "failed",
				failure: new RefundClaimFailure("extract", "Clairic is down"),
			});

			await repository.save(claim);

			expect(await repository.search(claim.id)).toEqual(claim);
		});

		it("not find a claim that was never submitted", async () => {
			expect(
				await repository.search(
					new RefundClaimId("5d1c7a9e-2f4b-4c8d-9e1a-3b5c7d9f1a99"),
				),
			).toBeNull();
		});

		it("return the most recently submitted claims first", async () => {
			const older = RefundClaimMother.resolved({
				id: "5d1c7a9e-2f4b-4c8d-9e1a-3b5c7d9f1a01",
				submittedAt: "2026-11-25T10:00:00.000Z",
			});
			const newer = RefundClaimMother.created({
				id: "5d1c7a9e-2f4b-4c8d-9e1a-3b5c7d9f1a02",
				submittedAt: "2026-11-25T11:00:00.000Z",
			});

			await repository.save(older);
			await repository.save(newer);

			expect(
				(await repository.searchAll()).map((claim) => claim.id.value),
			).toEqual([newer.id.value, older.id.value]);
		});
	},
);
