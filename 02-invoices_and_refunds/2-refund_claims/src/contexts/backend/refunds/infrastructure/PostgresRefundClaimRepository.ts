import { PostgresRepository } from "@/contexts/backend/shared/infrastructure/PostgresRepository";
import type { InvoicePhotoMediaType } from "@/contexts/shared/domain/InvoicePhoto";

import { RefundClaim } from "../domain/RefundClaim";
import type { RefundClaimFailedStep } from "../domain/RefundClaimFailure";
import type { RefundClaimId } from "../domain/RefundClaimId";
import type { RefundClaimRepository } from "../domain/RefundClaimRepository";
import type { RefundClaimStatus } from "../domain/RefundClaimStatus";
import type {
	RefundDecider,
	RefundOutcome,
	RefundReason,
} from "../domain/RefundDecision";

type RefundClaimRow = {
	id: string;
	customer_name: string;
	message: string;
	received_on: string;
	invoice_photo_media_type: InvoicePhotoMediaType;
	invoice_photo: Buffer;
	submitted_at: Date;
	status: RefundClaimStatus;
	product_name: string | null;
	amount: number | null;
	currency: string | null;
	purchase_date: string | null;
	invoice_number: string | null;
	customer_language: string | null;
	days_since_purchase: number | null;
	is_within_window: boolean | null;
	is_within_automatic_limit: boolean | null;
	missing_facts: string[] | null;
	outcome: RefundOutcome | null;
	reason: RefundReason | null;
	decided_by: RefundDecider | null;
	confidence: number | null;
	reply: string | null;
	extraction_ms: number | null;
	decision_ms: number | null;
	reply_ms: number | null;
	extraction_cost_usd: number | null;
	decision_cost_usd: number | null;
	reply_cost_usd: number | null;
	failed_step: RefundClaimFailedStep | null;
	failure_message: string | null;
	resolved_at: Date | null;
};

export class PostgresRefundClaimRepository
	extends PostgresRepository
	implements RefundClaimRepository
{
	async save(claim: RefundClaim): Promise<void> {
		const {
			id,
			customerName,
			message,
			receivedOn,
			submittedAt,
			status,
			purchase,
			policyCheck,
			decision,
			reply,
			timings,
			costs,
			failure,
			resolvedAt,
		} = claim.toPrimitives();

		await this.sql`
			insert into refund_claims (
				id, customer_name, message, received_on, invoice_photo_media_type, invoice_photo,
				submitted_at, status,
				product_name, amount, currency, purchase_date, invoice_number, customer_language,
				days_since_purchase, is_within_window, is_within_automatic_limit, missing_facts,
				outcome, reason, decided_by, confidence, reply,
				extraction_ms, decision_ms, reply_ms,
				extraction_cost_usd, decision_cost_usd, reply_cost_usd,
				failed_step, failure_message, resolved_at
			)
			values (
				${id},
				${customerName},
				${message},
				${receivedOn},
				${claim.invoicePhoto.mediaType},
				${Buffer.from(claim.invoicePhoto.bytes)},
				${submittedAt},
				${status},
				${purchase?.productName ?? null},
				${purchase?.amount ?? null},
				${purchase?.currency ?? null},
				${purchase?.purchaseDate ?? null},
				${purchase?.invoiceNumber ?? null},
				${purchase?.customerLanguage ?? null},
				${policyCheck?.daysSincePurchase ?? null},
				${policyCheck?.isWithinWindow ?? null},
				${policyCheck?.isWithinAutomaticLimit ?? null},
				${policyCheck?.missingFacts ?? null},
				${decision?.outcome ?? null},
				${decision?.reason ?? null},
				${decision?.decidedBy ?? null},
				${decision?.confidence ?? null},
				${reply},
				${timings.extractionMs},
				${timings.decisionMs},
				${timings.replyMs},
				${costs.extractionUsd},
				${costs.decisionUsd},
				${costs.replyUsd},
				${failure?.step ?? null},
				${failure?.message ?? null},
				${resolvedAt}
			)
			on conflict (id) do update set
				status = excluded.status,
				product_name = excluded.product_name,
				amount = excluded.amount,
				currency = excluded.currency,
				purchase_date = excluded.purchase_date,
				invoice_number = excluded.invoice_number,
				customer_language = excluded.customer_language,
				days_since_purchase = excluded.days_since_purchase,
				is_within_window = excluded.is_within_window,
				is_within_automatic_limit = excluded.is_within_automatic_limit,
				missing_facts = excluded.missing_facts,
				outcome = excluded.outcome,
				reason = excluded.reason,
				decided_by = excluded.decided_by,
				confidence = excluded.confidence,
				reply = excluded.reply,
				extraction_ms = excluded.extraction_ms,
				decision_ms = excluded.decision_ms,
				reply_ms = excluded.reply_ms,
				extraction_cost_usd = excluded.extraction_cost_usd,
				decision_cost_usd = excluded.decision_cost_usd,
				reply_cost_usd = excluded.reply_cost_usd,
				failed_step = excluded.failed_step,
				failure_message = excluded.failure_message,
				resolved_at = excluded.resolved_at
		`;
	}

	async search(id: RefundClaimId): Promise<RefundClaim | null> {
		const rows = await this.sql<RefundClaimRow[]>`
			select ${this.sql.unsafe(this.columns())}
			from refund_claims
			where id = ${id.value}
		`;

		return rows.length === 0 ? null : this.toRefundClaim(rows[0]);
	}

	async searchAll(): Promise<RefundClaim[]> {
		const rows = await this.sql<RefundClaimRow[]>`
			select ${this.sql.unsafe(this.columns())}
			from refund_claims
			order by submitted_at desc
		`;

		return rows.map((row) => this.toRefundClaim(row));
	}

	private columns(): string {
		return `
			id, customer_name, message, received_on::text as received_on,
			invoice_photo_media_type, invoice_photo, submitted_at, status,
			product_name, amount::float8 as amount, currency,
			purchase_date::text as purchase_date, invoice_number, customer_language,
			days_since_purchase, is_within_window, is_within_automatic_limit, missing_facts,
			outcome, reason, decided_by, confidence::float8 as confidence, reply,
			extraction_ms, decision_ms, reply_ms,
			extraction_cost_usd::float8 as extraction_cost_usd,
			decision_cost_usd::float8 as decision_cost_usd,
			reply_cost_usd::float8 as reply_cost_usd,
			failed_step, failure_message, resolved_at
		`;
	}

	private toRefundClaim(row: RefundClaimRow): RefundClaim {
		return RefundClaim.fromPrimitives({
			id: row.id,
			customerName: row.customer_name,
			message: row.message,
			receivedOn: row.received_on,
			invoicePhoto: {
				mediaType: row.invoice_photo_media_type,
				base64: row.invoice_photo.toString("base64"),
			},
			submittedAt: row.submitted_at.toISOString(),
			status: row.status,
			purchase:
				row.extraction_ms === null
					? null
					: {
							productName: row.product_name,
							amount: row.amount,
							currency: row.currency,
							purchaseDate: row.purchase_date,
							invoiceNumber: row.invoice_number,
							customerLanguage: row.customer_language,
						},
			policyCheck:
				row.missing_facts === null
					? null
					: {
							daysSincePurchase: row.days_since_purchase,
							isWithinWindow: row.is_within_window,
							isWithinAutomaticLimit:
								row.is_within_automatic_limit,
							missingFacts: row.missing_facts,
						},
			decision:
				row.outcome === null ||
				row.reason === null ||
				row.decided_by === null
					? null
					: {
							outcome: row.outcome,
							reason: row.reason,
							decidedBy: row.decided_by,
							confidence: row.confidence,
						},
			reply: row.reply,
			timings: {
				extractionMs: row.extraction_ms,
				decisionMs: row.decision_ms,
				replyMs: row.reply_ms,
			},
			costs: {
				extractionUsd: row.extraction_cost_usd,
				decisionUsd: row.decision_cost_usd,
				replyUsd: row.reply_cost_usd,
			},
			failure:
				row.failed_step === null || row.failure_message === null
					? null
					: { step: row.failed_step, message: row.failure_message },
			resolvedAt: row.resolved_at?.toISOString() ?? null,
		});
	}
}
