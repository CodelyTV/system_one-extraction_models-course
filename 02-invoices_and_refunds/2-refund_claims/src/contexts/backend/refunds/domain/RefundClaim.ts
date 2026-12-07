import { AggregateRoot } from "@/contexts/shared/domain/AggregateRoot";
import {
	InvoicePhoto,
	type InvoicePhotoPrimitives,
} from "@/contexts/shared/domain/InvoicePhoto";

import { RefundClaimStepNotReachedError } from "./errors/RefundClaimStepNotReachedError";
import {
	ClaimedPurchase,
	type ClaimedPurchasePrimitives,
} from "./ClaimedPurchase";
import {
	RefundClaimCosts,
	type RefundClaimCostsPrimitives,
} from "./RefundClaimCosts";
import { RefundClaimCreatedDomainEvent } from "./RefundClaimCreatedDomainEvent";
import { RefundClaimDecidedDomainEvent } from "./RefundClaimDecidedDomainEvent";
import { RefundClaimEligibilityCheckedDomainEvent } from "./RefundClaimEligibilityCheckedDomainEvent";
import {
	RefundClaimFailure,
	type RefundClaimFailurePrimitives,
} from "./RefundClaimFailure";
import { RefundClaimId } from "./RefundClaimId";
import { RefundClaimPurchaseExtractedDomainEvent } from "./RefundClaimPurchaseExtractedDomainEvent";
import { RefundClaimRequest } from "./RefundClaimRequest";
import { RefundClaimResolvedDomainEvent } from "./RefundClaimResolvedDomainEvent";
import type { RefundClaimStatus } from "./RefundClaimStatus";
import {
	RefundClaimTimings,
	type RefundClaimTimingsPrimitives,
} from "./RefundClaimTimings";
import {
	RefundDecision,
	type RefundDecisionPrimitives,
} from "./RefundDecision";
import {
	RefundPolicyCheck,
	type RefundPolicyCheckPrimitives,
} from "./RefundPolicyCheck";

export type RefundClaimPrimitives = {
	id: string;
	customerName: string;
	message: string;
	receivedOn: string;
	invoicePhoto: InvoicePhotoPrimitives;
	submittedAt: string;
	status: RefundClaimStatus;
	purchase: ClaimedPurchasePrimitives | null;
	policyCheck: RefundPolicyCheckPrimitives | null;
	decision: RefundDecisionPrimitives | null;
	reply: string | null;
	timings: RefundClaimTimingsPrimitives;
	costs: RefundClaimCostsPrimitives;
	failure: RefundClaimFailurePrimitives | null;
	resolvedAt: string | null;
};

export class RefundClaim extends AggregateRoot {
	constructor(
		readonly id: RefundClaimId,
		readonly customerName: string,
		readonly message: string,
		readonly receivedOn: string,
		readonly invoicePhoto: InvoicePhoto,
		readonly submittedAt: string,
		public status: RefundClaimStatus,
		public purchase: ClaimedPurchase | null,
		public policyCheck: RefundPolicyCheck | null,
		public decision: RefundDecision | null,
		public reply: string | null,
		public timings: RefundClaimTimings,
		public costs: RefundClaimCosts,
		public failure: RefundClaimFailure | null,
		public resolvedAt: string | null,
	) {
		super();
	}

	static create(
		id: string,
		customerName: string,
		message: string,
		receivedOn: string,
		invoicePhoto: InvoicePhoto,
		submittedAt: string,
	): RefundClaim {
		const request = new RefundClaimRequest(
			customerName,
			message,
			receivedOn,
		);
		const claim = new RefundClaim(
			new RefundClaimId(id),
			request.customerName,
			request.message,
			request.receivedOn,
			invoicePhoto,
			submittedAt,
			"created",
			null,
			null,
			null,
			null,
			RefundClaimTimings.none(),
			RefundClaimCosts.none(),
			null,
			null,
		);

		claim.record(new RefundClaimCreatedDomainEvent(id));

		return claim;
	}

	static fromPrimitives(primitives: RefundClaimPrimitives): RefundClaim {
		return new RefundClaim(
			new RefundClaimId(primitives.id),
			primitives.customerName,
			primitives.message,
			primitives.receivedOn,
			InvoicePhoto.fromPrimitives(primitives.invoicePhoto),
			primitives.submittedAt,
			primitives.status,
			primitives.purchase === null
				? null
				: ClaimedPurchase.fromPrimitives(primitives.purchase),
			primitives.policyCheck === null
				? null
				: RefundPolicyCheck.fromPrimitives(primitives.policyCheck),
			primitives.decision === null
				? null
				: RefundDecision.fromPrimitives(primitives.decision),
			primitives.reply,
			RefundClaimTimings.fromPrimitives(primitives.timings),
			RefundClaimCosts.fromPrimitives(primitives.costs),
			primitives.failure === null
				? null
				: RefundClaimFailure.fromPrimitives(primitives.failure),
			primitives.resolvedAt,
		);
	}

	recordPurchase(
		purchase: ClaimedPurchase,
		extractionMs: number,
		extractionUsd: number | null,
	): void {
		this.purchase = purchase;
		this.timings = this.timings.withExtraction(extractionMs);
		this.costs = this.costs.withExtraction(extractionUsd);
		this.status = "purchase_extracted";

		this.record(new RefundClaimPurchaseExtractedDomainEvent(this.id.value));
	}

	recordPolicyCheck(policyCheck: RefundPolicyCheck): void {
		this.policyCheck = policyCheck;
		this.status = "eligibility_checked";

		this.record(
			new RefundClaimEligibilityCheckedDomainEvent(this.id.value),
		);
	}

	recordDecision(
		decision: RefundDecision,
		decisionMs: number,
		decisionUsd: number | null,
	): void {
		this.decision = decision;
		this.timings = this.timings.withDecision(decisionMs);
		this.costs = this.costs.withDecision(decisionUsd);
		this.status = "decided";

		this.record(
			new RefundClaimDecidedDomainEvent(
				this.id.value,
				decision.outcome,
				decision.decidedBy,
			),
		);
	}

	resolve(
		reply: string,
		replyMs: number,
		replyUsd: number | null,
		resolvedAt: string,
	): void {
		const decision = this.takenDecision();

		this.reply = reply;
		this.timings = this.timings.withReply(replyMs);
		this.costs = this.costs.withReply(replyUsd);
		this.resolvedAt = resolvedAt;
		this.status = "resolved";

		this.record(
			new RefundClaimResolvedDomainEvent(
				this.id.value,
				decision.outcome,
				this.purchase?.amount ?? null,
				this.purchase?.currency ?? null,
			),
		);
	}

	fail(failure: RefundClaimFailure): void {
		this.failure = failure;
		this.status = "failed";
	}

	extractedPurchase(): ClaimedPurchase {
		if (this.purchase === null) {
			throw new RefundClaimStepNotReachedError(
				this.id.value,
				"extracted purchase",
			);
		}

		return this.purchase;
	}

	checkedPolicy(): RefundPolicyCheck {
		if (this.policyCheck === null) {
			throw new RefundClaimStepNotReachedError(
				this.id.value,
				"policy check",
			);
		}

		return this.policyCheck;
	}

	takenDecision(): RefundDecision {
		if (this.decision === null) {
			throw new RefundClaimStepNotReachedError(this.id.value, "decision");
		}

		return this.decision;
	}

	toPrimitives(): RefundClaimPrimitives {
		return {
			id: this.id.value,
			customerName: this.customerName,
			message: this.message,
			receivedOn: this.receivedOn,
			invoicePhoto: this.invoicePhoto.toPrimitives(),
			submittedAt: this.submittedAt,
			status: this.status,
			purchase: this.purchase?.toPrimitives() ?? null,
			policyCheck: this.policyCheck?.toPrimitives() ?? null,
			decision: this.decision?.toPrimitives() ?? null,
			reply: this.reply,
			timings: this.timings.toPrimitives(),
			costs: this.costs.toPrimitives(),
			failure: this.failure?.toPrimitives() ?? null,
			resolvedAt: this.resolvedAt,
		};
	}
}
