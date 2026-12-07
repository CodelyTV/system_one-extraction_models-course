export type RefundOutcomeView = "approve" | "deny" | "escalate";

export type RefundClaimStatusView =
	| "created"
	| "purchase_extracted"
	| "eligibility_checked"
	| "decided"
	| "resolved"
	| "failed";

export type RefundClaimView = {
	id: string;
	customerName: string;
	message: string;
	receivedOn: string;
	invoicePhoto: { mediaType: string; base64: string };
	submittedAt: string;
	status: RefundClaimStatusView;
	purchase: {
		productName: string | null;
		amount: number | null;
		currency: string | null;
		purchaseDate: string | null;
		invoiceNumber: string | null;
		customerLanguage: string | null;
	} | null;
	policyCheck: {
		daysSincePurchase: number | null;
		isWithinWindow: boolean | null;
		isWithinAutomaticLimit: boolean | null;
		missingFacts: string[];
	} | null;
	decision: {
		outcome: RefundOutcomeView;
		reason: string;
		decidedBy: "policy" | "decision_model";
		confidence: number | null;
	} | null;
	reply: string | null;
	timings: {
		extractionMs: number | null;
		decisionMs: number | null;
		replyMs: number | null;
	};
	costs: {
		extractionUsd: number | null;
		decisionUsd: number | null;
		replyUsd: number | null;
	};
	failure: { step: "extract" | "decide" | "write"; message: string } | null;
	resolvedAt: string | null;
};

export const outcomeLabels: Record<RefundOutcomeView, string> = {
	approve: "Approved",
	deny: "Denied",
	escalate: "Escalated",
};

const inProgressLabels: Record<
	Exclude<RefundClaimStatusView, "resolved" | "failed">,
	string
> = {
	created: "Extracting…",
	purchase_extracted: "Checking…",
	eligibility_checked: "Deciding…",
	decided: "Writing…",
};

export function isInProgress(claim: RefundClaimView): boolean {
	return claim.status !== "resolved" && claim.status !== "failed";
}

export function badgeOf(claim: RefundClaimView): {
	tone: RefundOutcomeView | "processing" | "failed";
	label: string;
} {
	if (claim.status === "failed") {
		return { tone: "failed", label: "Failed" };
	}

	if (claim.status === "resolved" && claim.decision) {
		return {
			tone: claim.decision.outcome,
			label: outcomeLabels[claim.decision.outcome],
		};
	}

	return {
		tone: "processing",
		label:
			claim.status === "resolved"
				? "Resolved"
				: inProgressLabels[claim.status],
	};
}

export type SampleRefundClaim = {
	label: string;
	customerName: string;
	message: string;
	receivedOn: string;
	invoiceFile: string;
};

export const sampleRefundClaims: SampleRefundClaim[] = [
	{
		label: "Broken cables",
		customerName: "Marta López",
		message:
			"Hi, I bought two USB-C cables on 21 November and both stopped charging my laptop after two days. I'd like a refund for the cables, please.",
		receivedOn: "2026-11-25",
		invoiceFile: "pixelfix-receipt.png",
	},
	{
		label: "Changed mind",
		customerName: "Codely Learning",
		message:
			"Hola, en octubre os contratamos el alquiler de vajilla para la CodelyConf y al final no la usamos tanto como pensábamos. ¿Nos podéis devolver ese importe?",
		receivedOn: "2026-11-23",
		invoiceFile: "brisa-catering.png",
	},
	{
		label: "Cracked",
		customerName: "Codely Learning",
		message:
			"One of the two standing desks arrived with a cracked leg and it wobbles. Please refund that desk.",
		receivedOn: "2026-11-12",
		invoiceFile: "northwind-office-supplies.png",
	},
	{
		label: "Not on the invoice",
		customerName: "Marta López",
		message:
			"Please refund the phone case I bought with my screen repair, it does not fit.",
		receivedOn: "2026-11-25",
		invoiceFile: "pixelfix-receipt.png",
	},
];

export function formatAmount(
	amount: number | null,
	currency: string | null,
): string {
	if (amount === null) {
		return "—";
	}

	return currency
		? new Intl.NumberFormat("en-GB", {
				style: "currency",
				currency,
			}).format(amount)
		: amount.toFixed(2);
}

export function formatSeconds(milliseconds: number): string {
	return `${(milliseconds / 1000).toFixed(1)} s`;
}

const usdFormat = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumSignificantDigits: 2,
});

export function formatUsd(usd: number): string {
	return usdFormat.format(usd);
}
