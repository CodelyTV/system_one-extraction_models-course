import { ClaimedPurchase } from "@/contexts/backend/refunds/domain/ClaimedPurchase";
import { RefundClaim } from "@/contexts/backend/refunds/domain/RefundClaim";
import { RefundClaimCosts } from "@/contexts/backend/refunds/domain/RefundClaimCosts";
import type { RefundClaimFailure } from "@/contexts/backend/refunds/domain/RefundClaimFailure";
import { RefundClaimId } from "@/contexts/backend/refunds/domain/RefundClaimId";
import type { RefundClaimStatus } from "@/contexts/backend/refunds/domain/RefundClaimStatus";
import { RefundClaimTimings } from "@/contexts/backend/refunds/domain/RefundClaimTimings";
import { RefundDecision } from "@/contexts/backend/refunds/domain/RefundDecision";
import { RefundPolicyCheck } from "@/contexts/backend/refunds/domain/RefundPolicyCheck";
import type { InvoicePhoto } from "@/contexts/shared/domain/InvoicePhoto";

import { InvoicePhotoMother } from "../../../shared/domain/InvoicePhotoMother";

type RefundClaimParams = {
	id: string;
	customerName: string;
	message: string;
	receivedOn: string;
	invoicePhoto: InvoicePhoto;
	submittedAt: string;
	status: RefundClaimStatus;
	purchase: ClaimedPurchase | null;
	policyCheck: RefundPolicyCheck | null;
	decision: RefundDecision | null;
	reply: string | null;
	timings: RefundClaimTimings;
	costs: RefundClaimCosts;
	failure: RefundClaimFailure | null;
	resolvedAt: string | null;
};

export class RefundClaimMother {
	static readonly id = "5d1c7a9e-2f4b-4c8d-9e1a-3b5c7d9f1a01";

	static create(params: Partial<RefundClaimParams> = {}): RefundClaim {
		const claim: RefundClaimParams = {
			id: RefundClaimMother.id,
			customerName: "Marta López",
			message: "Both USB-C cables stopped charging after two days.",
			receivedOn: "2026-11-25",
			invoicePhoto: InvoicePhotoMother.png(),
			submittedAt: "2026-11-25T10:00:00.000Z",
			status: "created",
			purchase: null,
			policyCheck: null,
			decision: null,
			reply: null,
			timings: RefundClaimTimings.none(),
			costs: RefundClaimCosts.none(),
			failure: null,
			resolvedAt: null,
			...params,
		};

		return new RefundClaim(
			new RefundClaimId(claim.id),
			claim.customerName,
			claim.message,
			claim.receivedOn,
			claim.invoicePhoto,
			claim.submittedAt,
			claim.status,
			claim.purchase,
			claim.policyCheck,
			claim.decision,
			claim.reply,
			claim.timings,
			claim.costs,
			claim.failure,
			claim.resolvedAt,
		);
	}

	static brokenCablesPurchase(): ClaimedPurchase {
		return new ClaimedPurchase(
			"USB-C cable",
			25,
			"USD",
			"2026-11-21",
			"PF-88213",
			"en",
		);
	}

	static brokenCablesPolicyCheck(): RefundPolicyCheck {
		return new RefundPolicyCheck(4, true, true, []);
	}

	static approvedDecision(): RefundDecision {
		return new RefundDecision(
			"approve",
			"defective",
			"decision_model",
			0.96,
		);
	}

	static created(params: Partial<RefundClaimParams> = {}): RefundClaim {
		return RefundClaimMother.create(params);
	}

	static purchaseExtracted(
		params: Partial<RefundClaimParams> = {},
	): RefundClaim {
		return RefundClaimMother.create({
			status: "purchase_extracted",
			purchase: RefundClaimMother.brokenCablesPurchase(),
			timings: new RefundClaimTimings(1700, null, null),
			costs: new RefundClaimCosts(0.004, null, null),
			...params,
		});
	}

	static eligibilityChecked(
		params: Partial<RefundClaimParams> = {},
	): RefundClaim {
		return RefundClaimMother.purchaseExtracted({
			status: "eligibility_checked",
			policyCheck: RefundClaimMother.brokenCablesPolicyCheck(),
			...params,
		});
	}

	static decided(params: Partial<RefundClaimParams> = {}): RefundClaim {
		return RefundClaimMother.eligibilityChecked({
			status: "decided",
			decision: RefundClaimMother.approvedDecision(),
			timings: new RefundClaimTimings(1700, 280, null),
			costs: new RefundClaimCosts(0.004, 0.0001, null),
			...params,
		});
	}

	static resolved(params: Partial<RefundClaimParams> = {}): RefundClaim {
		return RefundClaimMother.decided({
			status: "resolved",
			reply: "Hi Marta, your refund is approved.",
			timings: new RefundClaimTimings(1700, 280, 1800),
			costs: new RefundClaimCosts(0.004, 0.0001, 0.0002),
			resolvedAt: "2026-11-25T10:00:05.000Z",
			...params,
		});
	}
}
