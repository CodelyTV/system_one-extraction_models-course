export const refundClaimStatuses = [
	"created",
	"purchase_extracted",
	"eligibility_checked",
	"decided",
	"resolved",
	"failed",
] as const;

export type RefundClaimStatus = (typeof refundClaimStatuses)[number];
